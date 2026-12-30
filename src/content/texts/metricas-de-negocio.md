> [!definicao]
>
> Uma **métrica de negócio** conta o que interessa a quem é dono da empresa: pedidos aceitos, pagamentos recusados, cadastros, entregas atrasadas. A **métrica técnica** conta o que interessa à máquina: CPU, memória, erros 500.

> [!analogia] A loja iluminada e vazia
>
> Luz acesa, ar funcionando, portas abertas, música tocando. O eletricista diz que está **tudo perfeito**. Só que alguém deixou a placa “FECHADO” virada para a rua, e não entra ninguém desde as nove. O eletricista não olha para isso.

```animacao
loja-iluminada-e-vazia
```

## O que a técnica não vê

- O botão “Pedir” sumiu no celular. **Zero erros**, porque nenhum pedido chega.
- O cupom de desconto está dando 100%. Tudo responde 200, rapidíssimo.
- O provedor de pagamento recusa um cartão em cada três. Para o servidor, “recusado” é uma resposta normal.

Nos três, os painéis técnicos estão verdes.

## Medir

Na mesma linha em que o pedido é aceito:

```py
PIZZAS = Counter("pizzaria_pizzas_total", "Pizzas pedidas.", ["sabor"])
RECUSAS = Counter("pizzaria_pagamentos_recusados_total", "Cartões recusados.", ["motivo"])

def aceitar(pedido):
    gravar(pedido)
    PIZZAS.labels(pedido.sabor).inc()
```

Conte **depois** de gravar. Antes, você conta tentativas.

## Comparar com o quê?

Cem pizzas por hora é bom? Às 15h, ótimo. Às 20h de sexta, um desastre. O melhor comparador costuma ser a **mesma hora, no mesmo dia da semana passada**:

```promql
sum(increase(pizzaria_pizzas_total[1h]))
  / sum(increase(pizzaria_pizzas_total[1h] offset 7d))
```

Pizzas por hora nesta sexta e na anterior:

```text saída
até     hoje   semana passada   diferença
14h30    196          178          +10%
15h30    100           74          +35%
16h30     86           65          +32%
17h30    101           69          +46%
18h30    331          282          +17%
19h30   1245          973          +27%
20h30   2449         1940          +26%
```

O movimento vai de 86 a mais de duas mil por hora no mesmo dia. Nenhum limite fixo serviria para as duas pontas. A **comparação** serve: ficou o tempo todo acima da semana passada.

## O alerta mais valioso

```yaml
- alert: VendasCairam
  expr: |
    sum(increase(pizzaria_pizzas_total[30m]))
      < 0.5 * sum(increase(pizzaria_pizzas_total[30m] offset 7d))
    and
    sum(increase(pizzaria_pizzas_total[30m] offset 7d)) > 50
  for: 10m
  annotations:
    summary: "Vendas abaixo da metade da semana passada"
```

Ele não sabe **qual** é o problema, e pega todos: botão sumido, pagamento fora, site lento, internet caída.

A segunda parte, `> 50`, evita alarme de madrugada, quando vender duas em vez de cinco é só o acaso. Feriados vão disparar à toa. Está tudo bem: são poucos, e dá para silenciar antes.

## Funil

Uma razão entre etapas mostra **onde** as pessoas param. De cada cem que abrem o cardápio, quantas pedem:

```text saída
14h30  36%
15h30  32%
16h30  33%
17h30  30%
18h30  37%
19h30  39%
20h30  35%
```

O número é mais estável do que as vendas, porque não depende do movimento. Se um dia cair para 10%, alguma coisa entre o cardápio e o pedido quebrou.

## Prometheus não é o caixa

| Pergunta | Onde responder |
| --- | --- |
| As vendas caíram agora? | Prometheus |
| Quanto faturamos em novembro? | **banco de dados** |
| Quais clientes compraram duas vezes? | banco de dados |

Contadores perdem um pouco a cada reinício, e o `increase` é uma estimativa, por isso até aparecem frações. Para acompanhar, é ótimo. Para pagar imposto, não.

E **nunca** ponha cliente, CPF ou número do pedido como label.

## Quais escolher

- [ ] O que a empresa **vende** ou entrega, por minuto
- [ ] Quantas **tentativas** não deram certo, por motivo
- [ ] O **tempo até o cliente receber**, e não só até o servidor responder
- [ ] Uma etapa do **funil**

Peça a quem cuida do negócio que escolha. A pergunta que funciona: “o que faria você **ligar** para nós no domingo?”.

> [!nao] Métrica de vaidade
>
> “Um milhão de acessos no total” só cresce, e não muda decisão nenhuma. Prefira o que pode **piorar**.

> [!atencao] Ponha no alto
>
> No dashboard principal, pedidos por minuto vem **antes** de CPU. Todos os andares da empresa entendem esse número, e ele começa as conversas certas.
