> [!definicao]
>
> O **ticket médio** (*average order value*, ou AOV) é o **valor médio de um pedido**. O **CPA máximo** é o **limite** que você pode pagar por uma venda sem perder dinheiro nela.

> [!analogia] A placa do viaduto
>
> Antes do viaduto, uma placa avisa: **altura máxima 4,5 m**. O caminhão de 4,5 m passa raspando, e qualquer lombada arranca o teto. Motorista experiente carrega até **4,2 m**. O CPA máximo é a placa. A sua meta é a carga com folga.

```animacao
placa-do-viaduto-trafego
```

## As duas contas

> Ticket médio = receita ÷ pedidos
>
> CPA máximo = ticket médio × margem

Na Grão Cedo, foram R$ 20.000 em 100 pedidos, com [margem](/conceitos/margem-roas-e-roi) de 60%:

| | Conta | Resultado |
| --- | --- | --- |
| Ticket médio | 20.000 ÷ 100 | **R$ 200** |
| CPA máximo | 200 × 0,60 | **R$ 120** |
| CPA do mês | 10.000 ÷ 100 | **R$ 100** |

A venda custou R$ 100 e podia custar até R$ 120. O caminhão passa, com R$ 20 de folga.

## Por que a meta fica abaixo

Pagar exatamente R$ 120 deixa **zero**. E a vida real cobra:

- aluguel, salários e ferramentas;
- pedidos cancelados e devolvidos;
- erro na medição, para mais ou para menos;
- o lucro, que é o motivo de tudo.

Escolha a folga antes de anunciar. Se a loja quer guardar R$ 40 por pedido para custo fixo e lucro, a meta é 120 − 40 = **R$ 80**. Com CPA de R$ 100, ela está entre a meta e o máximo: não perde na venda, mas precisa melhorar. O que fazer em cada faixa está em [continuar, ajustar ou cortar](/conceitos/continuar-ajustar-ou-cortar).

## Aumentar o ticket

Se cada pedido vale mais, sobra mais para o anúncio. Formas comuns: kit, segunda unidade com desconto, frete grátis a partir de um valor.

Mas olhe a **margem em reais**. A loja testou três ofertas:

```js ofertas.mjs
const ofertas = [
  { nome: 'Dois pacotes', preco: 200, custos: 80 },
  { nome: 'Kit com caneca', preco: 260, custos: 150 },
  { nome: 'Três pacotes', preco: 270, custos: 115 },
]

for (const { nome, preco, custos } of ofertas) {
  const cpaMaximo = preco - custos
  const margem = Math.round((cpaMaximo / preco) * 100)
  console.log(`${nome.padEnd(15)} ticket ${preco}  margem ${margem}%  CPA máximo ${cpaMaximo}`)
}
```

```bash
node ofertas.mjs
```

```text
Dois pacotes    ticket 200  margem 60%  CPA máximo 120
Kit com caneca  ticket 260  margem 42%  CPA máximo 110
Três pacotes    ticket 270  margem 57%  CPA máximo 155
```

O kit com caneca **aumenta o ticket e diminui o limite**. A caneca custa quase o que rende. Os três pacotes têm ticket parecido e deixam muito mais espaço para anunciar.

## Quando usar

> [!sim] Por produto ou categoria
>
> Um limite único para café e cafeteira erra nos dois: folgado demais em um, apertado demais no outro.

> [!sim] Antes de escolher o lance
>
> O [CPA desejado](/conceitos/estrategias-de-lance) que você informa à plataforma sai desta conta.

> [!nao] Quando o cliente volta muito
>
> Se a maioria compra de novo todo mês, a primeira compra pode até dar prejuízo, de propósito. A conta passa a ser a de [LTV e payback](/conceitos/ltv-e-payback).

## O erro mais comum

Usar a receita como limite: “o pedido é de R$ 200, então posso pagar R$ 150”. Desses R$ 200, só R$ 120 são seus. Cada venda a R$ 150 tira R$ 30 do bolso, e vender mais **aumenta o prejuízo**.

> [!atencao] Média esconde extremos
>
> Um cliente de R$ 2.000 e nove de R$ 50 dão ticket médio de R$ 245, e nenhum pedido parecido com isso. Olhe também a **mediana**, o valor do meio da fila: aqui, R$ 50.
