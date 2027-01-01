> [!definicao]
>
> **Estreitamento** (em inglês, *narrowing*) é o conferente **descartar possibilidades** ao ler o seu código. Uma variável que podia ser texto ou número passa a ser **só texto** dentro do `if` que perguntou isso.

> [!analogia] O jogo do "cara a cara"
>
> No começo, pode ser qualquer pessoa do tabuleiro. "Usa óculos?" **Sim**: metade das plaquinhas cai. "Tem barba?" **Não**: caem mais algumas. Ninguém viu a pessoa. Cada resposta só **eliminou** quem não podia ser. O conferente joga assim, lendo os seus `if`.

```animacao
cara-a-cara-ts
```

## Antes e depois da pergunta

```ts pergunta.ts
function etiqueta(codigo: string | number) {
  const antes = codigo
  //    ^?

  if (typeof codigo === 'string') {
    const dentro = codigo
    //    ^?
    return dentro.toUpperCase()
  }

  const depois = codigo
  //    ^?
  return depois.toFixed(0)
}

console.log(etiqueta('a1'), etiqueta(42))
```

O resultado:

```text saída
const antes: string | number
const dentro: string
const depois: number
A1 42
```

Repare no último. Não há `else`. Como o `if` termina com `return`, quem chegou ali embaixo **só pode** ser número.

## Sem perguntar

```ts sem.ts
function etiqueta(codigo: string | number) {
  return codigo.toUpperCase()
}
```

O resultado:

```text saída
sem.ts:2:17 - error TS2339: Property 'toUpperCase' does not exist on type 'string | number'.
  Property 'toUpperCase' does not exist on type 'number'.

2   return codigo.toUpperCase()
                  ~~~~~~~~~~~
```

O conferente não está sendo chato: com um número, isso quebraria.

## As perguntas que ele entende

| Pergunta | Serve para |
| --- | --- |
| `typeof x === 'string'` | Textos, números, booleanos, funções |
| `x === null`, `x !== undefined` | Ausência |
| `x === 'norte'` | Um valor exato |
| `if (x)` | Tirar `null`, `undefined` e valores vazios |
| `x instanceof Date` | Objetos criados por uma classe |
| `'peso' in x` | Objetos que têm certo campo |
| `x.tipo === 'vidro'` | Uniões discriminadas |
| `Array.isArray(x)` | Listas |
| `ehCaixa(x)` | Uma função sua, com `is` |

## Ele segue o caminho do código

O nome disso é **análise de fluxo**. O conferente acompanha `return`, `throw`, `&&`, `||`, `? :` e laços:

```ts fluxo.ts
function pesar(peso: number | string | null) {
  if (peso === null) throw new Error('sem peso')

  const semNulo = peso
  //    ^?
  const numero = typeof peso === 'string' ? Number(peso) : peso
  //    ^?

  return typeof peso === 'string' && peso.endsWith('0') ? 'redondo' : numero
}

console.log(pesar('40'), pesar(7))
```

O resultado:

```text saída
const semNulo: string | number
const numero: number
redondo 7
```

Repare no `&&`: do lado direito, `peso` já é texto.

## Guardar a pergunta em uma variável

```ts guardada.ts
function etiqueta(codigo: string | number) {
  const ehTexto = typeof codigo === 'string'

  return ehTexto ? codigo.toUpperCase() : codigo.toFixed(0)
}

console.log(etiqueta('a1'))
```

O resultado:

```text saída
A1
```

Funciona quando a resposta está em um `const` e o valor perguntado não muda depois.

## Saia cedo

**Uma função sem escadinha**

```fluxo
Trate o caso ruim | if (x === null) return
Trate o próximo caso ruim | if (x.length === 0) return
Siga com o tipo limpo | O resto não precisa de nenhum if em volta
```

Cada saída antecipada deixa o tipo menor para tudo o que vem abaixo.

> [!atencao] as não é pergunta
>
> `(codigo as string).toUpperCase()` cala o aviso e não confere nada. Se dá para perguntar, pergunte: o programa também passa a tratar o outro caso.
