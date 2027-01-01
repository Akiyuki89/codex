> [!definicao]
>
> **Amostragem** é gravar só uma parte dos rastros. Cada um ocupa espaço e rede, e mil rastros iguais de pedidos bons não ensinam mais que dez. No Istio, a parte é o `randomSamplingPercentage`.

> [!analogia] O fiscal da feira
>
> Ele não pesa toda laranja. Pega **uma caixa a cada cem** e confere. Dá para saber se a feira vai bem. Mas a caixa podre que machucou um freguês talvez não estivesse entre as sorteadas. Para essa, a regra é outra: **reclamação sempre abre a caixa**.

```animacao
fiscal-da-feira-istio
```

## Um a cada dez

```yaml dez.yaml
apiVersion: telemetry.istio.io/v1
kind: Telemetry
metadata:
  name: rastros
  namespace: default
spec:
  tracing:
    - providers: [{ name: rastros }]
      randomSamplingPercentage: 10
```

```bash
kubectl exec deploy/site -- sh -c 'for i in $(seq 200); do curl -s -o /dev/null frete; done'
kubectl logs -n observabilidade deploy/coletor | grep 'Trace ID' | sort -u | wc -l
```

```text rastros gravados, de 200 pedidos
20
```

Perto de vinte, e não vinte exatos: é sorteio, um por pedido.

## A decisão viaja

Quem sorteia é o **primeiro** proxy. O resultado vai no fim do `traceparent`: `01` grava, `00` não. Os seguintes **obedecem**, para a árvore não ficar com buracos.

E para gravar **um** pedido de propósito? O Envoy tem um cabeçalho para isso, `x-client-trace-id`. Com ele, o primeiro proxy grava sempre:

```bash
kubectl exec deploy/site -- curl -s -o /dev/null \
  -H 'x-client-trace-id: meu-teste' \
  -H 'traceparent: 00-11112222333344445555666677778888-1111222233334444-01' caixa

kubectl logs -n observabilidade deploy/coletor | node arvore.mjs | grep -A9 11112222
```

```text este foi gravado, com certeza
rastro 21 (11112222...), 6 trechos
  site chama caixa                244 ms  200
    caixa atende                  241 ms  200
      caixa chama frete           5 ms  200
        frete atende              1 ms  200
      caixa chama pedidos         209 ms  200
        pedidos atende            205 ms  200
```

O `traceparent` ali só escolhe o **número** do rastro, para achá-lo depois. Sozinho ele não garante nada: em 40 pedidos com o final `01` e sem o outro cabeçalho, o proxy gravou 6. Ele fez o próprio sorteio.

É assim que se investiga em produção: 1% para todos, e 100% **para o pedido que você está testando**.

O outro lado do truque é um cuidado. Se o gateway aceitar o `x-client-trace-id` de fora, qualquer cliente liga a gravação de todos os seus pedidos.

## Decidir no fim

O primeiro proxy sorteia **antes** de saber como o pedido vai terminar. Com 1%, um erro raro quase nunca é gravado. A saída é gravar tudo no proxy e deixar o coletor escolher depois, já sabendo o final:

```yaml trecho
processors:
  tail_sampling:                       # na imagem "contrib" do coletor
    decision_wait: 10s                 # espera a árvore se completar
    policies:
      - { name: erros,  type: status_code, status_code: { status_codes: [ERROR] } }
      - { name: lentos, type: latency,     latency: { threshold_ms: 1000 } }
      - { name: resto,  type: probabilistic, probabilistic: { sampling_percentage: 1 } }
```

```ramos
Começo ou fim?
Decidir no começo -> barato: o que não foi sorteado nem sai do proxy
Decidir no fim -> guarda todo erro, e o coletor precisa ver TUDO, com memória para isso
```

No fim, todos os trechos de um rastro têm de chegar ao **mesmo** coletor. Com várias cópias, há uma camada que distribui pelo número do rastro. O trecho acima vem da documentação do coletor e não foi executado aqui.

## Que número usar?

| Pedidos por segundo | Comece com |
| --- | --- |
| Até 10 | 100% |
| Centenas | 5 a 10% |
| Milhares | 1%, com decisão no fim para os erros |

Um serviço pode ter o próprio número, com um [Telemetry](/conceitos/telemetry-api) no namespace dele. O pagamento pode ficar em 50% e o catálogo em 0,5%.

> [!nao] Usar o rastro para contar pedidos
>
> Com 10% de sorteio, "3 erros nos rastros" pode ser trinta ou nenhum. Quantidade se lê na [métrica](/conceitos/metricas-prontas-do-istio), que conta tudo. O rastro explica **um** caso.

> [!atencao] Um por cento, mais os que doem
>
> Sorteio baixo no começo, `x-client-trace-id` para o teste do momento e decisão no fim quando os erros raros importam. O primeiro proxy decide por todos.
