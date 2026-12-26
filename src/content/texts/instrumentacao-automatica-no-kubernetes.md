> [!definicao]
>
> O Operator pode **injetar** a instrumentação no pod no momento em que ele nasce. A imagem da aplicação não muda.

> [!analogia] O uniforme na entrada
>
> O funcionário chega com a própria roupa. Na portaria, alguém entrega o crachá e o rádio **antes** de ele começar. Quem já estava lá dentro não recebe nada até sair e entrar de novo.

```animacao
uniforme-na-entrada
```

## 1. Diga como instrumentar

```yaml instrumentacao.yaml
apiVersion: opentelemetry.io/v1alpha1
kind: Instrumentation
metadata:
  name: padrao
  namespace: loja
spec:
  exporter:
    endpoint: http://central-collector.observabilidade:4318
  propagators:
    - tracecontext
    - baggage
  sampler:
    type: parentbased_traceidratio
    argument: "0.25"
```

## 2. Peça no pod

```yaml deployment.yaml
spec:
  template:
    metadata:
      annotations:
        instrumentation.opentelemetry.io/inject-nodejs: "true"
```

| Linguagem | Anotação |
| --- | --- |
| Node.js | `instrumentation.opentelemetry.io/inject-nodejs` |
| Java | `instrumentation.opentelemetry.io/inject-java` |
| Python | `instrumentation.opentelemetry.io/inject-python` |
| .NET | `instrumentation.opentelemetry.io/inject-dotnet` |

## 3. Veja o que ele fez

No teste, um servidor Node comum ganhou isto sozinho:

```text
NODE_OPTIONS=--require /otel-auto-instrumentation-nodejs/autoinstrumentation.js
OTEL_SERVICE_NAME=pedidos
OTEL_EXPORTER_OTLP_ENDPOINT=http://central-collector.observabilidade:4318
OTEL_RESOURCE_ATTRIBUTES=k8s.deployment.name=pedidos,k8s.namespace.name=loja,...
```

O nome do serviço veio do Deployment, e os spans chegaram ao Collector.

> [!atencao] Ordem de criação
>
> Crie o `Instrumentation` **antes** do Deployment. Se o pod já existia, rode `kubectl rollout restart deployment/pedidos -n loja`.

> [!atencao] Projetos com import
>
> A injeção usa `--require`. Em aplicações com módulos ES, a cobertura fica incompleta sem o hook de carregamento. Para elas, prefira colocar a [instrumentação no projeto](/conceitos/instrumentacao-com-opentelemetry).
