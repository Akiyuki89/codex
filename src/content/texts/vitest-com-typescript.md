> [!definicao]
>
> O **Vitest** roda testes escritos em TypeScript **direto**, sem etapa de compilação. Mas ele só **apaga** os tipos. Quem confere os tipos continua sendo o `tsc`. São dois comandos, com dois trabalhos.

> [!analogia] O ensaio e a lista
>
> Antes da estreia, há um **ensaio**: as pessoas fazem de verdade, e se vê se dá certo. E há uma **lista de conferência**: cada um tem o figurino certo? O ensaio não pega um figurino trocado se ninguém reparar. A lista não pega um tropeço. Uma peça boa passa pelos **dois**.

```animacao
ensaio-e-lista-ts
```

## Um teste

```ts frete.ts
export interface Tabela {
  taxaDa(zona: string): Promise<number>
}

export async function frete(peso: number, zona: string, tabela: Tabela) {
  if (peso <= 0) throw new RangeError('peso inválido')
  return peso * 2 + (await tabela.taxaDa(zona))
}
```

```ts frete.test.ts
import { expect, test, vi } from 'vitest'
import { frete, type Tabela } from './frete.ts'

test('soma a taxa da zona', async () => {
  const tabela: Tabela = { taxaDa: vi.fn(async () => 30) }

  expect(await frete(10, 'norte', tabela)).toBe(50)
  expect(tabela.taxaDa).toHaveBeenCalledWith('norte')
})

test('recusa peso zero', async () => {
  const tabela: Tabela = { taxaDa: async () => 0 }

  await expect(frete(0, 'sul', tabela)).rejects.toThrow('peso inválido')
})
```

```bash
npx vitest run
```

```text saída
 ✓ frete.test.ts > soma a taxa da zona
 ✓ frete.test.ts > recusa peso zero
      Tests  2 passed (2)
```

O teste usa um **dublê** no lugar da tabela de verdade. Ele foi anotado com `Tabela`, e o conferente garante que tem o mesmo formato.

## O Vitest não confere tipos

```ts
test('passa, mas o tipo está errado', async () => {
  const resultado = await frete('10', 'norte', { taxaDa: async () => 30 })
  expect(resultado).toBe(50)
})
```

O resultado:

```text saída
 ✓ errado.test.ts > passa, mas o tipo está errado
      Tests  1 passed (1)
```

Passou, porque o JavaScript converteu `'10'` na conta. O `tsc` vê o que o teste não viu:

```text saída
errado.test.ts(5,33): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

Ponha os dois no `package.json`:

```json
{
  "scripts": {
    "tipos": "tsc --noEmit",
    "teste": "vitest run",
    "tudo": "npm run tipos && npm run teste"
  }
}
```

## Dublês que respeitam o original

Um dublê sem tipo aceita qualquer coisa e continua passando depois que o original mudou:

```ts
const ruim: any = { taxaDa: vi.fn() }
const bom: Tabela = { taxaDa: vi.fn(async () => 30) }
```

Para dar tipo só à função, passe a assinatura: `vi.fn<Tabela['taxaDa']>()`. As respostas de `mockResolvedValue` passam a ser conferidas:

```ts duble.ts
import { vi } from 'vitest'
import type { Tabela } from './frete.ts'

const taxaDa = vi.fn<Tabela['taxaDa']>()

taxaDa.mockResolvedValue(30)
taxaDa.mockResolvedValue('trinta')
```

O resultado:

```text saída
duble.ts(7,26): error TS2345: Argument of type 'string' is not assignable to parameter of type 'number'.
```

## Objetos grandes nos testes

Não escreva `{ codigo: 'A1' } as Caixa` para fugir de dez campos. Faça uma **fábrica**, com valores padrão:

```ts
function umaCaixa(mudancas: Partial<Caixa> = {}): Caixa {
  return { codigo: 'A1', peso: 4, zona: 'norte', ...mudancas }
}

const pesada = umaCaixa({ peso: 90 })
```

Um campo novo obrigatório na `Caixa` faz **uma** linha reclamar, e não cem testes.

| Situação | Faça |
| --- | --- |
| Usar `test` e `expect` sem importar | Ligue `globals` e ponha `vitest/globals` em `types` |
| Testar código do navegador | `environment: 'jsdom'` |
| Testar os próprios tipos | Arquivos `.test-d.ts` e `--typecheck` |

> [!atencao] as unknown as nos testes esconde o recado
>
> Se é difícil montar o dublê, a função talvez peça **mais do que usa**. Diminua a interface dela, e o teste fica curto sozinho.
