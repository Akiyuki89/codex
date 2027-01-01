> [!definicao]
>
> **Composição** é construir um objeto **juntando outros**. Em vez de "o pedido de entrega **é um** pedido especial", dizemos "o pedido **tem** um frete e **tem** um pagamento".

> [!analogia] Blocos de montar ou estátua
>
> Uma estátua sai do molde inteira. Para mudar o braço, quebra-se a estátua. Com **blocos de montar**, você troca o braço, guarda o antigo e usa em outro boneco. A herança é o molde; a composição são os blocos.

```animacao
blocos-ou-estatua-js
```

## Onde a herança emperra

Uma sorveteria com pedido no balcão e de entrega, pago em Pix ou cartão:

```arvore
Pedido
├── PedidoBalcao
│   ├── PedidoBalcaoPix
│   └── PedidoBalcaoCartao
└── PedidoEntrega
    ├── PedidoEntregaPix
    └── PedidoEntregaCartao
```

Quatro classes no fim. Se entrar "dinheiro" e "retirada no carro", são **nove**. Cada novidade multiplica.

## Com peças

```js pecas.js
const retirada = { frete: () => 0, nome: 'balcão' }
const entrega = (km) => ({ frete: () => 5 + km * 2, nome: 'entrega' })

const pix = { taxa: () => 0, nome: 'Pix' }
const cartao = { taxa: (v) => v * 0.03, nome: 'cartão' }

class Pedido {
  constructor({ itens, envio, pagamento }) {
    this.itens = itens
    this.envio = envio
    this.pagamento = pagamento
  }
  total() {
    const base = this.itens.reduce((s, i) => s + i, 0) + this.envio.frete()
    return base + this.pagamento.taxa(base)
  }
}

const p = new Pedido({ itens: [40, 50], envio: entrega(3), pagamento: cartao })
console.log(p.total().toFixed(2))

p.pagamento = pix
p.envio = retirada
console.log(p.total().toFixed(2))
```

O resultado:

```text saída
104.03
90.00
```

Duas formas de envio e duas de pagamento: **quatro peças**, que fazem quatro combinações. Com três e três, são seis peças e nove combinações. Soma, e não multiplicação.

E o cliente mudou de ideia no meio do caminho, sem criar outro pedido.

## Só com funções

```js funcoes.js
const podeVoar = (o) => ({ ...o, voar: () => `${o.nome} voa` })
const podeNadar = (o) => ({ ...o, nadar: () => `${o.nome} nada` })

const pato = podeNadar(podeVoar({ nome: 'Pato' }))
const pinguim = podeNadar({ nome: 'Pinguim' })

console.log(pato.voar(), '|', pinguim.nadar(), '|', pinguim.voar)
```

O resultado:

```text saída
Pato voa | Pinguim nada | undefined
```

Agora o pinguim só tem o que faz.

## Como escolher

| Pergunta | Herança | Composição |
| --- | --- | --- |
| A frase "é um" é verdade sempre? | Sim | |
| Só quero aproveitar código? | | Sim |
| A parte pode mudar depois de criada? | | Sim |
| Mais de uma característica varia? | | Sim |
| A biblioteca exige (`HTMLElement`, `Error`)? | Sim | |

> [!atencao] Não precisa arrancar toda herança
>
> Uma mãe e três filhas que nunca mudam estão ótimas assim. O problema são árvores fundas e filhas que precisam **desligar** o que receberam.
