> [!definicao]
>
> **Tempestade de tentativas** é o que acontece quando muitos serviços repetem ao mesmo tempo. O serviço que tropeçou recebe várias vezes a carga normal, justo quando está pior, e não levanta mais.

> [!analogia] O grupo da família
>
> A tia pergunta "alguém viu a vovó?". Cada um dos oito **reencaminha** para três grupos. Em um minuto a vovó tem noventa ligações, o telefone trava, e ela não consegue atender nem para dizer que estava no jardim. Ninguém fez por mal.

```animacao
grupo-da-familia-istio
```

## A conta que assusta

Três serviços em fila. Cada um tenta 3 vezes além da primeira, ou seja, 4 no total:

```js conta.mjs
for (const [nome, tentativas] of [["1 extra", 2], ["2 extras", 3], ["3 extras", 4]]) {
  const andares = [1, 2, 3].map((n) => tentativas ** n);
  console.log(nome.padEnd(9), "->", andares.join(" -> "), "visitas ao último");
}
```

```text quantas visitas nasce de um clique
1 extra   -> 2 -> 4 -> 8 visitas ao último
2 extras  -> 3 -> 9 -> 27 visitas ao último
3 extras  -> 4 -> 16 -> 64 visitas ao último
```

Com três andares e três extras, **um** clique vira **64** visitas ao banco de dados. Só acontece quando ele já está mal.

## Vendo a multiplicação

Uma repetição no programa (o `--retry` do curl) e outra no Istio (três extras):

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
      retries: { attempts: 3, retryOn: 5xx }
```

```bash
kubectl apply -f tentar.yaml
kubectl exec deploy/site -- curl -s -o /dev/null --retry 3 --retry-delay 1 pedidos/status/500
kubectl logs deploy/pedidos -c pedidos --since=20s | grep -c 'GET /status/500'
```

```text visitas
16
```

Quatro do curl, vezes quatro do proxy.

## Primeira regra: um andar só

```ramos
Em qual andar repetir?
Todos -> multiplica
Só na entrada -> repete a corrente inteira, até o que já tinha dado certo
Só em quem chama o serviço frágil -> repete só o pedaço que falhou
```

Ou o programa repete, ou o Istio. Para desligar no Istio, escreva `attempts: 0`.

## Segunda regra: um orçamento

O `DestinationRule` tem o **`retryBudget`**. Ele diz qual fatia das chamadas em andamento pode ser repetição:

```yaml orcamento.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: pedidos
spec:
  host: pedidos
  trafficPolicy:
    retryBudget:
      percent: 20              # no máximo 20% do que está em andamento
      minRetryConcurrency: 1   # mas sempre pelo menos uma por vez
```

Cinquenta pedidos ao mesmo tempo, todos falhando, sem e com o orçamento:

```text sem orçamento
500 chamadas viraram 2000 visitas
```

```text com o orçamento de 20%
500 chamadas viraram 525 visitas
```

As repetições continuam ajudando em um dia comum, em que poucas chamadas falham. Quando **tudo** falha, o orçamento acaba depressa e o serviço respira.

## Terceira regra: respiro

O Envoy espera um tempo curto e **sorteado** antes de repetir, e aumenta a cada vez. O sorteio evita que todos voltem juntos. O campo `backoff`, em `retries`, muda o ponto de partida.

> [!nao] Aumentar as tentativas durante a queda
>
> É o reflexo natural: "está falhando, vou tentar mais". Cada tentativa extra é lenha no fogo. Durante a queda, **diminua**. Quem corta a chamada de vez é o [circuit breaker](/conceitos/circuit-breaker-no-istio).

> [!atencao] Conte os andares
>
> Tentativas se multiplicam, e não se somam. Repita em um lugar só e ponha um `retryBudget` nos serviços que muita gente chama.
