> [!definicao]
>
> O recurso **Telemetry** diz o que cada proxy deve observar e para onde mandar. Substitui um punhado de opções antigas espalhadas pela instalação, e não exige reiniciar nada.

> [!analogia] O regulamento do colégio
>
> A regra geral: uniforme completo. O **laboratório** acrescenta: óculos. A turma do teatro tem a sua: roupa livre. Ninguém rasga o regulamento: vale a regra **mais perto de você**, e o que ela não diz continua valendo como antes.

```animacao
regulamento-do-colegio-istio
```

## As três partes

```yaml mesh.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: geral
  namespace: istio-system             # sem selector: o mesh inteiro
spec:
  accessLogging:
    - providers: [{ name: envoy }]
      filter: { expression: "response.code >= 400" }
  metrics:
    - providers: [{ name: prometheus }]
      overrides:
        - match: { metric: REQUEST_SIZE }
          disabled: true
```

A terceira, `tracing`, segue a mesma forma: um provedor e, dentro, as opções.

## Endereço e vontade

```ramos
Onde se escreve cada coisa?
Para onde mandar (coletor, formato) -> extensionProviders, no meshConfig: quem cuida do mesh
O que mandar e quanto -> Telemetry: quem cuida do serviço
```

Dois provedores já vêm prontos: `envoy`, para o log na saída do contêiner, e `prometheus`, para as métricas. O nome de um provedor que não existe **não dá erro** ao aplicar, então confira:

```bash
kubectl get configmap istio -n istio-system -o jsonpath='{.data.mesh}' | grep -A3 -E 'extensionProviders|defaultProviders'
```

```text os que esta instalação conhece, além dos prontos
defaultProviders:
  metrics:
  - prometheus
enablePrometheusMerge: true
```

## Quem ganha

Agora o namespace `default` tem opinião própria sobre o log:

```yaml loja.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: loja
  namespace: default
spec:
  accessLogging:
    - providers: [{ name: envoy }]      # sem filtro: grava tudo
```

Um pedido bom e um 404, primeiro só com a regra do mesh e depois com as duas:

```text só a do mesh
log:     "GET /status/404 HTTP/1.1" 404
métrica: tamanho do pedido desligada
```

```text com a do namespace também
log:     "GET /get HTTP/1.1" 200
log:     "GET /status/404 HTTP/1.1" 404
métrica: tamanho do pedido desligada
```

O log passou a gravar tudo, porque o namespace falou de log. A métrica de tamanho **continua desligada**, porque ele não falou de métrica. A troca é feita **por parte**, e não pelo arquivo todo.

| Altura | Onde fica | Quantos |
| --- | --- | --- |
| Mesh | `istio-system`, sem `selector` | Um |
| Namespace | No namespace, sem `selector` | Um por namespace |
| Serviço | No namespace, com `selector` ou `targetRefs` | Um por serviço |

## Para waypoint e gateway

O `selector` procura etiquetas de pod. Para um [waypoint](/conceitos/waypoint) ou gateway da Gateway API, aponte para o recurso:

```yaml trecho
spec:
  targetRefs:
    - group: gateway.networking.k8s.io
      kind: Gateway
      name: waypoint
  accessLogging:
    - providers: [{ name: envoy }]
```

## Quem é responsável por quê

**Uma divisão que funciona**

```fluxo
A plataforma declara os provedores
A plataforma escreve um Telemetry geral, econômico
Cada equipe pode ter o do seu namespace
Um serviço em investigação ganha um próprio, com data para sair
```

> [!nao] Criar dois Telemetry gerais no mesmo namespace
>
> Um para log, outro para rastro: parece organizado. A documentação só garante **um** sem `selector` por namespace, e com dois não há promessa de qual vale. Junte as partes em um arquivo.

> [!atencao] Provedor é endereço, Telemetry é vontade
>
> `accessLogging`, `tracing` e `metrics` no mesmo recurso. A regra mais próxima vale, parte por parte. Um geral por namespace.
