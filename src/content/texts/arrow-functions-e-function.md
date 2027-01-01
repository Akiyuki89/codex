> [!definicao]
>
> **Arrow function** é a função escrita com uma **seta**, `=>`. Faz quase tudo que a `function` faz, com menos letras. A diferença que pega as pessoas está em uma palavra: `this`.

> [!analogia] O recado e o funcionário
>
> Uma `function` é um **funcionário**: tem crachá próprio, e a pergunta "de quem é esta mesa?" depende de **onde** ele está trabalhando hoje. A seta é um **recado** escrito pela Bia: não tem crachá. Se o recado diz "minha mesa", é a mesa **da Bia**, esteja o papel onde estiver.

```animacao
recado-ou-funcionario-js
```

## Da forma longa à curta

```js formas.js
function dobro1(n) {
  return n * 2
}

const dobro2 = (n) => {
  return n * 2
}

const dobro3 = (n) => n * 2

console.log(dobro1(4), dobro2(4), dobro3(4))
```

O resultado:

```text saída
8 8 8
```

Na terceira, sem chaves, o resultado da expressão **é devolvido sozinho**. Com chaves, você precisa escrever `return`.

| Situação | Escrita |
| --- | --- |
| Sem parâmetros | `() => 'oi'` |
| Um | `(n) => n * 2` |
| Vários | `(a, b) => a + b` |
| Devolver um objeto | `() => ({ sabor: 'uva' })` |

O último caso precisa dos **parênteses** em volta das chaves. Sem eles, a linguagem acha que abriu um bloco:

```js objeto.js
const errado = () => { sabor: 'uva' }
const certo = () => ({ sabor: 'uva' })

console.log(errado(), certo())
```

O resultado:

```text saída
undefined { sabor: 'uva' }
```

## A diferença do this

```js this.js
const loja = {
  nome: 'Sorveteria da Bia',
  comFunction: function () {
    return this?.nome
  },
  comSeta: () => this?.nome,
}

console.log(loja.comFunction())
console.log(loja.comSeta())
```

O resultado:

```text saída
Sorveteria da Bia
undefined
```

A `function` perguntou "quem me chamou?", e foi `loja`. A seta não pergunta: usa o `this` de **onde foi escrita**, que aqui é o arquivo, e não a loja.

## Onde a seta ajuda

Dentro de um método, um callback de seta enxerga o dono certo:

```js dentro.js
const loja = {
  nome: 'Bia',
  sabores: ['uva', 'coco'],
  listar() {
    return this.sabores.map((s) => `${s} da ${this.nome}`)
  },
}

console.log(loja.listar())
```

O resultado:

```text saída
[ 'uva da Bia', 'coco da Bia' ]
```

## Resumo das diferenças

| | `function` | Seta |
| --- | --- | --- |
| `this` | De quem chama | De onde foi escrita |
| Pode usar `new`? | Sim | Não |
| Tem `arguments`? | Sim | Não |
| Pode ser chamada antes da linha em que aparece? | Sim, se for declaração | Não |

```ramos
O que você está escrevendo?
Um callback, como em map e setTimeout -> Seta
Um método de objeto ou classe -> A forma curta, listar() { }
Uma função solta com nome -> Qualquer uma; siga o padrão do projeto
```

> [!atencao] Seta em addEventListener
>
> Com `function`, `this` é o elemento clicado. Com a seta, não é. Use `evento.currentTarget`, que funciona nas duas e diz claramente o que é.
