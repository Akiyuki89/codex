> [!definicao]
>
> O custo por venda não é um número solto. Ele é o resultado de **três peças ligadas**: quanto custa aparecer (CPM), quantos clicam (CTR) e quantos compram (CVR).

> [!analogia] As marchas da bicicleta
>
> O pedal gira a coroa, a corrente puxa a catraca, a catraca gira a roda. Se a bicicleta anda pouco, empurrar o pedal com mais força cansa. Melhor descobrir **qual engrenagem está errada**. Trocar uma só já muda a velocidade da roda inteira.

```animacao
marchas-da-bicicleta-trafego
```

## A corrente

**De peça em peça**

```fluxo
CPM dividido por mil vezes o CTR dá o CPC
CPC dividido pela CVR dá o CPA
Juntando tudo: CPA = CPM ÷ (1000 × CTR × CVR)
```

As definições de cada sigla estão em [CPM, CTR e CPC](/conceitos/cpm-ctr-e-cpc) e em [CVR, CPL e CPA](/conceitos/cvr-cpl-e-cpa). Aqui interessa a **ligação**.

Com os números da Grão Cedo, CPM de R$ 20, CTR de 2% e CVR de 1%:

- CPC = 20 ÷ (1000 × 0,02) = **R$ 1**
- CPA = 1 ÷ 0,01 = **R$ 100**

Repare que 2% entra como **0,02**. Usar 2 no lugar é o tropeço mais comum desta conta.

## Mexer em uma peça por vez

```js corrente.mjs
const cpa = ({ cpm, ctr, cvr }) => cpm / (1000 * ctr * cvr)
const hoje = { cpm: 20, ctr: 0.02, cvr: 0.01 }

const cenarios = {
  'hoje': hoje,
  'CPM 10% menor': { ...hoje, cpm: 18 },
  'CTR de 2% para 3%': { ...hoje, ctr: 0.03 },
  'CVR de 1% para 2%': { ...hoje, cvr: 0.02 },
  'CTR 3% e CVR 0,5%': { ...hoje, ctr: 0.03, cvr: 0.005 },
}

for (const [nome, numeros] of Object.entries(cenarios)) {
  console.log(nome.padEnd(20), `CPA R$ ${cpa(numeros).toFixed(2)}`)
}
```

```bash
node corrente.mjs
```

```text
hoje                 CPA R$ 100.00
CPM 10% menor        CPA R$ 90.00
CTR de 2% para 3%    CPA R$ 66.67
CVR de 1% para 2%    CPA R$ 50.00
CTR 3% e CVR 0,5%    CPA R$ 133.33
```

Leia a última linha com calma. O anúncio ficou mais chamativo, o CTR subiu, e a venda ficou **mais cara**. A nova mensagem trouxe curiosos.

## Qual peça mexer primeiro

| Peça fraca | Onde mora o problema |
| --- | --- |
| CPM alto | Público muito disputado ou anúncio de baixa qualidade |
| CTR baixo | Público, promessa ou peça |
| CVR baixa | Página, oferta, pagamento ou visita errada |
| CPA bom e lucro ruim | Fora desta corrente: [margem](/conceitos/margem-roas-e-roi) ou preço |

A CVR costuma render mais, por dois motivos: ela vale para **todos** os anúncios de uma vez e está nas suas mãos. O CPM depende dos concorrentes.

## Quando usar

> [!sim] Antes de prometer uma meta
>
> Se a meta é vender a R$ 50, a conta mostra o que precisaria mudar. De CVR 1% para 2% resolve. É possível? Aí começa a conversa séria.

> [!nao] Como previsão exata
>
> Quando você muda uma peça, as outras também se mexem. A fórmula mostra a direção.

## O erro mais comum

Mexer na peça que o painel mostra maior, em vez da peça que trava a roda. Pedir um CTR melhor quando metade das compras falha no pagamento é trocar o pedal de uma bicicleta sem corrente.

> [!atencao] A corrente continua
>
> O CPA que sai daqui entra na conta do negócio. Se ele cabe no [CPA máximo](/conceitos/ticket-medio-e-cpa-maximo), a campanha se paga. Se não cabe, a fórmula diz quanto falta.
