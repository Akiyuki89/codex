> [!definicao]
>
> Um **generator** é uma função que pode **pausar**. Ela é escrita com um asterisco, `function*`. A cada **`yield`** ("ceder, entregar"), entrega um valor e para. Quando alguém pede o próximo, ela **continua da mesma linha**, com todas as variáveis intactas.

> [!analogia] O livro com marcador
>
> Uma função comum é ler uma história de uma vez, do começo ao fim. O generator é ler para uma criança **um capítulo por noite**. Você lê, põe o **marcador** e fecha o livro. Na noite seguinte, abre no marcador: a história lembra tudo o que já aconteceu. E se a criança dormir no terceiro capítulo, ninguém precisou ler os outros.

```animacao
um-capitulo-por-noite-js
```

## Ver a pausa

```js pausa.js
function* historia() {
  console.log('(abriu o livro)')
  yield 'capítulo 1'
  console.log('(voltou ao marcador)')
  yield 'capítulo 2'
  console.log('(fechou o livro)')
}

const leitura = historia()
console.log('chamei a função, e nada rodou')

console.log(leitura.next())
console.log(leitura.next())
console.log(leitura.next())
```

O resultado:

```text saída
chamei a função, e nada rodou
(abriu o livro)
{ value: 'capítulo 1', done: false }
(voltou ao marcador)
{ value: 'capítulo 2', done: false }
(fechou o livro)
{ value: undefined, done: true }
```

Duas surpresas. Chamar `historia()` **não executa nada**: só devolve o livro fechado. E cada `next()` anda até o `yield` seguinte.

O que volta é o mesmo `{ value, done }` do [protocolo de iteração](/conceitos/o-protocolo-de-iteracao). Por isso um generator funciona direto no `for...of`.

## As variáveis ficam guardadas

```js senhas.js
function* senhas(letra) {
  let n = 1
  while (true) {
    yield `${letra}${String(n).padStart(3, '0')}`
    n++
  }
}

const caixa = senhas('A')
const balcao = senhas('B')

console.log(caixa.next().value, caixa.next().value)
console.log(balcao.next().value)
console.log(caixa.next().value)
```

O resultado:

```text saída
A001 A002
B001
A003
```

Um `while (true)` que não trava o programa: ele só anda quando alguém pede. E cada chamada de `senhas` é um livro separado, com o seu marcador.

## Entregar os itens de outro: yield*

```js delegar.js
function* frutas() {
  yield 'uva'
  yield 'coco'
}

function* cardapio() {
  yield 'nata'
  yield* frutas()
  yield* ['menta', 'figo']
}

console.log([...cardapio()])
```

O resultado:

```text saída
[ 'nata', 'uva', 'coco', 'menta', 'figo' ]
```

`yield* x` quer dizer "entregue, um a um, tudo o que houver em `x`". É ótimo para estruturas que se repetem por dentro, como pastas dentro de pastas:

```js pastas.js
function* arquivos(pasta) {
  for (const item of pasta.itens) {
    if (typeof item === 'string') yield `${pasta.nome}/${item}`
    else yield* arquivos({ ...item, nome: `${pasta.nome}/${item.nome}` })
  }
}

const raiz = {
  nome: 'loja',
  itens: ['leia.txt', { nome: 'fotos', itens: ['uva.png', 'coco.png'] }],
}

console.log([...arquivos(raiz)])
```

O resultado:

```text saída
[ 'loja/leia.txt', 'loja/fotos/uva.png', 'loja/fotos/coco.png' ]
```

## Falar com o generator

O `next` aceita um valor, e ele aparece **no lugar do yield** em que a função estava parada:

```js conversa.js
function* atendente() {
  const sabor = yield 'Qual sabor?'
  const bolas = yield `Quantas bolas de ${sabor}?`
  return `${bolas} de ${sabor}, saindo!`
}

const a = atendente()
console.log(a.next().value)
console.log(a.next('uva').value)
console.log(a.next(2))
```

O resultado:

```text saída
Qual sabor?
Quantas bolas de uva?
{ value: '2 de uva, saindo!', done: true }
```

O primeiro `next` só abre o livro: um valor passado ali se perde. E note o `return`: ele vem com `done: true`, e o `for...of` o **ignora**.

## Arrumar a casa ao sair

```js limpar.js
function* ler() {
  try {
    yield 'linha 1'
    yield 'linha 2'
  } finally {
    console.log('(arquivo fechado)')
  }
}

for (const linha of ler()) {
  console.log(linha)
  break
}
```

O resultado:

```text saída
linha 1
(arquivo fechado)
```

O `break` encerrou o generator, e o `finally` rodou.

| | Função comum | Generator |
| --- | --- | --- |
| Escrita | `function` | `function*` |
| Ao chamar | Executa | Devolve um iterador |
| Quantos valores | Um, no `return` | Vários, um por `yield` |
| Pode parar no meio | Não | Sim |

> [!nao] Não existe seta geradora
>
> Não há uma forma com `=>`. Use `function*`, ou `*nome() {}` dentro de objetos e classes.

> [!atencao] yield não atravessa funções
>
> Dentro de um generator, `lista.forEach((x) => { yield x })` dá erro de sintaxe: o `yield` ficou em **outra** função, a seta. Use `for...of`, ou `yield* lista`.
