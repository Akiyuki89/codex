> [!definicao]
>
> Ao escrever `caixas[3]`, você pode estar pedindo uma posição que não existe. O TypeScript, por padrão, **não avisa**. A opção **`noUncheckedIndexedAccess`** ("nada de acesso por índice sem conferir") faz o tipo dizer a verdade: "este item, **ou** nada".

> [!analogia] A prateleira 9
>
> O Téo pede: "traga a caixa da prateleira 9". Um conferente confiante responde "**está indo**" sem olhar. Um conferente honesto responde "**se houver** prateleira 9, está indo". A opção troca o primeiro pelo segundo.

```animacao
se-houver-prateleira-ts
```

## A diferença

```ts fila.ts
const caixas = ['livros', 'canecas']

const terceira = caixas[2]
//    ^?
console.log(terceira.toUpperCase())
```

Pelo padrão, o tipo é `string`, e o conferente aprova:

```text saída
const terceira: string
nenhum erro
```

E o programa cai:

```text saída
TypeError: Cannot read properties of undefined (reading 'toUpperCase')
```

Com a opção ligada:

```bash
npx tsc --noEmit --noUncheckedIndexedAccess fila.ts
```

```text saída
fila.ts:5:13 - error TS18048: 'terceira' is possibly 'undefined'.

5 console.log(terceira.toUpperCase())
              ~~~~~~~~
```

## Conviver com ela

Na primeira semana ela incomoda. Depois, você percebe que o índice quase nunca era necessário:

| Em vez de | Escreva |
| --- | --- |
| `for (let i = 0; ...) caixas[i]` | `for (const caixa of caixas)` |
| `caixas[i]` e mais o número | `for (const [i, caixa] of caixas.entries())` |
| `caixas.filter(teste)[0]` | `caixas.find(teste)` |
| `caixas[0]` sem certeza | `const primeira = caixas[0]` e um `if` |

```ts sem-indice.ts
const caixas = ['livros', 'canecas']

for (const [i, caixa] of caixas.entries()) {
  console.log(i + 1, caixa.toUpperCase())
}

const primeira = caixas[0]

if (primeira !== undefined) {
  console.log('Começa por', primeira)
}
```

O resultado:

```text saída
1 LIVROS
2 CANECAS
Começa por livros
```

## Nos dicionários

Aqui ela brilha, porque chave que não existe é comum:

```ts precos.ts
const precos: Record<string, number> = { Recife: 10 }

const total = precos['Manaus'] * 2
```

O resultado:

```text saída
precos.ts:3:15 - error TS2532: Object is possibly 'undefined'.

3 const total = precos['Manaus'] * 2
                ~~~~~~~~~~~~~~~~
```

Sem ela, a conta daria `NaN` e ninguém saberia por quê.

## Onde ela não reclama

Se o TypeScript **sabe** o tamanho, não há dúvida. Tuplas e listas com `as const` continuam exatas:

```ts tupla.ts
const par: [string, number] = ['Recife', 12]
const km = par[1]
//    ^?

const zonas = ['norte', 'sul'] as const
const primeira = zonas[0]
//    ^?
```

O resultado:

```text saída
const km: number
const primeira: "norte"
```

> [!nao] Por que não vem no strict?
>
> Porque acrescentaria conferências em milhares de lugares de projetos existentes. Em um projeto novo, o custo é baixo: o `npx tsc --init` da versão 7 já a deixa ligada.

> [!atencao] Conferir o tamanho não convence o TypeScript
>
> `if (caixas.length > 0)` não muda o tipo de `caixas[0]`: ele continua "talvez vazio". Guarde o item em uma variável e confira **a variável**.
