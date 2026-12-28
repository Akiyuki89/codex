> [!definicao]
>
> O **LTV** (*lifetime value*) é o **valor total** que um cliente deixa enquanto continua comprando. O **payback** é **em quanto tempo** ele devolve o que custou para ser conquistado.

> [!analogia] A lavadora comprada a prazo
>
> Uma lavadora custa R$ 1.500, e a lavanderia da rua cobrava R$ 150 por mês. Em dez meses, a máquina **se pagou**: isso é o payback. Dali em diante, cada mês é economia, e ela dura anos: isso é o LTV. Mas se o dinheiro do aluguel acaba no terceiro mês, de nada adianta a máquina durar dez anos.

```animacao
lavadora-se-paga-trafego
```

## LTV

Uma conta aproximada para começar:

> LTV = ticket médio × compras por mês × margem × meses como cliente

Imagine que, na Grão Cedo, o cliente típico passe a comprar R$ 100 por mês depois do primeiro pedido, com margem de 60%, por 8 meses:

- Meses seguintes: 100 × 1 × 0,60 × 8 = R$ 480
- Primeiro pedido, de R$ 200: 200 × 0,60 = R$ 120
- LTV = 480 + 120 = **R$ 600 de margem**

Repare na palavra **margem**. Sem ela, a conta daria R$ 1.000, e a loja gastaria um dinheiro que pertence ao fornecedor de café.

## Payback

> Payback = CAC ÷ margem mensal do cliente

O [CAC](/conceitos/cpa-e-cac) da loja é R$ 150. A compra inicial já deixa R$ 120 e, a cada mês, entram mais R$ 60:

```js payback.mjs
const cac = 150
const margemPorMes = [120, 60, 60, 60]

let acumulado = 0
for (const [indice, margem] of margemPorMes.entries()) {
  acumulado += margem
  const saldo = acumulado - cac
  console.log(`mês ${indice + 1}: saldo R$ ${saldo}`)
}
```

```bash
node payback.mjs
```

```text
mês 1: saldo R$ -30
mês 2: saldo R$ 30
mês 3: saldo R$ 90
mês 4: saldo R$ 150
```

O cliente fica “negativo” no primeiro mês e **se paga no segundo**. Dali em diante, deixa lucro.

## Por que os dois juntos

| | LTV | Payback |
| --- | --- | --- |
| Pergunta | Quanto volta no total? | Quando volta? |
| Protege | O negócio a longo prazo | O caixa deste mês |
| Risco de olhar sozinho | Quebrar esperando o futuro | Recusar um cliente ótimo e lento |

Conquistar cem clientes de uma vez, com payback de 12 meses, exige ter dinheiro para esperar um ano. Muito negócio com LTV excelente fechou no sexto mês.

## E a tal razão de 3 para 1?

A **razão LTV:CAC** divide um pelo outro. Na loja, 600 ÷ 150 = 4. Você vai ler que 3 é o “número certo”. Ele é uma regra de bolso de empresas de software por assinatura, e **não vale para todo mundo**. Uma loja com caixa curto precisa olhar o payback antes.

## Quando usar

> [!sim] Assinatura e recompra
>
> Café, ração, software, academia: o anúncio pode custar mais do que a primeira venda deixa.

> [!nao] Produto de compra única
>
> Um vestido de noiva não tem segundo mês. Use o [CPA máximo](/conceitos/ticket-medio-e-cpa-maximo).

> [!nao] Negócio novo
>
> Com dois meses de vida, ninguém sabe se o cliente fica oito. Trabalhe com o que já aconteceu.

## O erro mais comum

Tirar a média de **todos** os clientes, misturando quem chegou ontem com quem compra há anos. O jeito certo separa as pessoas pelo mês de chegada e acompanha cada grupo. Chama-se [análise de coorte](/conceitos/analise-de-coorte).

> [!atencao] LTV é previsão
>
> O CAC já saiu do caixa. O LTV ainda vai acontecer, se acontecer. Use um prazo curto, como 6 ou 12 meses, desconte devoluções e escreva no relatório: **estimativa**.
