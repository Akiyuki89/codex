> [!definicao]
>
> A **estratégia de lance** é a **ordem** que você dá ao sistema: o que buscar e quanto pode pagar. O leilão continua o [mesmo](/conceitos/campanhas-e-leilao). Muda quem decide cada lance.

> [!analogia] O filho no mercado
>
> “Toma cinquenta reais, **traz o máximo de tomate**.” Ele volta com a sacola cheia, inclusive uns caros. “Traz tomate, mas **em média até 8 reais o quilo**.” Volta com menos sacola e com troco. “**Nenhum** acima de 3 reais.” Volta sem tomate, depois de duas horas, e bravo. As três vezes ele fez **exatamente** o que você pediu.

```animacao
filho-no-mercado-trafego
```

## As ordens possíveis

| Ordem | Google Ads | Meta |
| --- | --- | --- |
| Traga o máximo com esta verba | **Maximizar conversões** | **Maior volume** |
| Mantenha este custo médio | **CPA desejado** | **Meta de custo por resultado** |
| Traga o maior valor | **Maximizar valor da conversão** | **Maior valor** |
| Mantenha este retorno médio | **ROAS desejado** | **Meta de ROAS** |
| Nunca ofereça mais que isto | CPC manual ou limite de CPC | **Limite de lance** |
| Traga visitas | **Maximizar cliques** | Objetivo de tráfego |

Conferido em 27/12/2026. As quatro primeiras do Google formam o *Smart Bidding*. Desde junho de 2026, CPA desejado e ROAS desejado voltaram a aparecer com esses nomes no painel, sem mudança no funcionamento.

“Médio” é a palavra importante. Com CPA desejado de R$ 80, um pedido pode custar 150 e outro 20.

## A mesma verba, quatro ordens

```js ordens.mjs
const grupos = [
  { gente: 'busca a marca', pedidos: 20, custo: 20 },
  { gente: 'busca coador', pedidos: 40, custo: 80 },
  { gente: 'comparando', pedidos: 30, custo: 120 },
  { gente: 'curiosos', pedidos: 20, custo: 200 },
]

function comprar(verba, meta = Infinity) {
  let gasto = 0
  let pedidos = 0
  for (const g of grupos) {
    for (let i = 0; i < g.pedidos; i++) {
      const cabe = gasto + g.custo <= verba
      const naMeta = (gasto + g.custo) / (pedidos + 1) <= meta
      if (cabe && naMeta) { gasto += g.custo; pedidos++ }
    }
  }
  return `${pedidos} pedidos, gasto R$ ${gasto}, CPA ${pedidos ? Math.round(gasto / pedidos) : '-'}`
}

console.log('máximo com a verba:', comprar(10_000))
console.log('CPA desejado 80:   ', comprar(10_000, 80))
console.log('CPA desejado 40:   ', comprar(10_000, 40))
console.log('CPA desejado 15:   ', comprar(10_000, 15))
```

```bash
node ordens.mjs
```

```text
máximo com a verba: 104 pedidos, gasto R$ 10000, CPA 96
CPA desejado 80:    90 pedidos, gasto R$ 7200, CPA 80
CPA desejado 40:    30 pedidos, gasto R$ 1200, CPA 40
CPA desejado 15:    0 pedidos, gasto R$ 0, CPA -
```

*Números de exemplo, com um leilão simplificado.* A meta de 40 parece ótima e deixou pedidos lucrativos na mesa. A de 15 **parou a campanha**. Quando alguém diz “o Google não gasta a minha verba”, comece olhando a meta.

## Por onde começar

```ramos
O que você já tem?
Nenhuma conversão ainda: maximize conversões, com verba diária pequena.
Conversões chegando e um CPA conhecido: CPA desejado, perto da média atual.
Pedidos com valores bem diferentes: valor da conversão, depois ROAS desejado.
Vendas raras e caras: otimize por uma etapa anterior confiável.
```

Para a primeira meta, use a **média dos últimos 30 dias**, sem contar os dias em que ainda faltam conversões atrasadas. Depois aproxime do [CPA que o negócio aguenta](/conceitos/ticket-medio-e-cpa-maximo), por etapas.

## Dê tempo

O Google fala em **ciclo de conversão**: o tempo comum entre o clique e o pedido. Avalie depois de **dois ciclos ou duas semanas**, o que for maior, e evite trocar a meta mais de uma vez no mesmo ciclo.

Os últimos dias sempre parecem ruins, porque parte dos pedidos ainda não aconteceu.

## O sistema obedece ao evento

Se a conversão principal é “abriu o formulário”, a estratégia traz gente que **abre** formulários. Com valor igual para todo pedido, a estratégia de valor não tem o que distinguir. O conserto está no [evento](/conceitos/conversoes-primarias-e-secundarias), e não no lance.

## Quando evitar o automático

> [!sim] Automático na maioria dos casos
>
> O sistema usa sinais do momento que você não vê.

> [!nao] Medição quebrada
>
> Lance automático com evento duplicado gasta o dobro, com toda a confiança.

> [!nao] Três conversões por mês
>
> Pouco sinal. Use uma etapa anterior ou controle mais manual.

## O erro mais comum

Mudar a ordem **toda manhã**. Segunda, CPA 80. Terça, 60. Quarta, máximo volume. O filho está há três dias no corredor do tomate, recebendo mensagem.

> [!atencao] Limite também é segurança
>
> Além da meta, mantenha a verba diária e um alerta de gasto. A meta controla a **média**. Só a verba controla o **total**.
