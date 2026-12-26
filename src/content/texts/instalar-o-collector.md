> [!definicao]
>
> O Collector é **um executável e um arquivo YAML**. Instalar é colocar os dois na mesma máquina e apontar um para o outro.

## Um arquivo que já funciona

```yaml otelcol.yaml
extensions:
  health_check:
    endpoint: 0.0.0.0:13133

receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  memory_limiter:
    check_interval: 1s
    limit_percentage: 80
    spike_limit_percentage: 20
  batch:

exporters:
  debug:

service:
  extensions: [health_check]
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, batch]
      exporters: [debug]
```

## Três formas de rodar

```yaml compose.yaml
services:
  coletor:
    image: otel/opentelemetry-collector-contrib:0.167.0
    volumes:
      - ./otelcol.yaml:/etc/otelcol-contrib/config.yaml:ro
    ports:
      - "127.0.0.1:4317:4317"
      - "127.0.0.1:4318:4318"
      - "127.0.0.1:13133:13133"
```

```bash Servidor Linux
# Baixe o .deb ou .rpm da página de versões do projeto
sudo apt install ./otelcol-contrib_0.167.0_linux_amd64.deb
sudo cp otelcol.yaml /etc/otelcol-contrib/config.yaml
sudo systemctl restart otelcol-contrib
```

```bash Kubernetes
helm repo add open-telemetry \
  https://open-telemetry.github.io/opentelemetry-helm-charts
helm install coletor open-telemetry/opentelemetry-collector \
  --set mode=deployment \
  --set image.repository=otel/opentelemetry-collector-k8s
```

No chart, `mode` é **obrigatório**: `daemonset`, `deployment` ou `statefulset`.

## Valide antes de subir

```bash
docker run --rm -v "$PWD/otelcol.yaml:/c.yaml:ro" \
  otel/opentelemetry-collector-contrib:0.167.0 validate --config=/c.yaml
```

Sem nenhuma mensagem, está certo. Depois de subir, confira a saúde:

```bash
curl http://localhost:13133
# {"status":"Server available", ...}
```

> [!nao] Usar latest em produção
>
> Entre versões, componentes mudam de nome. Um reinício de madrugada baixa outra versão e o Collector não sobe mais.
