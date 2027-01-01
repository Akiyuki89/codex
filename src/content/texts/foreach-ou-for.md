> [!definicao]
>
> **`forEach`** chama uma função para cada item e **não devolve nada**. Serve para *fazer* algo com cada um: mostrar, enviar, gravar. Para *criar* uma lista nova, o certo é `map`.

> [!analogia] Entregar folhetos
>
> O `forEach` é o entregador que recebeu ordem de pôr um folheto **em cada casa da rua**. Ele vai até o fim, aconteça o que acontecer: não adianta gritar "pare na terceira". E, se uma casa pede "espere eu ler", ele **não espera**. O `for...of` é você mesmo andando: para quando quer.

```animacao
entregar-folhetos-js
```

## O básico

```js basico.js
const sabores = ['uva', 'coco']

sabores.forEach((sabor, i) => {
  console.log(i + 1, sabor)
})
```

O resultado:

```text saída
1 uva
2 coco
```

## Não devolve nada

```js nada.js
const dobro = [1, 2].forEach((n) => n * 2)
console.log(dobro)
```

O resultado:

```text saída
undefined
```

Quem queria a lista dobrada precisava de `map`.

## Não para

`break` nem é aceito ali dentro. E `return` só encerra **aquela** volta:

```js para.js
;[1, 2, 3].forEach((n) => {
  if (n === 2) return
  console.log('forEach', n)
})

for (const n of [1, 2, 3]) {
  if (n === 2) break
  console.log('for...of', n)
}
```

O resultado:

```text saída
forEach 1
forEach 3
for...of 1
```

## Não espera

Este é o que mais causa defeito em código de verdade:

```js espera.mjs
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

;['a', 'b'].forEach(async (x) => {
  await esperar(10)
  console.log('forEach terminou', x)
})
console.log('"Tudo pronto" (mentira)')

await esperar(50)

for (const x of ['a', 'b']) {
  await esperar(10)
  console.log('for...of terminou', x)
}
console.log('Tudo pronto (verdade)')
```

O resultado:

```text saída
"Tudo pronto" (mentira)
forEach terminou a
forEach terminou b
for...of terminou a
for...of terminou b
Tudo pronto (verdade)
```

O `forEach` lançou as duas tarefas e seguiu em frente sem olhar para trás.

| | `forEach` | `for...of` | `map` |
| --- | --- | --- | --- |
| Devolve | Nada | Nada | Lista nova |
| Aceita `break` | Não | Sim | Não |
| Respeita `await` | Não | Sim | Não |
| Percorre Map, Set e textos | Map e Set | Sim | Não |

```ramos
O que você quer?
Uma lista nova -> map
Parar antes do fim ou usar await -> for...of
Só fazer algo com cada um, até o fim -> forEach ou for...of
```

> [!atencao] map sem usar o resultado
>
> `lista.map((x) => console.log(x))` funciona, mas cria uma lista de `undefined` que ninguém queria, e confunde quem lê. Se não vai guardar o resultado, não é `map`.
