> [!definicao]
>
> O Collector recebe dados de **todos** os serviços e guarda a senha do backend. Um invasor nele enxerga muita coisa, então trate-o como um componente crítico.

> [!analogia] O carteiro do prédio
>
> Ele tem a chave de todas as caixas de correio. Não precisa ser desconfiança: é só motivo para ele ter **uma chave de cada coisa que usa**, e nenhuma a mais.

## Lista de verificação

| Item | Por quê |
| --- | --- |
| Escutar só onde precisa | `0.0.0.0` em servidor com IP público abre para o mundo |
| Exigir autenticação na entrada | Qualquer um poderia encher seu backend de lixo |
| Segredos em `${env:NOME}` | O YAML vai para o Git |
| Rodar sem root | A imagem oficial já faz isso |
| `memory_limiter` e limite no contêiner | Sem eles, um pico derruba a máquina |
| `zpages` e `pprof` só em `localhost` | Mostram detalhes internos |
| Imagem com versão fixa | Você sabe o que está rodando |
| Só os componentes usados | Menos brechas para acompanhar |

## No Kubernetes

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: so-as-lojas
  namespace: observabilidade
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/name: central-collector
  policyTypes: [Ingress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              telemetria: permitida
      ports:
        - port: 4317
        - port: 4318
```

Só os namespaces com o rótulo `telemetria: permitida` conseguem enviar.

## Uma versão só sua

O **OpenTelemetry Collector Builder** monta um executável com a lista que você definir:

```yaml builder.yaml
dist:
  name: coletor-da-loja
  output_path: ./dist

receivers:
  - gomod: go.opentelemetry.io/collector/receiver/otlpreceiver v1.73.0
processors:
  - gomod: go.opentelemetry.io/collector/processor/memorylimiterprocessor v0.167.0
  - gomod: go.opentelemetry.io/collector/processor/batchprocessor v0.167.0
exporters:
  - gomod: go.opentelemetry.io/collector/exporter/otlpexporter v0.167.0
```

> [!atencao] Versões diferentes no mesmo arquivo
>
> O receiver OTLP já é estável e segue a numeração `v1`. Os outros ainda são `v0`. Copie as versões da mesma publicação do Collector.

> [!atencao] Cuidado com o que vem de fora
>
> Se o Collector recebe dados do navegador ou de clientes, separe-o do interno. Limite o tamanho, exija autenticação e não confie nos atributos recebidos.
