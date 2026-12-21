package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestArcaneDirectNetwork(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/api/agents":
			w.Write([]byte(`{"data":[{"id":"a","name":"Server","agentHost":{"hostname":"nas.local","publicIp":"10.1.1.2"}}]}`))
		case "/api/agents/a/networks":
			w.Write([]byte(`{"data":[{"id":"lan","driver":"macvlan"}]}`))
		case "/api/agents/a/containers":
			w.Write([]byte(`{"data":[{"names":["/proxy"],"image":"zoraxydocker/zoraxy:latest","state":"running","networkSettings":{"networks":{"vlan":{"networkId":"lan","ipAddress":"10.1.1.20"}}}}]}`))
		default:
			w.WriteHeader(404)
		}
	}))
	defer srv.Close()
	batches, _, err := collect(Host{Kind: "arcane", Name: "test", Endpoint: srv.URL})
	if err != nil || len(batches) != 1 || len(batches[0].items) != 1 {
		t.Fatal("missing container", err)
	}
	checkWebServices(batches, func(_ context.Context, addr string) string { return "http://" + addr })
	d := batches[0].items[0]
	if d.DockerHostIP != "10.1.1.2" || d.Hostname != "nas.local" || !d.DirectIP || d.SuggestedURL != "http://10.1.1.20:8000" || d.URL != "" {
		t.Fatal(d)
	}
	old := d
	old.Manual = true
	old.DockerHostIP, old.Hostname = "", ""
	old.URL = "https://custom.example.org"
	state := State{Services: []Service{old}}
	merge(&state, batches[0].host, []Service{d})
	if state.Services[0].URL != old.URL || state.Services[0].Hostname != d.Hostname || state.Services[0].DockerHostIP != d.DockerHostIP {
		t.Fatal("manual URL overwritten")
	}
}

func TestDirectNetworkPorts(t *testing.T) {
	var c Container
	if err := json.Unmarshal([]byte(`{"Names":["/demo"],"State":"running","Ports":[{"Type":"tcp","PrivatePort":8000,"PublicPort":8888}],"NetworkSettings":{"Networks":{"first":{"NetworkID":"a","IPAddress":"10.1.1.20"},"second":{"NetworkID":"b","IPAddress":"10.1.2.20"}}}}`), &c); err != nil {
		t.Fatal(err)
	}
	h := Host{Address: "10.1.1.2"}
	ids := directNetworks([]dockerNetwork{{"a", "ipvlan"}, {"b", "bridge"}})
	d := networkCandidate(h, c, ids)
	if !d.DirectIP || len(d.webTargets) != 1 || d.webTargets[0] != "10.1.1.20:8000" {
		t.Fatal(d)
	}
	bridge := candidate(h, c)
	if bridge.DirectIP || bridge.URL != "http://10.1.1.2:8888" {
		t.Fatal(bridge)
	}
	ids["b"] = true
	ambiguous := networkCandidate(h, c, ids)
	if ambiguous.HostIP != "" || len(ambiguous.webTargets) != 0 {
		t.Fatal(ambiguous)
	}
	c.Labels = map[string]string{"ember.url": "https://demo.example.org"}
	if networkCandidate(h, c, ids).URL != c.Labels["ember.url"] {
		t.Fatal("explicit URL lost")
	}
}
