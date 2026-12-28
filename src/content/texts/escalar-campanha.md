> [!definicao]
>
> **Escalar** é colocar **mais verba** numa campanha que funciona, sem perder o que a fazia funcionar. O sinal de que deu certo é o **lucro em reais** subir.

> [!analogia] O balão da festa
>
> As primeiras sopradas enchem rápido. Depois cada uma exige mais fôlego e rende menos. Tem a hora de **amarrar**, com o balão redondo e bonito. O tio empolgado sempre acha que cabe mais uma. Todo mundo na sala já pôs a mão no ouvido.

```animacao
balao-da-festa-trafego
```

## Por que fica mais caro

A campanha começa pelas pessoas mais fáceis: quem já queria comprar. Com mais dinheiro, ela vai atrás de quem está **menos** decidido, entra em leilões mais caros e mostra mais vezes para as mesmas pessoas. Chama-se **retorno decrescente**.

## A média esconde o problema

O **CPA marginal** é o custo de cada pedido **a mais**: o aumento do gasto dividido pelo aumento dos pedidos.

```js marginal.mjs
const margemPorPedido = 120
const etapas = [
  { gasto: 10_000, pedidos: 100 },
  { gasto: 12_000, pedidos: 119 },
  { gasto: 15_000, pedidos: 141 },
  { gasto: 20_000, pedidos: 168 },
]
console.log('gasto   pedidos  CPA médio  CPA marginal  sobra')
etapas.forEach((e, i) => {
  const antes = etapas[i - 1]
  const marginal = antes ? Math.round((e.gasto - antes.gasto) / (e.pedidos - antes.pedidos)) : '-'
  const sobra = e.pedidos * margemPorPedido - e.gasto
  console.log(
    String(e.gasto).padEnd(7), String(e.pedidos).padEnd(8),
    String(Math.round(e.gasto / e.pedidos)).padEnd(10), String(marginal).padEnd(13), sobra,
  )
})
```

```bash
node marginal.mjs
```

```text
gasto   pedidos  CPA médio  CPA marginal  sobra
10000   100      100        -             2000
12000   119      101        105           2280
15000   141      106        136           1920
20000   168      119        185           160
```

*Números de exemplo, com margem de R$ 120 por pedido.* Em R$ 15.000, o CPA médio ainda está “abaixo do máximo”, e o painel fica verde. Mas os últimos 22 pedidos custaram **R$ 136 cada**, para render 120. O melhor ponto era **12.000**.

A regra: enquanto o CPA marginal for menor do que a margem, vale subir. Quando passa, pare.

Se os clientes voltam a comprar, use o [LTV](/conceitos/ltv-e-payback) no lugar da margem da primeira venda, com o caixa em vista.

## Dois jeitos de crescer

| | Para cima (vertical) | Para o lado (horizontal) |
| --- | --- | --- |
| O que é | Mais verba na mesma campanha | Nova ideia, público, canal, região |
| Bom porque | É rápido e aproveita o aprendizado | Alcança quem o primeiro não alcança |
| Cuidado | Encarece antes | Cada novidade precisa aprender |

Na prática, você sobe até a média começar a piorar e abre um caminho ao lado.

## De quanto em quanto?

Você vai ouvir “nunca mais de 20% por dia”. É um **costume** do mercado, e não um limite publicado pelas plataformas. A ideia por trás é boa: salto grande muda o tipo de gente alcançada e pode reiniciar o aprendizado.

**Uma etapa de escala**

```fluxo
Confirme que o resultado é estável e o evento está certo.
Aumente um pouco e anote a data.
Espere o tempo normal entre clique e pedido, no mínimo uma semana.
Calcule o CPA marginal da etapa.
Continue, pare ou volte.
```

## O resto da empresa

- [ ] Estoque para o dobro de pedidos.
- [ ] Atendimento que responda no mesmo prazo.
- [ ] Caixa: a mídia é paga agora, e o cartão do cliente cai depois.
- [ ] Página que aguente o pico.
- [ ] Criativos novos na fila, porque os atuais cansam mais rápido.

Vender mais do que se consegue entregar vira atraso, reclamação e, às vezes, conta bloqueada.

## Quando não escalar

> [!sim] Lucro estável por algumas semanas, com volume
>
> O aumento tem base.

> [!nao] Três dias ótimos
>
> Pode ser sorte, feriado ou influenciador.

> [!nao] CPA ruim, “porque com mais verba o sistema aprende”
>
> Verba acelera o que já existe. Inclusive o prejuízo.

## O erro mais comum

Escalar pelo número **do painel da plataforma**. Se ela conta pedidos que viriam de qualquer jeito, você paga cada vez mais por eles. Antes de um aumento grande, faça um teste de [incrementalidade](/conceitos/incrementalidade).

> [!atencao] Descer também é etapa
>
> Escreva antes de subir: “se o CPA marginal passar de 120 por duas semanas, volto para 12.000”. Decidir o recuo com a cabeça fria é mais fácil do que admitir o erro no meio do prejuízo.
