> [!definicao]
>
> `null` e `undefined` são os dois vazios do JavaScript. **strictNullChecks** é a regra que os trata como tipos separados: uma variável `string` guarda texto, e não "texto ou nada". Ela faz parte do `strict`, que vem ligado.

> [!analogia] Caixa vazia tem etiqueta própria
>
> Na prateleira há um espaço **sem caixa nenhuma** (`undefined`) e há uma caixa com o carimbo "**vazia, de propósito**" (`null`). Nos dois casos, quem vai buscar o produto volta de mãos abanando. Por isso o conferente exige o aviso na etiqueta: "pode estar vazia". E quem vê esse aviso **balança a caixa** antes de carregar.

```animacao
balance-antes-de-carregar-ts
```

## O erro mais famoso do JavaScript

Procurar algo que não existe devolve `undefined`. Usar isso como se fosse um valor derruba o programa:

```ts busca.ts
const caixas = [
  { codigo: 'A1', destino: 'Recife' },
  { codigo: 'B2', destino: 'Natal' },
]

const achada = caixas.find((caixa) => caixa.codigo === 'Z9')
//    ^?

console.log(achada.destino)
```

O editor já mostra o aviso na etiqueta de `achada`, e o conferente recusa a última linha:

```text saída
const achada: {
    codigo: string;
    destino: string;
} | undefined
busca.ts:9:13 - error TS18048: 'achada' is possibly 'undefined'.

9 console.log(achada.destino)
              ~~~~~~
```

`'achada' is possibly 'undefined'`: "achada talvez seja nada". Ele não diz que **é**. Diz que você não conferiu.

## Três jeitos de conferir

**Com `if`**, quando há o que fazer nos dois casos:

```ts confere.ts
const caixas = [{ codigo: 'A1', destino: 'Recife' }]

function destinoDe(codigo: string) {
  const achada = caixas.find((caixa) => caixa.codigo === codigo)

  if (achada === undefined) {
    return 'caixa não encontrada'
  }

  return achada.destino
}

console.log(destinoDe('A1'))
console.log(destinoDe('Z9'))
```

O resultado:

```text saída
Recife
caixa não encontrada
```

Depois do `if`, o TypeScript **sabe** que a caixa existe. Dentro da função, o tipo ficou mais estreito.

**Com `?.` e `??`**, quando um valor reserva resolve:

```ts curto.ts
const caixas = [{ codigo: 'A1', destino: 'Recife' }]
const achada = caixas.find((caixa) => caixa.codigo === 'Z9')

console.log(achada?.destino ?? 'sem destino')
```

O resultado:

```text saída
sem destino
```

O `?.` para se não houver nada. O `??` entrega a reserva.

## null e undefined no dia a dia

| | `undefined` | `null` |
| --- | --- | --- |
| Quer dizer | Ninguém preencheu | Vazio de propósito |
| Aparece em | `find`, campo que falta, parâmetro não enviado | `querySelector`, bancos de dados, JSON |
| Quem escreve | Quase sempre o JavaScript | Quase sempre uma pessoa |

Para aceitar o vazio, diga no tipo: `let entregueEm: Date | null = null`. O `|` quer dizer "ou".

## Com a regra desligada

Em projetos antigos, sem `strict`, todo tipo aceita vazio em segredo:

```bash
npx tsc --noEmit --strictNullChecks false busca.ts
```

```text saída
(nenhum erro)
```

Nenhum erro no papel. O programa continua quebrando igual.

> [!atencao] O ponto de exclamação não confere nada
>
> `achada!.destino` cala o aviso dizendo "eu garanto que existe". Se você estiver errado, o programa cai do mesmo jeito. Prefira o `if`.
