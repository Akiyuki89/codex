> [!definicao]
>
> **Máquina de estados** é uma lista das **situações possíveis** de algo e das **passagens** permitidas entre elas. Um pedido está aberto, pago, entregue ou cancelado. Nunca dois ao mesmo tempo.

> [!analogia] O semáforo
>
> Ele está verde, amarelo ou vermelho. Do verde só vai para o amarelo. **Não existe** verde e vermelho juntos, nem passar do verde direto para o vermelho. Ninguém precisa conferir: o desenho do semáforo não deixa.

```animacao
semaforo-js
```

## O problema dos booleanos

```js
let carregando = false
let erro = null
let dados = null
```

Três variáveis permitem oito combinações. O que a tela mostra se `carregando` é verdadeiro, há um `erro` **e** há `dados`? Ninguém sabe, e um dia acontece.

## Uma palavra só, e um mapa

```js pedido.js
const mapa = {
  aberto: { pagar: 'pago', cancelar: 'cancelado' },
  pago: { entregar: 'entregue', estornar: 'cancelado' },
  entregue: {},
  cancelado: {},
}

function criarPedido() {
  let estado = 'aberto'
  return {
    get estado() {
      return estado
    },
    enviar(acao) {
      const proximo = mapa[estado][acao]
      if (!proximo) return `não dá para ${acao} um pedido ${estado}`
      estado = proximo
      return estado
    },
  }
}

const p = criarPedido()
console.log(p.enviar('entregar'))
console.log(p.enviar('pagar'))
console.log(p.enviar('entregar'))
console.log(p.enviar('cancelar'))
```

O resultado:

```text saída
não dá para entregar um pedido aberto
pago
entregue
não dá para cancelar um pedido entregue
```

O **mapa** é a regra inteira, legível por quem não programa. Nenhum `if` espalhado.

**O caminho feliz**

```fluxo
aberto | pagar
pago | entregar
entregue | fim
```

## Perguntar o que é possível

A tela pode desenhar só os botões que fazem sentido:

```js botoes.js
const mapa = { aberto: { pagar: 'pago', cancelar: 'cancelado' }, entregue: {} }
const acoes = (estado) => Object.keys(mapa[estado])

console.log(acoes('aberto'), acoes('entregue'))
```

O resultado:

```text saída
[ 'pagar', 'cancelar' ] []
```

## Dados que só existem em um estado

Junte o estado com os dados dele:

```js
{ estado: 'carregando' }
{ estado: 'pronto', itens: [...] }
{ estado: 'falhou', erro: 'sem conexão' }
```

Não há como ter `itens` e `erro` juntos. Com TypeScript, o editor ainda confere se você tratou todos.

| Use | Quando |
| --- | --- |
| Um booleano | Duas situações de verdade: aberto ou fechado |
| Uma palavra e um mapa | Três ou mais, com regras de passagem |
| Uma biblioteca, como XState | Estados dentro de estados, esperas, diagramas |

> [!atencao] Dois booleanos que nunca são verdadeiros juntos
>
> `estaPago` e `estaCancelado` são **um** estado fingindo ser dois. Quando você escreve "isso não deveria acontecer" em um comentário, a máquina de estados impede que aconteça.
