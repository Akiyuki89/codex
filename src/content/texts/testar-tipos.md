> [!definicao]
>
> **Testar um tipo** é escrever um código que **só compila se o tipo estiver certo**. Não se mede um resultado, e sim a **conferência**: o que devia passar passa, e o que devia ser recusado é recusado.

> [!analogia] Testar a fechadura
>
> Para testar uma fechadura, ver que a chave certa **abre** é só metade do serviço. Falta ver que a chave errada **não abre**. Uma fechadura que abre com qualquer coisa passa no primeiro teste e é péssima. Com tipos, o `any` é essa fechadura.

```animacao
testar-a-fechadura-ts
```

## Sem ferramenta nenhuma

`@ts-expect-error` diz: "**espero um erro** na próxima linha". Se não houver, **isso** é o erro:

```ts fechadura.ts
function pegar<T, K extends keyof T>(objeto: T, campo: K): T[K] {
  return objeto[campo]
}

const caixa = { codigo: 'A1', peso: 4 }

const peso: number = pegar(caixa, 'peso')

// @ts-expect-error: o campo não existe
pegar(caixa, 'altura')

// @ts-expect-error: peso não é texto
const errado: string = pegar(caixa, 'peso')

console.log(peso)
```

O resultado:

```text saída
os tipos estão certos
```

Agora, alguém "melhora" a função e afrouxa o tipo sem querer:

```ts frouxa.ts
function pegar(objeto: any, campo: string) {
  return objeto[campo]
}

const caixa = { codigo: 'A1', peso: 4 }

// @ts-expect-error: o campo não existe
pegar(caixa, 'altura')
```

O resultado:

```text saída
frouxa.ts:7:1 - error TS2578: Unused '@ts-expect-error' directive.

7 // @ts-expect-error: o campo não existe
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

"Comentário sem uso": o erro esperado não veio. O teste pegou a fechadura aberta.

## Com o Vitest

O Vitest traz `expectTypeOf`, com comparações prontas. Os testes ficam em arquivos `.test-d.ts`:

```ts frete.ts
export function frete(peso: number) {
  return peso > 30 ? { ok: false as const } : { ok: true as const, valor: peso * 2 }
}
```

```ts frete.test-d.ts
import { expectTypeOf, test } from 'vitest'
import { frete } from './frete.ts'

test('recebe um número', () => {
  expectTypeOf(frete).parameter(0).toEqualTypeOf<number>()
})

test('não devolve any', () => {
  expectTypeOf(frete(4)).not.toBeAny()
})

test('o valor só existe quando deu certo', () => {
  expectTypeOf(frete(4)).toEqualTypeOf<{ ok: true; valor: number }>()
})
```

```bash
npx vitest run --typecheck.only
```

```text saída
 ❯  TS  frete.test-d.ts (3 tests | 1 failed)
   × o valor só existe quando deu certo
      Tests  1 failed | 2 passed (3)
```

O terceiro teste falhou com razão: a função pode devolver também `{ ok: false }`. O teste estava errado, e a conferência mostrou.

Essa parte do Vitest ainda é marcada como **experimental**.

## As comparações mais úteis

| Escrita | Confere |
| --- | --- |
| `.toEqualTypeOf<T>()` | O tipo é **exatamente** T |
| `.toExtend<T>()` | O tipo cabe em T |
| `.not.toBeAny()` | Não é `any` |
| `.parameter(0)` | O primeiro parâmetro |
| `.returns` | O retorno |

Prefira a igualdade **exata**. Um `any` "cabe" em tudo e passaria na segunda.

## O que vale testar

```ramos
Escrevo um teste de tipo?
Função comum, com tipos escritos -> Não: o tsc já confere
Função genérica usada em muitos lugares -> Sim
Utilitário com infer ou condicional -> Sim, com casos ruins
Biblioteca publicada -> Sim: o tipo é parte do produto
```

Não esqueça os casos estranhos: `any`, `never`, uniões e campos opcionais.

> [!atencao] O teste só vale se alguém o roda
>
> Um arquivo fora do `include` do tsconfig nunca é conferido. Estrague um tipo de propósito, uma vez, e veja o servidor de testes ficar vermelho.
