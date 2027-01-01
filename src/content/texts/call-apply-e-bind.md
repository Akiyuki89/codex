> [!definicao]
>
> Toda função já vem com três métodos que **escolhem o `this`**: `call` e `apply` chamam na hora; `bind` devolve uma cópia com o dono **amarrado** para sempre.

> [!analogia] Emprestar o ajudante
>
> O ajudante da Bia sabe montar banana split. **call**: "ajudante, vá à loja do Léo **agora** e monte com isto, isto e isto". **apply**: a mesma coisa, com os ingredientes **em uma sacola**. **bind**: um **contrato**. "A partir de hoje, sempre que for chamado, você trabalha para o Léo."

```animacao
emprestar-o-ajudante-js
```

## Os três

```js tres.js
function montar(fruta, calda) {
  return `${this.loja}: ${fruta} com ${calda}`
}

const leo = { loja: 'Léo' }

console.log(montar.call(leo, 'banana', 'chocolate'))
console.log(montar.apply(leo, ['banana', 'chocolate']))

const montarNoLeo = montar.bind(leo)
console.log(montarNoLeo('morango', 'mel'))
```

O resultado:

```text saída
Léo: banana com chocolate
Léo: banana com chocolate
Léo: morango com mel
```

| | Chama na hora? | Argumentos |
| --- | --- | --- |
| `f.call(dono, a, b)` | Sim | Soltos, com vírgula |
| `f.apply(dono, [a, b])` | Sim | Em uma lista (**a**pply, **a**rray) |
| `f.bind(dono)` | **Não** | Na hora de chamar |

## bind também deixa argumentos prontos

```js parcial.js
const somar = (a, b) => a + b
const somarDez = somar.bind(null, 10)

console.log(somarDez(5))
```

O resultado:

```text saída
15
```

O `null` quer dizer "o dono não importa aqui". Preencher parte dos argumentos se chama **aplicação parcial**.

## O contrato não se desfaz

```js contrato.js
function dono() {
  return this.nome
}

const daBia = dono.bind({ nome: 'Bia' })
console.log(daBia.call({ nome: 'Léo' }))
```

O resultado:

```text saída
Bia
```

Depois do `bind`, nem o `call` consegue mudar o dono.

## Onde você vai encontrar

- **Métodos entregues a botões**, em código com classes:

```js
this.aoClicar = this.aoClicar.bind(this)
```

- **Emprestar um método** de quem tem para quem não tem:

```js emprestar.js
const parecido = { 0: 'uva', 1: 'coco', length: 2 }
console.log(Array.prototype.join.call(parecido, ' e '))
```

O resultado:

```text saída
uva e coco
```

- **Espalhar uma lista**, antes de existir o `...`: `Math.max.apply(null, lista)`. Hoje, `Math.max(...lista)`.

> [!atencao] Não servem em arrow functions
>
> A seta ignora o dono que você passa, sem avisar. `seta.call(leo)` roda com o `this` de sempre. Se o `bind` "não está funcionando", veja se a função não é uma seta.
