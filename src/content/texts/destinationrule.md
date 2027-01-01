> [!definicao]
>
> A **DestinationRule** diz **como falar** com um destino, depois que o VirtualService escolheu **qual** é: como dividir entre as cópias, quantas ligações abrir, quando descansar uma cópia doente e que cifra usar.

> [!analogia] As instruções na porta
>
> O guia apontou o prédio certo. Na porta há um aviso: "**até três pessoas** por vez, use a **fila mais curta**, e se um guichê estiver com problema, **pule** por um minuto". O aviso não diz quem deve vir. Diz como se comportar ao chegar.

```animacao
instrucoes-na-porta-istio
```

## Os dois juntos

| | VirtualService | DestinationRule |
| --- | --- | --- |
| Pergunta | Para onde vai? | Como tratar quem recebe? |
| Momento | Antes de escolher | Depois de escolher |
| Exemplos | Caminho, peso, prazo | Balanceamento, limite, TLS |
| Precisa do outro? | Só se usar subsets | Não |

## Uma de verdade

```yaml pedidos-destino.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: pedidos }
spec:
  host: pedidos
  trafficPolicy:
    loadBalancer: { simple: LEAST_REQUEST } # a cópia menos ocupada
    connectionPool:
      tcp: { maxConnections: 100, connectTimeout: 2s }
      http: { http1MaxPendingRequests: 50 } # no máximo 50 na fila
    outlierDetection: # pule a cópia com 5 erros seguidos
      consecutive5xxErrors: 5
      baseEjectionTime: 30s
```

O proxy do site traduziu cada linha para a língua do Envoy:

```bash
kubectl apply -f pedidos-destino.yaml
istioctl proxy-config cluster deploy/site --fqdn pedidos.default.svc.cluster.local -o json |
  jq '.[0] | {lbPolicy, connectTimeout, limites: .circuitBreakers.thresholds[0], descanso: .outlierDetection}'
```

```text saída
{
  "lbPolicy": "LEAST_REQUEST",
  "connectTimeout": "2s",
  "limites": {
    "maxConnections": 100,
    "maxPendingRequests": 50,
    "maxRequests": 4294967295,
    "maxRetries": 4294967295
  },
  "descanso": {
    "consecutive5xx": 5,
    "baseEjectionTime": "30s",
    "enforcingConsecutive5xx": 100,
    "enforcingSuccessRate": 0
  }
}
```

Os números enormes são "sem limite": valem para o que você não definiu.

## Os quatro blocos

```ramos
O que quero controlar?
Como dividir entre as cópias -> loadBalancer
Quantas ligações e pedidos ao mesmo tempo -> connectionPool
Quando pular uma cópia que erra -> outlierDetection
Que cifra usar com este destino -> tls
```

## Qual regra vale?

Pode haver uma para o mesh inteiro, uma por serviço e uma por versão. A mais **específica** ganha, e ganha **inteira**: um bloco definido na versão substitui o do serviço.

E, para um mesmo serviço, o Istio procura nesta ordem: no namespace de quem chama, no namespace do serviço, no `istio-system`. Usa a **primeira** que achar.

> [!sim] Um padrão para todos
>
> Uma DestinationRule no `istio-system`, com `host: "*.local"`, vale para tudo que não tem a sua. É bom lugar para um prazo de ligação e um descanso de cópias. Veja [Uma regra padrão para o mesh](/conceitos/regra-padrao-para-o-mesh).

> [!nao] Escrever um bloco tls sem querer
>
> Um `tls: { mode: DISABLE }` copiado de um exemplo desliga a cifra para aquele destino, e com STRICT do outro lado a chamada vira 503. Sem o bloco `tls`, o mTLS automático cuida de tudo.

> [!atencao] Escolhido o prédio, leia a porta
>
> VirtualService escolhe, DestinationRule cuida de como se chega. Quatro blocos: balanceamento, limites, descanso e cifra. Só escreva os que precisa.
