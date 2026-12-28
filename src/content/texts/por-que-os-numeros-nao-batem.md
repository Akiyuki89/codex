> [!definicao]
>
> Google, Meta, GA4 e o seu banco **contam coisas parecidas com regras diferentes**. Por isso, os totais não batem, mesmo quando **ninguém está errado**.

> [!analogia] A festa contada por três parentes
>
> “Foi todo mundo!”, diz a tia, que contou quem ela convidou. “Umas quarenta pessoas”, diz o primo, que saiu às dez. O avô, que lavou os pratos, sabe: **32**. Ninguém mentiu. Cada um contou do **seu lugar**. Só que, se você somar os três, a festa teve mais de cem.

```animacao
festa-contada-por-tres-trafego
```

## O mesmo dia, quatro números

| Fonte | Vendas | O que ela conta |
| --- | --- | --- |
| Meta | 60 | Quem clicou nos últimos 7 dias **ou viu** no último dia |
| Google Ads | 55 | Quem clicou nos últimos 30 dias |
| GA4 | 70 | Quem aceitou a medição, com o crédito de um só canal |
| **Banco da loja** | **100** | Pedidos pagos |

*Números de exemplo.* Somando Meta e Google dá 115 vendas, e a loja teve 100. Quem viu um anúncio de cada **aparece nos dois**.

## As causas de sempre

| Causa | Efeito |
| --- | --- |
| Janela diferente | 30 dias pegam mais vendas do que 7 |
| Data diferente | A plataforma põe a venda no dia do **clique**. O banco, no dia do **pagamento** |
| Visualização | Um conta quem só viu, outro não |
| Permissão recusada | O banco sabe da venda, e a ferramenta não |
| Conversão **modelada** | A plataforma **estima** o que não viu |
| Fuso horário | A venda das 22h cai em outro dia |
| Cancelamento | O banco tirou, e o painel não |
| Repetição | [O mesmo evento contado duas vezes](/conceitos/deduplicacao-de-conversoes) |

As três últimas são defeito e têm conserto. As outras são regra do jogo.

## Datas: um exemplo

```js datas.mjs
const vendas = [
  { clique: '2026-12-01', pagamento: '2026-12-01' },
  { clique: '2026-12-01', pagamento: '2026-12-03' },
  { clique: '2026-12-02', pagamento: '2026-12-03' },
]

const contar = (campo) => Object.groupBy(vendas, (v) => v[campo])
for (const dia of ['2026-12-01', '2026-12-02', '2026-12-03']) {
  const plataforma = contar('clique')[dia]?.length ?? 0
  const banco = contar('pagamento')[dia]?.length ?? 0
  console.log(dia, `plataforma ${plataforma}`, `banco ${banco}`)
}
```

```bash
node datas.mjs
```

```text
2026-12-01 plataforma 2 banco 1
2026-12-02 plataforma 1 banco 0
2026-12-03 plataforma 0 banco 2
```

São as mesmas três vendas. Dia a dia, nada bate. No período inteiro, bate tudo. **Compare semanas fechadas**, e não ontem.

## Quem responde o quê

| Pergunta | Use |
| --- | --- |
| Quanto a loja vendeu? | Banco de dados |
| Qual anúncio da Meta vai melhor? | Painel da Meta |
| Onde as pessoas desistem no site? | GA4 |
| O canal trouxe venda **nova**? | [Teste de incrementalidade](/conceitos/incrementalidade) |

## Uma medida que atravessa tudo

Divida a **receita do banco** por **toda a verba** de anúncios. O nome comum é **MER** (*marketing efficiency ratio*). Se a loja vendeu R$ 50.000 e gastou R$ 10.000 em todos os canais, o MER é 5. Ele não diz qual canal trabalhou, mas ninguém consegue inflá-lo.

## Quando se preocupar

> [!sim] A distância mudou
>
> A Meta sempre mostrou uns 60% das vendas do banco. Esta semana mostra 95% ou 20%. Vá procurar.

> [!nao] A distância é a de sempre
>
> Não gaste uma semana tentando zerar uma diferença estável.

## O erro mais comum

Cada fornecedor apresenta o próprio painel, e a reunião soma tudo. A soma passa da receita da empresa, e todos comemoram. Leve para a reunião **uma** tabela, com os pedidos do banco no topo.

> [!atencao] Escreva a regra embaixo do gráfico
>
> “Compras pagas, por data de pagamento, horário de Brasília, sem canceladas.” Uma linha dessas acaba com metade das discussões sobre números.
