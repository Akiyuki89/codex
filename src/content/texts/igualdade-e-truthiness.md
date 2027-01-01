> [!definicao]
>
> Em JavaScript, um `if` aceita **qualquer valor**. Alguns contam como "não": `false`, `0`, `''`, `null`, `undefined`, `NaN` e `0n`. Os outros contam como "sim". O TypeScript acompanha isso e estreita o tipo.

> [!analogia] "Tem alguma coisa aí?"
>
> O Téo pergunta: "**veio o peso?**" A Lia olha o papel, lê "0 kg" e responde: "não veio nada". Errado: **veio**, e era zero. A pergunta "tem alguma coisa?" mistura o papel **em branco** com o papel que diz **zero**. A pergunta certa é: "o papel está em branco?".

```animacao
papel-em-branco-ts
```

## O tropeço do zero

```ts zero.ts
function mostrar(peso: number | null) {
  if (peso) return `${peso} kg`
  return 'sem peso'
}

function mostrarCerto(peso: number | null) {
  if (peso !== null) return `${peso} kg`
  return 'sem peso'
}

console.log(mostrar(4), mostrar(null), mostrar(0))
console.log(mostrarCerto(4), mostrarCerto(null), mostrarCerto(0))
```

O resultado:

```text saída
4 kg sem peso sem peso
4 kg sem peso 0 kg
```

O conferente aceitou as duas: a primeira não tem erro de **tipo**, e sim de **ideia**. Veja o que ele sabe no ramo do "não":

```ts ramos.ts
function ver(peso: number | null, codigo: string | undefined) {
  if (!peso) {
    const semPeso = peso
    //    ^?
  }
  if (codigo) {
    const comCodigo = codigo
    //    ^?
  }
}
```

O resultado:

```text saída
const semPeso: number | null
const comCodigo: string
```

No ramo do "não", o tipo continua `number | null`, e não só `null`. O conferente sabe que um número, o zero, também cai nesse lado.

## As perguntas e o que elas tiram

| Pergunta | `null` | `undefined` | `0` e `''` |
| --- | --- | --- | --- |
| `if (x)` | Sai | Sai | **Saem** |
| `x !== null` | Sai | Fica | Ficam |
| `x !== undefined` | Fica | Sai | Ficam |
| `x != null` | Sai | Sai | Ficam |

A última, com **dois** sinais, é a única exceção aceita à regra de usar sempre três. Ela quer dizer "nem nulo nem indefinido".

Com **objetos**, `if (caixa)` é seguro: um objeto nunca conta como "não".

## Comparar dois valores

Se dois valores são iguais, só podem ter o tipo que os dois **têm em comum**:

```ts comum.ts
function comparar(a: string | number, b: string | boolean) {
  if (a === b) {
    const x = a
    //    ^?
    const y = b
    //    ^?
    return x + y
  }
  return 'diferentes'
}

console.log(comparar('A1', 'A1'), comparar(4, true))
```

O resultado:

```text saída
const x: string
const y: string
A1A1 diferentes
```

E comparar coisas que nunca seriam iguais é erro:

```ts nunca.ts
function ver(zona: 'norte' | 'sul') {
  return zona === 'nrte'
}
```

O resultado:

```text saída
nunca.ts:2:10 - error TS2367: This comparison appears to be unintentional because the types '"norte" | "sul"' and '"nrte"' have no overlap.

2   return zona === 'nrte'
           ~~~~~~~~~~~~~~~
```

## switch também estreita

```ts troca.ts
function prazo(zona: 'norte' | 'sul' | 'leste') {
  switch (zona) {
    case 'norte':
      return 5
    default: {
      const resto = zona
      //    ^?
      return resto.length
    }
  }
}

console.log(prazo('norte'), prazo('sul'))
```

O resultado:

```text saída
const resto: "leste" | "sul"
5 3
```

## ?? no lugar de ||

Para um valor reserva, o mesmo cuidado:

```ts reserva.ts
function taxa(valor?: number) {
  return [valor || 10, valor ?? 10]
}

console.log(taxa(5), taxa(), taxa(0))
```

O resultado:

```text saída
[ 5, 5 ] [ 10, 10 ] [ 10, 0 ]
```

Com taxa zero, o `||` cobrou 10. O `??` só usa a reserva quando o valor está **ausente**.

> [!atencao] Números e textos pedem a pergunta exata
>
> Deixe `if (x)` para objetos e booleanos. Se zero ou vazio forem valores possíveis, compare com `null` ou `undefined`.
