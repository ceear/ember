FROM golang:1.25-bookworm AS build
RUN --mount=type=bind,target=/src \
    --mount=type=cache,target=/root/.cache/go-build \
    --mount=type=cache,target=/go/pkg/mod \
    cd /src && go test ./... && go build -trimpath -ldflags="-s -w" -o /ember .
FROM debian:bookworm-slim
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=build /ember /usr/local/bin/ember
WORKDIR /data
RUN chown 65532:65532 /data
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["ember"]
