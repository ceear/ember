FROM golang:1.25-bookworm AS build
ARG VERSION=dev
RUN --mount=type=bind,target=/src \
    --mount=type=cache,target=/root/.cache/go-build \
    --mount=type=cache,target=/go/pkg/mod \
    cd /src && go test ./... && go build -trimpath -ldflags="-s -w -X main.version=$VERSION" -o /ember .
FROM debian:bookworm-slim
ARG VERSION=dev
LABEL org.opencontainers.image.source="https://github.com/ceear/ember" \
      org.opencontainers.image.title="Ember" \
      org.opencontainers.image.description="Self-hosted homelab dashboard with Docker discovery" \
      org.opencontainers.image.version=$VERSION
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=build /ember /usr/local/bin/ember
WORKDIR /data
RUN chown 65532:65532 /data
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["ember"]
