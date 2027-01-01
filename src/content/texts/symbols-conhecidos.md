> [!definicao]
>
> **Symbols conhecidos** (*well-known symbols*) são chaves que vêm prontas em `Symbol` e que a **própria linguagem procura** nos objetos. Se o seu objeto tem um método com aquela chave, ele passa a decidir o que acontece em certa operação: ao ser percorrido, somado, comparado com `instanceof`.

> [!analogia] Os ramais do prédio
>
> Em todo prédio da rede, o ramal **9** é a portaria e o **8** é a manutenção. Quem liga não pergunta: disca e espera que alguém atenda. Se o seu andar instalou um telefone naquele ramal, **você** responde. Se não, atende a secretária eletrônica, com a mensagem padrão. Os números foram combinados de modo a nunca coincidir com o ramal de um morador.

```animacao
ramais-do-predio-js
```

## toPrimitive: virar número ou texto

Objetos em contas dão resultados estranhos. Com esse método, você decide:

```js dinheiro.js
const comum = { centavos: 850 }
console.log(`${comum}`, comum + 1, comum > 500)

const dinheiro = (centavos) => ({
  centavos,
  [Symbol.toPrimitive](dica) {
    if (dica === 'string') return `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`
    return centavos
  },
})

const casquinha = dinheiro(850)
const sundae = dinheiro(1500)

console.log(`${casquinha}`)
console.log(casquinha + sundae, sundae > casquinha)
```

O resultado:

```text saída
[object Object] [object Object]1 false
R$ 8,50
2350 true
```

A linguagem passa uma **dica** do que espera:

| Dica | Quando |
| --- | --- |
| `'string'` | Dentro de crase, `String(x)`, chave de objeto |
| `'number'` | `x > y`, `+x`, `Math.max(x)` |
| `'default'` | `x + y`, `x == y` |

## toStringTag: o nome na etiqueta

```js etiqueta.js
class Pote {
  get [Symbol.toStringTag]() {
    return 'Pote'
  }
}

console.log(String({}), String(new Pote()))
console.log(String(new Map()), String(Promise.resolve()))
```

O resultado:

```text saída
[object Object] [object Pote]
[object Map] [object Promise]
```

`[object Object]` é aquela mensagem que aparece quando alguém juntou um objeto com um texto. Trocar a etiqueta ajuda a descobrir **qual** objeto foi. `Map` e `Promise` já fazem isso.

## hasInstance: quem responde ao instanceof

```js instancia.js
const Par = {
  [Symbol.hasInstance]: (n) => Number.isInteger(n) && n % 2 === 0,
}

console.log(4 instanceof Par, 5 instanceof Par)
```

O resultado:

```text saída
true false
```

Uma curiosidade útil para entender o mecanismo. Em código de trabalho, `ehPar(n)` é mais honesto.

## dispose: arrumar a casa

O `using` chama `Symbol.dispose` ao sair do bloco, aconteça o que acontecer:

```js dispose.js
const abrirFreezer = () => {
  console.log('abriu')
  return { tirar: (s) => console.log('tirou', s), [Symbol.dispose]: () => console.log('fechou') }
}

{
  using freezer = abrirFreezer()
  freezer.tirar('uva')
}
console.log('fim')
```

O resultado:

```text saída
abriu
tirou uva
fechou
fim
```

## Os que valem a pena conhecer

| Symbol | Quem procura |
| --- | --- |
| `Symbol.iterator` | `for...of`, spread, desestruturação |
| `Symbol.asyncIterator` | `for await...of` |
| `Symbol.toPrimitive` | Contas, comparações, textos |
| `Symbol.toStringTag` | `String(obj)` e ferramentas de depuração |
| `Symbol.hasInstance` | `instanceof` |
| `Symbol.dispose`, `Symbol.asyncDispose` | `using`, `await using` |
| `Symbol.match`, `replace`, `split` | Os métodos de texto com o mesmo nome |

Por que Symbols, e não nomes comuns? Quando esse recurso chegou, em 2015, já existia muito código com propriedades chamadas `iterator`. Com uma chave que **não pode** coincidir, nada antigo quebrou.

> [!nao] toPrimitive vence valueOf
>
> Antes dele, a conversão procurava `valueOf` e `toString`. Esses dois continuam funcionando. Se o seu objeto tiver `Symbol.toPrimitive`, só ele é chamado.

> [!atencao] Conversão esperta confunde
>
> Um objeto que se soma como número e se mostra como texto parece elegante, até alguém escrever `'Total: ' + casquinha` e receber "Total: 850". Ali a dica é `'default'`, e não `'string'`. Prefira métodos com nome, como `casquinha.emReais()`, e deixe o `toPrimitive` para bibliotecas.
