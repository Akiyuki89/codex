> [!definicao]
>
> O **CAC** (*customer acquisition cost*) é **tudo** o que você gastou para conquistar clientes, dividido pelos **clientes novos**. O [CPA](/conceitos/cvr-cpl-e-cpa) divide apenas a verba dos anúncios pela ação que você contou.

> [!analogia] A viagem de carro
>
> “A viagem custou R$ 200”, diz quem só somou a **gasolina**. Faltou o pedágio, o estacionamento e o lanche da estrada. Na fatura do cartão, a viagem custou R$ 300. O CPA é a gasolina. O CAC é a **fatura**.

```animacao
fatura-da-viagem-trafego
```

## A conta da Grão Cedo

A verba do mês foi R$ 10.000. A loja também paga R$ 5.000 entre a pessoa que cuida dos anúncios e as ferramentas. Vieram 100 clientes novos.

| | Conta | Resultado |
| --- | --- | --- |
| CPA de compra | 10.000 ÷ 100 | **R$ 100** |
| CAC | (10.000 + 5.000) ÷ 100 | **R$ 150** |

O painel da plataforma mostra R$ 100, porque é o que ela enxerga. O negócio paga R$ 150.

## O que entra no CAC

- Verba dos anúncios.
- Salário de quem faz marketing e vendas.
- Agência ou freelancer.
- Ferramentas de anúncio, e-mail e análise.
- Produção de fotos e vídeos.
- Comissão por venda.
- Desconto dado apenas na primeira compra.

O que **não** entra: o custo do café, do frete e do imposto. Eles pertencem à venda, e aparecem na [margem](/conceitos/margem-roas-e-roi). Contar duas vezes é tão ruim quanto esquecer.

## Cliente novo, e não pedido

O mesmo mês pode ter 130 pedidos: 100 de gente nova e 30 de gente que voltou. O CAC divide por **100**. Usar 130 deixa o número bonito e mistura duas coisas: conquistar e manter.

Por isso o banco de dados precisa saber se aquele é o **primeiro pedido** da pessoa:

```js cac.mjs
const pedidos = [
  { cliente: 'ana', dia: 3 },
  { cliente: 'bia', dia: 5 },
  { cliente: 'ana', dia: 20 },
  { cliente: 'caio', dia: 22 },
]
const jaCompravam = new Set(['bia'])

const novos = new Set(
  pedidos.map((pedido) => pedido.cliente).filter((nome) => !jaCompravam.has(nome)),
)
const gastoTotal = 450

console.log(`${pedidos.length} pedidos, ${novos.size} clientes novos`)
console.log(`CAC R$ ${(gastoTotal / novos.size).toFixed(2)}`)
```

```bash
node cac.mjs
```

```text
4 pedidos, 2 clientes novos
CAC R$ 225.00
```

Foram quatro pedidos, mas a Bia já era cliente e a Ana comprou duas vezes.

## CAC geral e CAC por canal

O **CAC geral** (*blended*) divide o gasto total por todos os clientes novos, venham de onde vierem. É difícil de enganar, porque os dois números saem do caixa.

O **CAC por canal** tenta separar Google, Meta e indicação. Ajuda a distribuir a verba, mas depende de decidir [quem merece o crédito](/conceitos/modelos-de-atribuicao) por cada venda.

## Quando usar

> [!sim] CPA
>
> No dia a dia, para comparar anúncios e campanhas da mesma conta.

> [!sim] CAC
>
> Uma vez por mês, para saber se o negócio aguenta crescer desse jeito.

> [!nao] CPA de contato no lugar do CAC
>
> Um contato ainda não é um cliente. Chamar os R$ 20 do cadastro de “custo de aquisição” esconde os 80% que não compraram.

> [!atencao] O CAC sobe quando você cresce
>
> As primeiras pessoas são as mais interessadas. As próximas custam mais para convencer. Um CAC de R$ 150 com 100 clientes não promete R$ 150 com 1.000. Veja [escalar uma campanha](/conceitos/escalar-campanha).
