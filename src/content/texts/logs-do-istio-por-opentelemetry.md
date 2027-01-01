> [!definicao]
>
> Em vez de escrever o log na saída do contêiner, o Envoy pode **enviá-lo** a um coletor pelo OTLP, o protocolo do OpenTelemetry. O provedor se chama **envoyOtelAls** (*access log service*).

> [!analogia] Ditar ou escrever
>
> Você pode escrever um recado no papel e deixar na mesa, para o contínuo recolher à tarde. Ou **ligar e ditar** para a secretária, que já arquiva na pasta certa. É mais rápido. Mas se a linha cair, o que você ditou **não ficou em papel nenhum**.

```animacao
ditar-ou-escrever-istio
```

## Os dois caminhos

```ramos
Por onde o log sai?
Saída do contêiner -> o kubelet grava em disco, um agente lê e envia
OTLP direto -> o Envoy envia ao coletor, e não há arquivo
```

O primeiro é o padrão, e `kubectl logs` funciona. O segundo tira o disco e o agente do caminho.

## Configurar

```yaml mesh.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    extensionProviders:
      - name: registros
        envoyOtelAls:
          service: coletor.observabilidade.svc.cluster.local
          port: 4317
```

```yaml usa.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: logs
  namespace: default
spec:
  accessLogging:
    - providers: [{ name: registros }]
      match: { mode: SERVER }
```

O coletor é o mesmo de [OpenTelemetry com Istio](/conceitos/opentelemetry-com-istio), com um caminho a mais:

```yaml trecho
service:
  pipelines:
    traces: { receivers: [otlp], exporters: [debug] }
    logs:   { receivers: [otlp], exporters: [debug] }
```

```bash
kubectl exec deploy/site -- curl -s -o /dev/null pedidos/status/201
kubectl logs -n observabilidade deploy/coletor
```

```text o que o coletor recebeu
LogRecord #0
Timestamp: 2026-12-31 21:58:44.046098 +0000 UTC
Body: Str([2026-12-31T21:58:44.046Z] "GET /status/201 HTTP/1.1" 201 - via_upstream - "-" 0 0 0 
0 "-" "curl/8.16.0" "b5f60d54-9416-4e63-8bf3-8f336598498c" "pedidos" "10.244.0.3:8080" 
inbound|8080|| 127
)
Trace ID: 
Span ID: 
	{"resource": {"service.instance.id": "f9e45561-2834-43d2-bca2-417eae98ebe8", 
"service.name": "otelcol", "service.version": "0.167.0"}, "otelcol.component.id": "debug", 
"otelcol.component.kind": "expo
```

A linha é a de sempre, agora dentro de um envelope. E o diário do contêiner?

```bash
kubectl logs deploy/pedidos -c istio-proxy | grep -c 'status/201'
```

```text linhas na saída do contêiner
0
```

Nenhuma. Quem estiver acostumado ao `kubectl logs` precisa saber disso **antes** do plantão.

## Do coletor para o Loki

O pacote do Istio traz um exemplo em `samples/open-telemetry/loki`. O Loki entende OTLP direto, e no coletor fica assim, segundo a documentação:

```yaml trecho
exporters:
  otlphttp/loki:
    endpoint: http://loki.monitoramento:3100/otlp
service:
  pipelines:
    logs: { receivers: [otlp], exporters: [otlphttp/loki] }
```

O Loki não rodou no laboratório: a imagem é grande.

## Campos próprios

O `logFormat` funciona aqui também. Há o `text`, para a linha, e os `labels`, que viram **atributos** do registro e podem ser procurados pelo nome:

```yaml trecho
envoyOtelAls:
  service: coletor.observabilidade.svc.cluster.local
  port: 4317
  logFormat:
    text: "%REQ(:METHOD)% %PATH(NQ)% %RESPONSE_CODE%"
    labels:
      motivo: "%RESPONSE_FLAGS%"
      duracao_ms: "%DURATION%"
```

## Qual dos dois?

```ramos
O que pesa mais para você?
Não perder nenhuma linha -> saída do contêiner: há um arquivo no meio
Kubernetes já com agente de log rodando -> saída do contêiner: está pronto
Um caminho só para rastro, métrica e log -> OTLP
Disco da máquina cheio de log -> OTLP
```

Nada impede os dois: a saída só com erros, e tudo por OTLP.

**Trocar com segurança**

```fluxo
Ligue o OTLP ao lado do log atual
Compare a quantidade de linhas por um dia
Avise a equipe onde procurar agora
Deixe só os erros na saída do contêiner
```

> [!nao] Um coletor só, sem folga
>
> O Envoy guarda poucas linhas na memória. Se o coletor reinicia, as daquele intervalo somem, e sem aviso. Rode mais de uma cópia, e não use este caminho para registro com valor legal.

> [!atencao] Ditado para o coletor
>
> `envoyOtelAls` no meshConfig, `accessLogging` no Telemetry e um caminho `logs` no coletor. Ganha-se um caminho único, e perde-se a rede de segurança do arquivo.
