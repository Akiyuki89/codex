> [!definicao]
>
> A **rotina** diz **qual pergunta fazer em cada ritmo**: por dia, por semana e por mês. Ela evita o pânico diário e o susto no fim do mês.

> [!analogia] O aquário da sala
>
> Todo dia, um olhar rápido: a bomba está ligada? Os peixes comem? Uma vez por semana, limpa-se o vidro e troca-se parte da água. Uma vez por mês, revê-se o filtro. Quem troca **toda a água todo dia**, por zelo, mata os peixes. Quem nunca olha descobre pelo cheiro.

```animacao
aquario-da-sala-trafego
```

## Todo dia: tem algo quebrado?

- [ ] A verba está saindo no ritmo esperado?
- [ ] Os anúncios continuam ativos e aprovados?
- [ ] O site abre, e uma compra de teste funciona?
- [ ] Os pedidos do banco e os eventos enviados andam juntos?
- [ ] O pagamento está aprovando como sempre?
- [ ] Algum custo dobrou de ontem para hoje?

São dez minutos. Se está tudo de pé, **feche o painel**. O que dá para automatizar vira [alerta](/conceitos/alertas-e-runbooks).

## Toda semana: o que melhorar?

- Quais peças cansaram e quais merecem mais verba.
- Quais públicos e palavras trazem gente que compra.
- A qualidade dos contatos, ouvindo quem atende.
- A taxa de cada passagem do [funil](/conceitos/funil-de-conversao).
- **Uma** hipótese para testar na próxima semana.

## Todo mês: o negócio vai bem?

- CAC completo e sobra em reais.
- Quantos clientes de meses anteriores voltaram, por [coorte](/conceitos/analise-de-coorte).
- Em quanto tempo os clientes se pagam.
- A diferença entre a receita do painel e a do caixa.

## A planilha mínima

Uma linha por **dia e campanha**, com dez colunas de dados:

```csv campanhas.csv
data,canal,campanha,verba,impressoes,cliques,leads,clientes,receita,custos
2026-11-02,google,busca-cafe,200,4000,160,8,3,600,240
2026-11-02,meta,video-coador,150,9000,120,5,1,200,80
2026-11-03,google,busca-cafe,210,4200,170,9,2,400,160
2026-11-03,meta,video-coador,150,8800,110,6,0,0,0
```

O resto é **conta**, e nunca digitação:

```js resumo.mjs
import { readFileSync } from 'node:fs'

const [cabecalho, ...linhas] = readFileSync('campanhas.csv', 'utf8').trim().split('\n')
const colunas = cabecalho.split(',')
const total = {}

for (const linha of linhas) {
  const dia = Object.fromEntries(linha.split(',').map((v, i) => [colunas[i], v]))
  const soma = (total[dia.campanha] ??= { verba: 0, cliques: 0, clientes: 0, receita: 0, custos: 0 })
  for (const campo in soma) soma[campo] += Number(dia[campo])
}

const dividir = (a, b) => (b === 0 ? 'sem dados' : (a / b).toFixed(2))
for (const [campanha, t] of Object.entries(total)) {
  console.log(campanha)
  console.log('  CPC ', dividir(t.verba, t.cliques))
  console.log('  CPA ', dividir(t.verba, t.clientes))
  console.log('  ROAS', dividir(t.receita, t.verba))
  console.log('  sobra', t.receita - t.custos - t.verba)
}
```

```bash
node resumo.mjs
```

```text
busca-cafe
  CPC  1.24
  CPA  82.00
  ROAS 2.44
  sobra 190
video-coador
  CPC  1.30
  CPA  300.00
  ROAS 0.67
  sobra -180
```

Note a ordem: primeiro **somar**, depois **dividir**. Tirar a média dos CPAs de cada dia dá outro número, errado, porque um dia com uma venda pesaria igual a um com cem. E a função `dividir` trata o zero, para nenhum dia sem venda parecer gratuito.

## Quando mexer

> [!sim] Mudança em dia marcado
>
> Junte as ideias da semana, altere uma e anote a data na planilha.

> [!nao] Reagir a cada hora
>
> Às dez da manhã, a campanha “não vendeu nada”. Às onze da noite, foi o melhor dia do mês.

## O erro mais comum

Julgar **ontem** cedo demais. A pessoa clica hoje e compra daqui a três dias, e a venda volta para a data do clique em vários relatórios. Os últimos dias parecem piores do que são. Compare períodos já fechados.

> [!atencao] Quando a planilha não basta
>
> Com mais de três canais, ou mais de uma pessoa editando, ela começa a mentir. É a hora de puxar os dados sozinho para um [painel](/conceitos/painel-de-trafego-pago). As colunas continuam as mesmas.
