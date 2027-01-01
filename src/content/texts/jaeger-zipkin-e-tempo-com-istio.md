> [!definicao]
>
> O proxy cria os trechos e o coletor os entrega. Falta quem **guarde** e **mostre**. As três ferramentas abertas mais usadas com o Istio são o **Jaeger**, o **Zipkin** e o **Tempo**.

> [!analogia] Onde guardar as fotos
>
> O **álbum** na estante: abre e folheia. A **caixa de sapato** com etiquetas: antiga, funciona, todos entendem. O **galpão alugado**: cabe tudo, barato por foto, mas você precisa saber o número da caixa, ou ter um catálogo ao lado.

```animacao
album-caixa-e-galpao-istio
```

As imagens dessas ferramentas são grandes e não foram baixadas no laboratório. As configurações abaixo seguem a documentação de cada projeto em dezembro de 2026, e a do Istio passou pelo conferidor.

## Lado a lado

| | Jaeger | Zipkin | Tempo |
| --- | --- | --- | --- |
| De quem | Projeto da CNCF | O mais antigo dos três | Grafana Labs |
| Guarda em | Memória, disco, Cassandra, Elasticsearch, OpenSearch | Memória, Cassandra, Elasticsearch | Arquivos em um S3 ou parecido |
| Procura por | Serviço, etiqueta, duração | Serviço, etiqueta, duração | Número do rastro ou TraceQL |
| Tela | Própria | Própria | Dentro do Grafana |
| Bom para | Começar e médio porte | Quem já tem | Volume grande, com Grafana em casa |

O Jaeger 2 foi refeito em cima do coletor do OpenTelemetry e recebe OTLP direto.

## Com o coletor, muda uma linha

```yaml trecho
exporters:
  otlp/jaeger:                    # Jaeger e Tempo falam OTLP
    endpoint: jaeger-collector.istio-system:4317
    tls: { insecure: true }
  otlp/tempo:
    endpoint: tempo.monitoramento:4317
    tls: { insecure: true }
  zipkin:
    endpoint: http://zipkin.istio-system:9411/api/v2/spans
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlp/jaeger]    # troque aqui; dá para usar dois ao mesmo tempo
```

O `insecure: true` serve quando a conversa já vai cifrada pelo mesh. Fora dele, configure o certificado.

## Direto, sem coletor

Para estudar, o pacote do Istio traz `samples/addons/jaeger.yaml`. O provedor aponta para ele:

```yaml jaeger-direto.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  meshConfig:
    enableTracing: true
    extensionProviders:
      - name: jaeger
        opentelemetry:
          service: jaeger-collector.istio-system.svc.cluster.local
          port: 4317
```

```bash
istioctl manifest generate -f jaeger-direto.yaml | grep -A6 'extensionProviders'
```

```text o que vai para a configuração do mesh
    extensionProviders:
    - name: jaeger
      opentelemetry:
        port: 4317
        service: jaeger-collector.istio-system.svc.cluster.local
    rootNamespace: istio-system
    trustDomain: cluster.local
--
        "extensionProviders": [
          {
            "name": "jaeger",
            "opentelemetry": {
              "port": 4317,
              "service": "jaeger-collector.istio-system.svc.cluster.local"
            }
--
        "extensionProviders": [
          {
            "name": "jaeger",
            "opentelemetry": {
              "port": 4317,
              "service": "jaeger-collector.istio-system.svc.cluster.local"
            }
```

Quais Services o exemplo cria?

```bash
yq -r 'select(.kind == "Service") | .metadata.name + ": " + ([.spec.ports[].port | tostring] | join(", "))' samples/addons/jaeger.yaml
```

```text saída
tracing            80, 16685
zipkin             9411
jaeger-collector   14268, 14250, 9411, 4317, 4318
```

`tracing` na porta 80 é a tela, aberta com `istioctl dashboard jaeger`. O `zipkin` na 9411 está ali porque o Jaeger também entende o formato antigo.

## Procurar bem

Uma ferramenta cheia de rastros não ajuda sozinha. As três buscas que resolvem a maioria dos casos:

**Achar o rastro certo**

```fluxo
Pela duração: "caixa, mais de 1 segundo, última hora"
Pela etiqueta: "http.status_code = 503"
Pelo número: pegue o traceparent do log e cole na busca
```

A terceira é a mais usada no plantão. Para ela funcionar, o [log de acesso](/conceitos/campos-do-log-de-acesso-do-istio) precisa ter o número do rastro.

## Escolher

```ramos
O que você já tem?
Nada, quer começar hoje -> Jaeger
Grafana com Loki ou Mimir -> Tempo: do gráfico ao rastro com um clique
Um Zipkin que funciona -> fique; ponha o coletor na frente
Um serviço pago de observabilidade -> mande OTLP para ele, pelo coletor
```

> [!nao] Deixar o Jaeger de exemplo em produção
>
> Ele guarda tudo **na memória** do pod. Reiniciou, sumiram os rastros, em geral logo depois do incidente que você queria investigar. Para valer, configure um armazenamento.

> [!atencao] Guardar é uma escolha separada
>
> Jaeger para começar, Tempo para volume com Grafana, Zipkin para quem já tem. Com OTLP e o coletor no meio, a decisão pode mudar sem tocar no mesh.
