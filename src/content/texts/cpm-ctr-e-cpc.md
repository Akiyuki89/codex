> [!definicao]
>
> O **CPM** (*cost per mille*) é quanto custa aparecer **mil vezes**. O **CTR** (*click-through rate*) é a **parte das impressões que vira clique**. O **CPC** (*cost per click*) é quanto custa **cada clique**.

> [!analogia] A vitrine da galeria
>
> Uma loja aluga uma vitrine no corredor da galeria. O **aluguel** depende do movimento do corredor: é o CPM. De cada cem pessoas que passam, algumas **param e entram**: é o CTR. Divida o aluguel por quem entrou e você tem o preço de cada **entrada**: é o CPC. Nada disso diz se alguém comprou.

```animacao
vitrine-da-galeria-trafego
```

## As três contas

| Métrica | Conta | Na Grão Cedo |
| --- | --- | --- |
| CPM | verba ÷ impressões × 1.000 | 10.000 ÷ 500.000 × 1.000 = **R$ 20** |
| CTR | cliques ÷ impressões | 10.000 ÷ 500.000 = **2%** |
| CPC | verba ÷ cliques | 10.000 ÷ 10.000 = **R$ 1** |

Por que mil impressões? Porque uma só custa centavos de centavo. Falar em “R$ 20 por mil” é mais prático do que “R$ 0,02 por uma”.

```js atencao.mjs
const verba = 10_000
const impressoes = 500_000
const cliques = 10_000

const cpm = (verba / impressoes) * 1000
const ctr = cliques / impressoes
const cpc = verba / cliques

console.log(`CPM R$ ${cpm.toFixed(2)}`)
console.log(`CTR ${(ctr * 100).toFixed(1)}%`)
console.log(`CPC R$ ${cpc.toFixed(2)}`)
```

```bash
node atencao.mjs
```

```text
CPM R$ 20.00
CTR 2.0%
CPC R$ 1.00
```

## O que mexe com cada uma

- **CPM**: a concorrência pelo mesmo público, a época do ano, o lugar onde o anúncio aparece e a qualidade dele. Perto da Black Friday, todo mundo quer a mesma vitrine.
- **CTR**: a mensagem, a imagem, a oferta e se o público tem a ver com ela.
- **CPC**: é consequência das outras duas. Vitrine cara com pouca gente entrando dá entrada cara.

## Lendo os três juntos

| Você vê | Provável motivo | Primeiro passo |
| --- | --- | --- |
| CPM alto, CTR bom | Público disputado | Testar outros públicos ou lugares |
| CPM normal, CTR baixo | A mensagem não interessa | Trocar o [criativo](/conceitos/criativos-de-anuncio) |
| CTR alto, poucas vendas | A promessa atrai curiosos | Alinhar anúncio e página |

## Quando usar

> [!sim] Para comparar peças
>
> Dois anúncios, no mesmo público e no mesmo período: o CTR mostra qual chama mais atenção.

> [!nao] Para declarar vitória
>
> Curiosidade também clica. “Você não vai acreditar” enche a loja de gente que não quer café.

> [!nao] Para comparar busca com rede social
>
> Quem pesquisou “comprar café em grãos” clica muito mais do que quem estava vendo fotos de gatos. São corredores diferentes.

## O erro mais comum

Caçar o **clique mais barato**. Um clique de R$ 0,20 que nunca compra é caro. Um de R$ 20 que traz uma venda de R$ 2.000 é barato. O julgamento vem no próximo andar, com o [custo por conversão](/conceitos/cvr-cpl-e-cpa).

> [!atencao] Há mais de um CTR no mesmo relatório
>
> Nas redes sociais, “cliques” pode incluir curtidas, abrir a foto ou expandir o texto. Para saber quem foi ao site, procure a coluna de **cliques no link**, e compare com as visitas que a página registrou.
