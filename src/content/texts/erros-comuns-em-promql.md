> [!definicao]
>
> O PromQL aceita muita coisa que **não faz sentido**. A consulta roda, desenha uma linha bonita e responde outra pergunta. Este artigo junta as armadilhas mais frequentes, com a saída de cada uma.

> [!analogia] O troco errado
>
> A calculadora nunca diz “você digitou o preço errado”. Ela devolve um número, com toda a segurança. Quem percebe é o caixa que **tem uma ideia do valor** antes de fazer a conta.

```animacao
troco-errado
```

## 1. Somar antes do rate

A loja 2 reiniciou às 19h10. Veja a soma das duas lojas às 19h12:

```promql
rate(sum(http_requests_total)[5m:15s])
sum(rate(http_requests_total[5m]))
```

```text resposta
rate por fora:   757.5 acessos por segundo
rate por dentro: 3.105 acessos por segundo
```

A primeira viu a **soma** cair e entendeu que tudo recomeçou do zero. Inventou centenas de acessos.

## 2. rate em um gauge

```promql
rate(pizzaria_forno_ocupado[5m])
```

```text resposta
{instance="loja-1", job="pizzaria"} => 0.123
{instance="loja-2", job="pizzaria"} => 0.112
```

Roda, e o número não significa nada. Cada vez que uma pizza **sai** do forno, o `rate` imagina um reinício. Para gauge, use `delta`, `deriv` ou `avg_over_time`.

## 3. Vazio não é zero

Quantos erros houve no cardápio com o código 503?

```promql
sum(rate(http_requests_total{status="503"}[5m]))
```

```text resposta
(vazio)
```

Não é zero: é **nada**. Se essa parte entra em uma divisão, a conta toda some. Quando o zero faz sentido:

```promql
sum(rate(http_requests_total{status="503"}[5m])) or vector(0)
```

```text resposta
{} => 0
```

E para perceber uma métrica que **sumiu**, existe o `absent()`:

```promql
absent(up{job="cozinha"})
```

```text resposta
{job="cozinha"} => 1
```

## 4. A média das porcentagens

Que parte dos acessos deu erro na loja 1? Duas formas:

```text saída
média das rotas:    2.477%
erros sobre o total: 1.497%
```

A primeira tira a média das quatro rotas, como se todas tivessem o mesmo movimento. A certa **soma os erros, soma os totais e divide uma vez**.

## 5. A janela curta demais

```promql
rate(http_requests_total{rota="/cardapio", status="200"}[20s])
```

Visitando a cada 15 segundos, em 20 cabe um valor, às vezes dois. O gráfico sai todo picotado. Use no mínimo quatro intervalos, ou `$__rate_interval` no Grafana.

## 6. O percentil sem o le

`histogram_quantile` devolve **vazio** se o `sum by` não tiver o `le`. É a causa em nove de cada dez painéis de percentil sem dados.

## 7. As horas em UTC

São 20h30 no Brasil:

```promql
hour()
```

```text resposta
{} => 23
```

O PromQL só conhece **UTC**, três horas à frente de Brasília. Uma regra que só vale das 11h às 23h precisa ser escrita das 14h às 2h, ou descontar o fuso:

```promql
hour(vector(time() - 3 * 3600))
```

```text resposta
{} => 20
```

O dia da semana, `day_of_week()`, tem o mesmo problema.

## 8. Dividir por zero

De madrugada, sem nenhum acesso, `0 / 0` dá **`NaN`**, “não é um número”. O painel fica estranho, e o alerta não dispara, já que `NaN > 0.05` é falso. Se quer exigir um mínimo de movimento:

```promql
  sum(rate(http_requests_total{status=~"5.."}[5m]))
/ (sum(rate(http_requests_total[5m])) > 0.1)
```

Abaixo de um acesso a cada dez segundos, não há conta nenhuma.

## O método

Quando o resultado parecer estranho, **abra a consulta por dentro**:

1. Rode só o **seletor**: `http_requests_total{status="500"}`. Há séries?
2. Acrescente a **janela e o rate**. Os valores têm um tamanho razoável?
3. Acrescente a **soma**. Quais rótulos sobraram?
4. Rode **cada lado** da divisão sozinho. Os rótulos são iguais?
5. Compare com algo que você **já sabe**: “em uma sexta à noite, uns seis por segundo”.

Na interface do Prometheus, a aba **Explain** mostra a árvore da consulta, com quantas séries passam em cada etapa.

- [ ] O contador passou por `rate` ou `increase`?
- [ ] O `rate` está dentro e o `sum` está fora?
- [ ] Os dois lados da conta têm os mesmos rótulos?
- [ ] O que acontece quando não há dados?
- [ ] O número bate com a sua intuição?

> [!nao] Copiar uma consulta da internet para um alerta
>
> Os nomes de rótulos da outra casa não são os seus. Ela roda, volta vazia e nunca avisa. Teste com um problema de verdade, ou provocado.

> [!atencao] Deixe um comentário
>
> O PromQL aceita `#`. Uma linha dizendo **que pergunta** a consulta responde poupa meia hora de quem vier depois.
