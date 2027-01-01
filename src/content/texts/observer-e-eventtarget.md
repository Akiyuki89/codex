> [!definicao]
>
> **Observer** é um arranjo em que um objeto **avisa** os interessados quando algo acontece. Eles se **inscrevem** antes, e quem avisa não precisa saber quem são nem o que vão fazer.

> [!analogia] O sino da padaria
>
> Quando sai pão quente, o padeiro **toca o sino**. Ele não telefona para cada vizinho. Quem se interessa, ouve e vem. Quem se mudou, não ouve mais. O padeiro nem sabe quantos são.

```animacao
sino-da-padaria-js
```

## Feito à mão

```js mao.js
function criarAvisos() {
  const ouvintes = new Set()
  return {
    inscrever(f) {
      ouvintes.add(f)
      return () => ouvintes.delete(f)
    },
    avisar(dado) {
      for (const f of ouvintes) f(dado)
    },
  }
}

const paoQuente = criarAvisos()
const sairAna = paoQuente.inscrever((p) => console.log('Ana ouviu:', p))
paoQuente.inscrever((p) => console.log('Rui ouviu:', p))

paoQuente.avisar('francês')
sairAna()
paoQuente.avisar('integral')
```

O resultado:

```text saída
Ana ouviu: francês
Rui ouviu: francês
Rui ouviu: integral
```

`inscrever` devolve uma função para **sair**. É um costume elegante: quem entrou já recebe a chave da saída.

## Com o que já vem pronto

```js evento.js
class Padaria extends EventTarget {
  assar(tipo) {
    this.dispatchEvent(new CustomEvent('pronto', { detail: { tipo } }))
  }
}

const padaria = new Padaria()
padaria.addEventListener('pronto', (e) => console.log('saiu', e.detail.tipo))
padaria.addEventListener('pronto', () => console.log('(só a primeira vez)'), { once: true })

padaria.assar('francês')
padaria.assar('integral')
```

O resultado:

```text saída
saiu francês
(só a primeira vez)
saiu integral
```

São os mesmos `addEventListener` dos botões da página. Você ganha de graça `once` e a retirada por `signal`.

## No Node.js: EventEmitter

```js emitter.js
import { EventEmitter } from 'node:events'

const forno = new EventEmitter()
forno.on('pronto', (tipo, qtd) => console.log(qtd, tipo))
forno.emit('pronto', 'francês', 30)
console.log(forno.emit('queimou'))
```

```text saída
30 francês
false
```

Ele é mais antigo, passa vários argumentos e é a base de boa parte do Node.js. O `false` do fim quer dizer "ninguém estava ouvindo".

## Por que vale a pena

Sem observer, `vender()` precisaria chamar o estoque, o painel e o e-mail. Cada novidade mexeria na venda. Com avisos, a venda só diz "**vendi**".

| Bom | Ruim |
| --- | --- |
| Partes que não se conhecem | Fica difícil ver **quem** reage |
| Ligar e desligar com o programa andando | A ordem entre ouvintes não deve importar |

> [!atencao] Inscreveu e esqueceu
>
> Uma tela que se inscreve e é fechada sem sair continua na lista. Ela não é descartada da memória e ainda reage a avisos. Sempre que escrever a inscrição, escreva a **saída** junto.
