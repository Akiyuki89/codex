> [!definicao]
>
> No teste **por propriedade**, você escreve uma **regra** e a ferramenta inventa centenas de entradas tentando quebrá-la. No teste **de mutação**, ela **estraga o seu código** de propósito e vê se os testes percebem.

> [!analogia] A criança e o ladrão
>
> Um brinquedo resistente se prova entregando a uma **criança**: ela faz o que você nunca imaginou. E um alarme se prova contratando **um ladrão de mentira**: ele abre uma janela, e você vê se toca.

```animacao
crianca-e-ladrao-js
```

## Por propriedade

```js cifra.js
// separa itens por vírgula, e junta de volta
export const juntar = (itens) => itens.join(',')
export const separar = (texto) => texto.split(',')
```

```js cifra.test.js
import * as fc from 'fast-check'
import { test } from 'vitest'
import { juntar, separar } from './cifra.js'

test('juntar e separar devolve o original', async () => {
  await fc.assert(
    fc.property(fc.array(fc.string()), (itens) => {
      const volta = separar(juntar(itens))
      return JSON.stringify(volta) === JSON.stringify(itens)
    }),
    { seed: 7 },
  )
})
```

```text npx vitest run
Property failed after 1 tests
Counterexample: [[]]
Shrunk 1 time(s)
```

O robô achou o **menor caso** que quebra: uma lista **vazia** volta como uma lista com um texto vazio. *Counterexample* é o caso que derrubou a regra, e *Shrunk* conta quantas vezes ele foi diminuído. Há outro que ele acharia em seguida: um item que tem vírgula dentro.

## Que regras escrever

| Regra | Exemplo |
| --- | --- |
| Ir e voltar | `ler(escrever(x))` é igual a `x` |
| Fazer duas vezes não muda | `ordenar(ordenar(x))` é igual a `ordenar(x)` |
| Algo se conserva | Ordenar não muda a quantidade de itens |
| Nunca passa do limite | O desconto nunca deixa o total negativo |
| Igual ao jeito lento | A versão rápida dá o mesmo que a ingênua |

## De mutação

O **Stryker** troca `>=` por `>`, `+` por `-`, apaga linhas. Cada troca é um **mutante**. Se um teste falha, o mutante morreu: bom. Se todos passam, ele **sobreviveu**.

```js desconto.js
export function desconto(total) {
  if (total >= 50) return total * 0.9
  return total
}
```

```js desconto.test.js
import { expect, test } from 'vitest'
import { desconto } from './desconto.js'

test('dá desconto', () => expect(desconto(100)).toBe(90))
test('não dá', () => expect(desconto(10)).toBe(10))
```

```text npx stryker run
[Survived] EqualityOperator
desconto.js:2:7
-     if (total >= 50) return total * 0.9
+     if (total > 50) return total * 0.9
```

Os dois testes passam, e a cobertura é de 100%. Mesmo assim, trocar `>=` por `>` não incomodou ninguém: **falta testar o total de exatamente 50**.

> [!atencao] São caros
>
> O teste de mutação roda a sua suíte dezenas ou centenas de vezes. Use-o nas regras mais importantes, de vez em quando, e não em cada salvamento. Nos testes por propriedade, guarde a **semente** (`seed`) que aparece na falha: com ela, o caso se repete.
