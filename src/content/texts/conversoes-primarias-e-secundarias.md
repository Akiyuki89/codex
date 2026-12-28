> [!definicao]
>
> A **conversão primária** é o evento que a plataforma **usa para aprender** e dar lances. A **secundária** é um passo que você **só observa**.

> [!analogia] As placas da estrada
>
> Na viagem, há placas de quilômetro e há a **cidade de chegada**. As placas confirmam que você está andando. Mas se alguém disser ao motorista “passe pelo máximo de placas”, ele vai rodar o dia inteiro na mesma estrada. O sistema de lances é esse motorista: **obedece ao pé da letra**.

```animacao
placas-da-estrada-trafego
```

## Quem faz o quê

| | Primária | Secundária |
| --- | --- | --- |
| Exemplo na loja | Compra paga | Pôs no carrinho |
| Exemplo em serviços | Reunião realizada | Baixou o material |
| Orienta o lance? | Sim | Não |
| Para que serve | Ensinar a plataforma | Achar onde o caminho trava |

No Google Ads, os nomes são esses mesmos. As primárias entram na coluna **Conversões**. As secundárias ficam em **Todas as conversões**. Em outras plataformas, o equivalente é o **evento de otimização** escolhido no conjunto de anúncios.

## O sistema entrega o que você pede

A Grão Cedo testou os dois pedidos, com R$ 1.000 cada:

| Evento escolhido | Cadastros | Compras | Custo por compra |
| --- | --- | --- | --- |
| Cadastro no clube | 80 | 4 | R$ 250 |
| Compra paga | 25 | 10 | R$ 100 |

*Números de exemplo.* Na primeira linha, a plataforma acertou em cheio: achou gente que adora se cadastrar. **O pedido é que estava errado.**

## Como escolher

Dois lados puxam em sentidos opostos:

- **Perto do dinheiro**: a compra ensina mais do que o cadastro.
- **Volume**: o sistema precisa de exemplos. Cinco vendas por mês ensinam pouco.

Se a venda é rara, suba **um degrau** e escolha o passo anterior que mais prevê a compra. Seus dados respondem qual é:

```js degrau.mjs
const passos = {
  'viu preço': { pessoas: 4_000, compraram: 60 },
  'iniciou teste': { pessoas: 300, compraram: 45 },
  'pediu proposta': { pessoas: 90, compraram: 36 },
  'comprou': { pessoas: 60, compraram: 60 },
}
for (const [passo, { pessoas, compraram }] of Object.entries(passos)) {
  console.log(passo.padEnd(15), String(pessoas).padStart(5), `${Math.round((compraram / pessoas) * 100)}% compram`)
}
```

```bash
node degrau.mjs
```

```text
viu preço        4000 2% compram
iniciou teste     300 15% compram
pediu proposta     90 40% compram
comprou            60 100% compram
```

“Viu preço” tem volume e quase não prevê nada. “Pediu proposta” acontece mais do que a compra e quase metade vira cliente. É um bom degrau.

## Dê valor aos passos

Se 40% das propostas viram vendas de R$ 1.000 de margem, cada proposta vale, em média, R$ 400. Enviar esse valor deixa a plataforma distinguir um pedido de catálogo de um pedido de proposta. Refaça a conta de tempos em tempos.

## Quando mudar a primária

> [!sim] Quando houver volume no degrau de baixo
>
> Passou a vender bastante? Troque o cadastro pela compra.

> [!nao] No meio de um teste
>
> Trocar o objetivo reinicia o aprendizado, e os dois períodos deixam de ser comparáveis.

## O erro mais comum

Marcar **tudo** como primário: visita, clique no botão, carrinho e compra. Uma pessoa vira quatro conversões, o custo parece um quarto do real, e o lance persegue o passo mais barato.

> [!atencao] Volte com a notícia ruim
>
> Muito contato que chega nunca responde. Devolva à plataforma quem **virou cliente**, e não só quem preencheu o formulário. É o que fazem os envios de [conversões offline](/conceitos/conversoes-no-google-ads).
