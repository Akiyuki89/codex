> [!definicao]
>
> Não são defeitos do motor: são **regras da linguagem** que contrariam a intuição. Conhecê-las economiza tardes inteiras.

> [!analogia] O degrau diferente
>
> Uma escada em que **um** degrau é dois dedos mais alto. Quem mora na casa nem percebe. Toda visita tropeça ali. Este é o mapa dos degraus.

```animacao
degrau-diferente-js
```

## Cada linha foi executada

```js cola
0.1 + 0.2                               // → 0.30000000000000004
[10, 9, 1].sort()                       // → [ 1, 10, 9 ]
['1', '2', '3'].map(parseInt)           // → [ 1, NaN, NaN ]
[] + []                                 // → ''
[] == false                             // → true
NaN === NaN                             // → false
typeof NaN                              // → 'number'
null >= 0                               // → true
null == 0                               // → false
'5' - 2                                 // → 3
'5' + 2                                 // → '52'
Math.max()                              // → -Infinity
[1, 2] === [1, 2]                       // → false
9007199254740993                        // → 9007199254740992
new Date(2027, 0, 31).getMonth()        // → 0
[, 1].length                            // → 2
'👍'.length                             // → 2
```

## As que machucam de verdade

**Dinheiro com vírgula.** Guarde em **centavos**, como inteiro, e só divida na hora de mostrar.

**`map(parseInt)`.** O `map` passa três parâmetros, e o `parseInt` usa o segundo como base. Escreva `map(Number)`.

**O `this` que some:**

```js this.js
const loja = {
  nome: 'Centro',
  ver() { return this?.nome },
}
const solta = loja.ver
console.log(loja.ver(), solta())
console.log((() => loja.ver())())
```

O resultado:

```text saída
Centro undefined
Centro
```

**A cópia que não copiou:**

```js copia.js
const a = { itens: ['uva'] }
const b = { ...a }
b.itens.push('coco')
console.log(a.itens)

const c = structuredClone(a)
c.itens.push('menta')
console.log(a.itens)
```

O resultado:

```text saída
[ 'uva', 'coco' ]
[ 'uva', 'coco' ]
```

**O `return` sozinho na linha:**

```js retorno.js
function preco() {
  return
  8
}
console.log(preco())
```

O resultado:

```text saída
undefined
```

O JavaScript pôs um ponto e vírgula depois do `return`.

**A data que volta um dia:**

```js data.js
const d = new Date('2027-01-31')            // só data: entende como UTC
console.log(d.toLocaleDateString('pt-BR'))
const e = new Date('2027-01-31T00:00')      // com hora: entende como local
console.log(e.toLocaleDateString('pt-BR'))
```

```text em um computador no horário de Brasília
30/01/2027
31/01/2027
```

## Um antídoto para cada

| Armadilha | Hábito |
| --- | --- |
| `==` | Sempre `===` |
| Número vindo de um campo | `Number(campo.value)` já na entrada |
| `if (quantidade)` com zero válido | `if (quantidade != null)` |
| `\|\|` para valor padrão | `??` |
| Mudar lista que outro usa | `toSorted`, `[...lista]` |
| Datas | `Temporal`, ou data e hora completas |

> [!atencao] Decorar não é o caminho
>
> Ninguém precisa saber quanto vale `[] + {}`. Com `===`, conversão explícita, modo estrito, lint e TypeScript, quase todas essas linhas **nunca aparecem** no seu código.
