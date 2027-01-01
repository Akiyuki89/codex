> [!definicao]
>
> **Nova tentativa**, ou *retry*, é repetir a chamada quando ela falha. Quem repete é o proxy de quem chama. O programa só vê o resultado final.

> [!analogia] A campainha do vizinho
>
> Você toca e ninguém vem. Talvez ele esteja no banho. Você **toca de novo** e ele abre. Esperar um pouco entre os toques ajuda, e parar no terceiro é educação. Agora, se o bilhete na porta diz "não moro mais aqui", tocar de novo não muda nada.

```animacao
campainha-do-vizinho-istio
```

## O que já vem ligado

```bash
istioctl proxy-config routes deploy/site --name 80 -o json | jq '.[].virtualHosts[]
  | select(.name | startswith("pedidos")) | .routes[0].route.retryPolicy
  | {retryOn, numRetries}'
```

```text saída
{
  "retryOn": "connect-failure,refused-stream,unavailable,cancelled,retriable-status-codes",
  "numRetries": 2
}
```

Leia a lista: não conseguiu conectar, a conexão foi recusada antes de começar, o serviço avisou que não está disponível (no gRPC). São casos em que é seguro repetir, porque **o trabalho não começou**.

Um erro 500 do programa não está na lista:

```bash
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pedidos/status/500
kubectl logs deploy/pedidos -c pedidos --since=5s | grep -c 'GET /status/500'
```

```text saída
500
1
```

Uma chamada, uma visita ao serviço.

## Pedindo mais

```yaml tentar.yaml
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: pedidos
spec:
  hosts: [pedidos]
  http:
    - route:
        - destination: { host: pedidos }
      timeout: 4s              # o limite de tudo, somado
      retries:
        attempts: 3            # três ALÉM da primeira
        perTryTimeout: 1s      # o prazo de cada uma
        retryOn: 5xx,connect-failure
```

```text a mesma chamada, com a regra
500
4
```

Agora foram **quatro** visitas: a original e três repetições. O erro continuou, porque este caminho falha sempre.

## Quando a falha é passageira

`/unstable` falha em metade das vezes. Quarenta chamadas sem repetição e quarenta com:

```bash
kubectl exec deploy/site -- sh -c 'for i in $(seq 40); do
  curl -s -o /dev/null -w "%{http_code}\n" pedidos/unstable; done | sort | uniq -c'
```

```text sem a regra
     14 200
     26 500
```

```text com a regra
     39 200
      1 500
```

Com chance de meio a meio, quatro falhas seguidas acontecem em 1 a cada 16. O erro caiu muito, e não sumiu.

## Pode repetir?

```ramos
O que a chamada faz?
Só lê (GET) -> pode repetir
Grava com uma chave que evita repetição -> pode repetir
Cobra, envia e-mail, baixa estoque -> só se nem chegou a conectar
Erro 400, 401, 404 -> não adianta; o pedido está errado
```

O perigo é a resposta que se perde no caminho. O pagamento **foi feito**, o aviso não voltou, e o proxy cobra de novo. O `retryOn` padrão evita isso; o `5xx` não.

## Com a Gateway API

```yaml rota.yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: pedidos
spec:
  parentRefs:
    - { group: "", kind: Service, name: pedidos, port: 80 }
  rules:
    - retry:
        attempts: 3
        codes: [500, 503]
        backoff: 100ms         # respiro entre as tentativas
      backendRefs:
        - { name: pedidos, port: 80 }
```

```text visitas para uma chamada a /status/500
4
```

> [!nao] Somar tentativa com tentativa
>
> Se o seu programa já repete três vezes e o Istio também, uma chamada vira **dezesseis**. Escolha um lugar só. A conta completa está em [a tempestade de tentativas](/conceitos/tempestade-de-tentativas).

> [!atencao] Tocar de novo tem etiqueta
>
> Poucas vezes, com respiro, com prazo por tentativa e só para o que pode ser feito duas vezes. Erro que se repete pede conserto, e não insistência.
