> [!definicao]
>
> **Responsabilidade única** quer dizer que uma classe cuida de **um assunto** e, por isso, tem **um motivo para mudar**. Não é "fazer uma coisa só": ela pode ter vários métodos, desde que sirvam ao mesmo assunto.

> [!analogia] O funcionário que faz tudo
>
> O Rui atende, faz a contabilidade e conserta o freezer. Quando a lei de impostos muda, **param o Rui**, e ninguém atende. Com três pessoas, mudar a contabilidade não para o balcão.

```animacao
rui-faz-tudo-js
```

## Uma classe com três donos

```js junto.js
class Pedido {
  constructor(itens) {
    this.itens = itens
  }
  total() {
    return this.itens.reduce((s, i) => s + i.preco, 0)
  }
  comoHtml() {
    return `<b>Total: ${this.total()}</b>`
  }
  salvar() {
    console.log('INSERT INTO pedidos…')
  }
}
```

Quem pediria mudanças?

| Método | Quem pede |
| --- | --- |
| `total()` | O dono, ao criar um desconto |
| `comoHtml()` | Quem desenha a tela |
| `salvar()` | Quem cuida do banco |

Três pessoas mexendo no mesmo arquivo, cada uma com medo de quebrar o das outras.

## Separado

```js separado.js
class Pedido {
  constructor(itens) {
    this.itens = itens
  }
  get total() {
    return this.itens.reduce((s, i) => s + i.preco, 0)
  }
}

const mostrarPedido = (pedido) => `<b>Total: ${pedido.total}</b>`

const repositorio = {
  guardados: [],
  salvar(pedido) {
    this.guardados.push(pedido)
  },
}

const p = new Pedido([{ preco: 8 }, { preco: 9 }])
repositorio.salvar(p)
console.log(mostrarPedido(p), repositorio.guardados.length)
```

O resultado:

```text saída
<b>Total: 17</b> 1
```

Repare: só uma das três partes virou **classe**. As outras são uma função e um objeto.

## Três perguntas rápidas

1. Descreva a classe em uma frase. Apareceu um "**e**"? Desconfie.
2. Olhe os `import`. Há banco **e** tela **e** dinheiro? São assuntos demais.
3. Para testar a conta, você precisa de um banco? Então estão grudados.

## O exagero do outro lado

Separar `CalculadoraDeTotal`, `SomadorDeItens` e `FormatadorDeTotal` faz você abrir quatro arquivos para entender uma soma. Junte o que **muda junto**.

> [!atencao] Divida quando doer
>
> Em um programa de cem linhas, tudo em um lugar é mais claro. O sinal para dividir é concreto: você mexeu na tela e quebrou a conta, ou duas pessoas vivem em conflito no mesmo arquivo.
