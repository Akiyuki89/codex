> [!definicao]
>
> Escrever as mesmas proteções em cada serviço cansa, e alguém esquece. O Istio aceita um **padrão do mesh**, que vale para quem não disse nada.

> [!analogia] O uniforme da escola
>
> A escola tem **um uniforme**. Ninguém precisa pensar todo dia. A aula de natação tem outra roupa, e nela vale **a roupa da natação**, inteira: não se entra na piscina de uniforme com uma touca por cima.

```animacao
uniforme-da-escola-istio
```

## Repetições para todos

O padrão das [novas tentativas](/conceitos/novas-tentativas-no-istio) mora na configuração geral, o `MeshConfig`:

```yaml istio.yaml
apiVersion: install.istio.io/v1alpha1
kind: IstioOperator
spec:
  profile: ambient
  meshConfig:
    defaultHttpRetryPolicy:
      attempts: 1
      retryOn: connect-failure,refused-stream
```

```text antes
{"retryOn":"connect-failure,refused-stream,unavailable,cancelled,retriable-status-codes","numRetries":2}
```

```bash
istioctl install -f istio.yaml -y
```

```text depois
{"retryOn":"connect-failure,refused-stream","numRetries":1}
```

Nenhum pod reiniciou. O istiod recalculou e mandou a novidade a todos os proxies.

## Proteção de destino para todos

Um `DestinationRule` criado no namespace da instalação, com um nome curinga, serve para o mesh:

```yaml geral.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: padrao
  namespace: istio-system      # o namespace raiz
spec:
  host: "*.local"              # todo serviço de dentro do cluster
  trafficPolicy:
    connectionPool:
      tcp: { connectTimeout: 2s }
    outlierDetection:
      consecutive5xxErrors: 5
      maxEjectionPercent: 50
```

```text o que o proxy do site recebeu
{"servico":"pedidos","connectTimeout":"2s","tira_doentes":true}
{"servico":"frete","connectTimeout":"2s","tira_doentes":true}
```

## A exceção vence inteira

O `frete` ganha uma regra própria, só com o tempo de conexão:

```yaml frete.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: frete
spec:
  host: frete
  trafficPolicy:
    connectionPool:
      tcp: { connectTimeout: 5s }
```

```text os mesmos dois serviços
{"servico":"pedidos","connectTimeout":"2s","tira_doentes":true}
{"servico":"frete","connectTimeout":"5s","tira_doentes":false}
```

O `frete` ficou com os 5 segundos e **perdeu** a retirada de cópias doentes. As regras não se somam. Quem escreve uma exceção precisa **repetir** o que quer manter.

```ramos
Qual DestinationRule vale?
O do namespace de quem chama -> primeiro
O do namespace do serviço chamado -> se não houver o anterior
O do istio-system -> se não houver nenhum dos dois
```

## E o prazo?

Não há campo geral de prazo. Cada rota tem o seu, no `VirtualService` ou no `HTTPRoute`. Faz sentido: dois segundos são eternos para um preço e pouco para um relatório.

## O que vale a pena padronizar

| Regra | No padrão? |
| --- | --- |
| Tempo para conectar (1 a 2 s) | Sim: conectar é rápido ou não vai acontecer |
| Tirar cópias doentes | Sim, com `maxEjectionPercent` |
| Repetir falhas de conexão | Sim, já vem |
| Repetir erro 5xx | Não: depende do que a chamada faz |
| Limite de conexões | Não: cada serviço tem o seu tamanho |
| mTLS estrito | Sim, com [PeerAuthentication](/conceitos/peerauthentication) |

> [!nao] Mudar o padrão numa sexta-feira
>
> Uma linha no `istio-system` alcança **todos** os serviços de uma vez. Teste em um namespace, com uma regra local igual, e só depois suba para o mesh. E deixe poucas pessoas com essa [permissão](/conceitos/quem-pode-mexer-nas-regras-do-istio).

> [!atencao] Padrão modesto, exceção completa
>
> Ponha no geral só o que não faz mal a ninguém. E, ao abrir uma exceção, escreva a regra inteira: a do mesh deixa de valer para aquele serviço.
