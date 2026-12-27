> [!definicao]
>
> Este artigo junta tudo: pega **seis números** que qualquer loja tem e chega à resposta que importa, **sobrou dinheiro ou não?**

> [!analogia] A corrida de revezamento
>
> Quatro corredores passam o bastão. O tempo do primeiro foi ótimo, o do segundo também, e a equipe **perdeu**, porque o bastão caiu na última troca. Quem aplaude cada corredor sozinho não entende o placar. A conta de uma campanha é o cronômetro da **equipe inteira**.

```animacao
revezamento-da-equipe-trafego
```

## Os seis números

O mês da Grão Cedo, a loja fictícia deste módulo:

| Entrada | Valor |
| --- | --- |
| Verba em anúncios | R$ 10.000 |
| Impressões | 500.000 |
| Cliques | 10.000 |
| Leads | 500 |
| Clientes, com um pedido cada | 100 |
| Receita | R$ 20.000 |

E mais dois que **a plataforma não conhece**: margem de contribuição de **60%** e R$ 5.000 de equipe e ferramentas.

## A conta em código

```js campanha.mjs
const mes = {
  verba: 10_000, impressoes: 500_000, cliques: 10_000,
  leads: 500, clientes: 100, receita: 20_000,
  margem: 0.6, equipe: 5_000,
}

function analisar(m) {
  const margemEmReais = m.receita * m.margem
  const aposMidia = margemEmReais - m.verba
  return {
    'CPM': (m.verba / m.impressoes) * 1000,
    'CTR %': (m.cliques / m.impressoes) * 100,
    'CPC': m.verba / m.cliques,
    'CPL': m.verba / m.leads,
    'CPA': m.verba / m.clientes,
    'CAC': (m.verba + m.equipe) / m.clientes,
    'Ticket médio': m.receita / m.clientes,
    'CPA máximo': (m.receita / m.clientes) * m.margem,
    'ROAS': m.receita / m.verba,
    'Margem': margemEmReais,
    'Sobra após mídia': aposMidia,
    'ROI da mídia %': (aposMidia / m.verba) * 100,
    'Sobra após equipe': aposMidia - m.equipe,
  }
}

for (const [nome, valor] of Object.entries(analisar(mes))) {
  console.log(nome.padEnd(18), valor.toFixed(2))
}
```

```bash
node campanha.mjs
```

```text
CPM                20.00
CTR %              2.00
CPC                1.00
CPL                20.00
CPA                100.00
CAC                150.00
Ticket médio       200.00
CPA máximo         120.00
ROAS               2.00
Margem             12000.00
Sobra após mídia   2000.00
ROI da mídia %     20.00
Sobra após equipe  -3000.00
```

## Lendo o resultado

**O anúncio trabalha.** A venda custa R$ 100 e o limite é R$ 120. Depois da mídia, sobram R$ 2.000.

**O negócio ainda não.** Com a equipe e as ferramentas, o mês fecha em R$ 3.000 **negativos**. O CAC de R$ 150 é maior do que os R$ 120 que a primeira compra deixa.

**Isso é ruim?** Depende de a pessoa voltar. Se ela compra de novo no mês seguinte, o cliente [se paga no segundo mês](/conceitos/ltv-e-payback). Se nunca volta, a loja compra prejuízo.

Três frases, três andares do [mapa das métricas](/conceitos/metricas-de-anuncios). Quem parasse no ROAS 2 não veria nenhuma delas.

## E se um número mudasse?

| Mudança | Sobra após mídia |
| --- | --- |
| Como está | R$ 2.000 |
| Margem de 40% em vez de 60% | − R$ 2.000 |
| 150 clientes em vez de 100, com o mesmo ticket | R$ 8.000 |
| Verba de R$ 13.000 com as mesmas vendas | − R$ 1.000 |

A segunda linha é a mais traiçoeira. O **painel da plataforma não muda um dígito**, e o lucro vira prejuízo.

## Faça com os seus números

- [ ] Anotei os seis números do mesmo período.
- [ ] A receita e os clientes vieram do meu sistema, e não do painel do anúncio.
- [ ] Tirei pedidos cancelados e devolvidos.
- [ ] Calculei a margem com imposto, taxa e frete.
- [ ] Somei equipe e ferramentas no CAC.

> [!nao] Misturar períodos
>
> Verba de janeiro com vendas de janeiro e fevereiro melhora qualquer conta. Use as mesmas datas e saiba que as vendas dos últimos dias ainda vão chegar.

> [!atencao] Guarde a função
>
> Os artigos seguintes usam este raciocínio para [achar o problema](/conceitos/diagnostico-de-campanha) e para [decidir o que fazer](/conceitos/continuar-ajustar-ou-cortar). Quando a conta sai de um código testado, ninguém discute se a fórmula da planilha está certa.
