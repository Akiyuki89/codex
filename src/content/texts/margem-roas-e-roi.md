> [!definicao]
>
> A **margem de contribuição** é o que **sobra de uma venda** depois dos custos que existem por causa dela. O **ROAS** (*return on ad spend*) é a **receita dividida pela verba**. O **ROI** (*return on investment*) é o **lucro dividido pelo investimento**.

> [!analogia] O bolo da festa da escola
>
> A turma vendeu R$ 200 em fatias de bolo e gritou “ganhamos duzentos!”. A tia que comprou a farinha, os ovos e a cobertura levantou a mão: **foram R$ 80**. Sobraram R$ 120, e ainda faltava pagar o cartaz que chamou a freguesia. O valor da caixinha é a receita. O que sobra depois da tia é a margem.

```animacao
bolo-da-escola-trafego
```

## Margem de contribuição

Alguns custos só existem quando há venda: o produto, a embalagem, o frete que você paga, o imposto, a taxa do cartão, a comissão e as devoluções. São os **custos variáveis**.

> Margem = receita − custos variáveis

Num pedido médio da Grão Cedo:

| | Valor |
| --- | --- |
| Receita do pedido | R$ 200 |
| Café, embalagem, frete, imposto e taxas | − R$ 80 |
| **Margem de contribuição** | **R$ 120, ou 60%** |

Aluguel e salários existem mesmo sem vender. São custos **fixos**, e quem os paga é a soma das margens.

## ROAS: a conta rápida

> ROAS = receita ÷ verba dos anúncios

No mês, 20.000 ÷ 10.000 = **2**. Cada R$ 1 em anúncio trouxe R$ 2 de receita. Algumas plataformas escrevem isso como **200%**.

É a métrica preferida dos painéis, porque a plataforma conhece as duas partes. Ela **não conhece** seus custos.

## ROAS de equilíbrio

Quanto de ROAS é preciso para empatar?

> ROAS de equilíbrio = 1 ÷ margem

| Margem | ROAS para empatar | Com ROAS 2, a mídia |
| --- | --- | --- |
| 60% | 1,67 | Se paga, e sobra |
| 40% | 2,50 | Dá prejuízo |
| 15% | 6,67 | Dá muito prejuízo |

O **mesmo ROAS 2** é bom na primeira linha e ruim nas outras. Por isso, a pergunta “qual ROAS é bom?” só tem resposta depois de “qual é a sua margem?”.

```js equilibrio.mjs
const receita = 20_000
const verba = 10_000

for (const margem of [0.6, 0.4, 0.15]) {
  const sobra = receita * margem - verba
  console.log(
    `margem ${margem * 100}%`.padEnd(12),
    `empata em ${(1 / margem).toFixed(2)}`,
    `resultado R$ ${sobra}`,
  )
}
```

```bash
node equilibrio.mjs
```

```text
margem 60%   empata em 1.67 resultado R$ 2000
margem 40%   empata em 2.50 resultado R$ -2000
margem 15%   empata em 6.67 resultado R$ -7000
```

## ROI: a conta honesta

> ROI = lucro ÷ investimento

Na Grão Cedo, a margem do mês é 20.000 × 60% = R$ 12.000. Tirando a verba, sobram R$ 2.000:

- ROI sobre a mídia = 2.000 ÷ 10.000 = **20%**

Diga sempre **o que entrou** no lucro. Aqui os R$ 5.000 de equipe e ferramentas ainda não entraram, e o [exemplo completo](/conceitos/exemplo-completo-de-campanha) mostra o que acontece quando entram.

## Quando usar cada um

> [!sim] ROAS
>
> Para comparar campanhas que vendem produtos com margem parecida.

> [!sim] ROI
>
> Para decidir se o dinheiro fica no anúncio ou vai para outra coisa.

> [!nao] ROAS entre produtos de margens diferentes
>
> ROAS 3 num café de margem 60% rende mais do que ROAS 5 numa cafeteira de margem 15%.

## O erro mais comum

Mandar a campanha perseguir o maior ROAS. Com a verba bem baixa, ele sobe: a plataforma pega só quem já ia comprar. O ROAS fica lindo, e o lucro em reais encolhe. Compare também **quanto sobrou**, em dinheiro.

> [!atencao] A receita do ROAS é a atribuída
>
> O painel conta as vendas que a plataforma **acredita** ter causado. Pedidos cancelados e devolvidos costumam continuar lá. Compare com o banco de dados, como em [reconciliação](/conceitos/reconciliacao-de-conversoes).
