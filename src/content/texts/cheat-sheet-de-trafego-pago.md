> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Cada linha leva ao artigo completo. A medição está na [segunda cola](/conceitos/cheat-sheet-de-tracking).

## Fórmulas

Exemplo único: 10.000 de mídia, 500.000 impressões, 10.000 cliques, 500 cadastros, 100 pedidos, 20.000 de receita, margem de 60%, mais 5.000 de equipe.

```js formulas.mjs
const [midia, impressoes, cliques, leads, pedidos, receita, margem, equipe] =
  [10_000, 500_000, 10_000, 500, 100, 20_000, 0.6, 5_000]
const dividir = (a, b) => (b === 0 ? 'sem dado' : a / b)

console.table({
  CPM: { conta: 'mídia ÷ impressões × 1000', valor: dividir(midia, impressoes) * 1000 },
  'CTR %': { conta: 'cliques ÷ impressões', valor: dividir(cliques, impressoes) * 100 },
  CPC: { conta: 'mídia ÷ cliques', valor: dividir(midia, cliques) },
  CPL: { conta: 'mídia ÷ cadastros', valor: dividir(midia, leads) },
  'CVR %': { conta: 'pedidos ÷ cliques', valor: dividir(pedidos, cliques) * 100 },
  CPA: { conta: 'mídia ÷ pedidos', valor: dividir(midia, pedidos) },
  CAC: { conta: '(mídia + equipe) ÷ clientes novos', valor: dividir(midia + equipe, pedidos) },
  Ticket: { conta: 'receita ÷ pedidos', valor: dividir(receita, pedidos) },
  'CPA máximo': { conta: 'ticket × margem', valor: dividir(receita, pedidos) * margem },
  ROAS: { conta: 'receita ÷ mídia', valor: dividir(receita, midia) },
  'ROAS equilíbrio': { conta: '1 ÷ margem', valor: Number(dividir(1, margem).toFixed(2)) },
  'ROI %': { conta: '(margem em R$ − mídia) ÷ mídia', valor: dividir(receita * margem - midia, midia) * 100 },
})
```

```bash
node formulas.mjs
```

```text
┌─────────────────┬─────────────────────────────────────┬───────┐
│ (index)         │ conta                               │ valor │
├─────────────────┼─────────────────────────────────────┼───────┤
│ CPM             │ 'mídia ÷ impressões × 1000'         │ 20    │
│ CTR %           │ 'cliques ÷ impressões'              │ 2     │
│ CPC             │ 'mídia ÷ cliques'                   │ 1     │
│ CPL             │ 'mídia ÷ cadastros'                 │ 20    │
│ CVR %           │ 'pedidos ÷ cliques'                 │ 1     │
│ CPA             │ 'mídia ÷ pedidos'                   │ 100   │
│ CAC             │ '(mídia + equipe) ÷ clientes novos' │ 150   │
│ Ticket          │ 'receita ÷ pedidos'                 │ 200   │
│ CPA máximo      │ 'ticket × margem'                   │ 120   │
│ ROAS            │ 'receita ÷ mídia'                   │ 2     │
│ ROAS equilíbrio │ '1 ÷ margem'                        │ 1.67  │
│ ROI %           │ '(margem em R$ − mídia) ÷ mídia'    │ 20    │
└─────────────────┴─────────────────────────────────────┴───────┘
```

Aqui, todos os 100 pedidos são de clientes novos. A explicação de cada sigla: [CPM, CTR e CPC](/conceitos/cpm-ctr-e-cpc), [CVR, CPL e CPA](/conceitos/cvr-cpl-e-cpa), [CAC](/conceitos/cpa-e-cac), [ROAS e ROI](/conceitos/margem-roas-e-roi), [LTV](/conceitos/ltv-e-payback).

## O que está errado?

| Sintoma | Olhe primeiro |
| --- | --- |
| Não gasta a verba | [Meta de lance](/conceitos/estrategias-de-lance), público pequeno, reprovação |
| CPM subiu | Concorrência, época, público estreito |
| CTR baixo | [Criativo](/conceitos/criativos-de-anuncio) ou público errado |
| Clique bom, pedido ruim | [Página](/conceitos/pagina-de-destino), preço, promessa |
| Muito lead, pouca venda | Qualidade do lead, tempo de resposta |
| Frequência alta, CTR caindo | Criativo cansado |
| Pedidos no banco, zero no painel | [Medição](/conceitos/rastreamento-de-conversoes) |
| CPA bom, sem lucro | Margem, devolução, [incrementalidade](/conceitos/incrementalidade) |

## Decidir

| Situação | Ação |
| --- | --- |
| CPA abaixo da meta, com volume | [Escalar por etapas](/conceitos/escalar-campanha) |
| Entre a meta e o máximo | Ajustar uma coisa |
| Acima do máximo, com volume | Cortar |
| Poucos dados | Esperar, com verba pequena |

## Que plataforma?

| Quero | Comece por |
| --- | --- |
| Quem já procura | [Busca](/conceitos/search-ads) |
| Mostrar algo que ninguém procura | [Redes sociais](/conceitos/social-ads) |
| Vender para empresas | [B2B](/conceitos/anuncios-b2b) |
| Explicar com um conteúdo | [Native](/conceitos/native-ads) |
| Alcance em muitos sites | [Programática](/conceitos/midia-programatica) |
| Mostrar em movimento | [Vídeo](/conceitos/anuncios-em-video) |

## Antes de publicar

- [ ] Produto permitido, com licença, na data de hoje.
- [ ] Preço, frete e promessa iguais no anúncio e na página.
- [ ] Página testada no celular, com contato e privacidade.
- [ ] Pedido de teste chegou uma vez, com valor certo.
- [ ] UTMs no padrão e clientes atuais excluídos.
- [ ] Verba diária, limite da conta e alerta.
- [ ] Meta, prazo e critério de corte escritos.

## Se bloquearem

Pare, leia a política, conserte, junte provas e [recorra](/conceitos/recorrer-de-bloqueio). **Não abra outra conta.**

> [!atencao] Se só couber uma linha na parede
>
> “Quanto sobrou, depois da mídia e da equipe, de clientes que não viriam sozinhos?”
