> [!definicao]
>
> **Variáveis de ambiente** são configurações que ficam **fora do código**: o endereço do banco, a porta, a chave de um serviço. No Node, estão em `process.env`. Para o TypeScript, cada uma é **`string | undefined`**: pode ser texto, pode não existir.

> [!analogia] A checagem antes de abrir
>
> Toda manhã, antes de abrir o portão, a Lia confere: "chave do caminhão? Aqui. Combustível? Aqui. **Rádio? Falta**." Ela não abre até resolver. Muito pior seria descobrir às três da tarde, com o caminhão na estrada.

```animacao
checagem-antes-de-abrir-ts
```

## O jeito espalhado

```ts espalhado.ts
const porta = process.env.PORTA
//    ^?

function abrir(numero: number) {
  return `abrindo em ${numero}`
}

abrir(process.env.PORTA)
```

O resultado:

```text saída
const porta: string | undefined
espalhado.ts:8:7 - error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'number'.
  Type 'undefined' is not assignable to type 'number'.

8 abrir(process.env.PORTA)
        ~~~~~~~~~~~~~~~~~
```

Duas dores: é texto, e talvez nem exista. Calar com `!` ou `as` só adia o problema.

## Conferir tudo de uma vez

Um arquivo, `ambiente.ts`, é o **único** que fala com `process.env`:

```ts ambiente.ts
import { z } from 'zod'

const Esquema = z.object({
  PORTA: z.coerce.number().int().min(1).max(65535).default(3000),
  BANCO_URL: z.url(),
  MODO: z.enum(['teste', 'producao']),
  AVISAR: z.stringbool().default(false),
})

const lido = Esquema.safeParse(process.env)

if (!lido.success) {
  console.error('Configuração inválida:')
  console.error(z.prettifyError(lido.error))
  process.exit(1)
}

export const ambiente = Object.freeze(lido.data)
```

```ts principal.ts
import { ambiente } from './ambiente.ts'

console.log(ambiente.PORTA + 1, ambiente.MODO, ambiente.AVISAR)
```

Sem configurar nada:

```bash
node principal.ts
```

```text saída
Configuração inválida:
✖ Invalid input: expected string, received undefined
  → at BANCO_URL
✖ Invalid option: expected one of "teste"|"producao"
  → at MODO
```

O programa nem começou, e a mensagem lista **todos** os problemas.

Com tudo certo:

```bash
PORTA=8080 BANCO_URL=postgres://localhost/galpao MODO=teste AVISAR=sim node principal.ts
```

```text saída
Configuração inválida:
✖ Invalid option: expected one of "true"|"1"|"yes"|"on"|"y"|"enabled"|"false"|"0"|"no"|"off"|"n"|"disabled"
  → at AVISAR
```

Até um "sim" em vez de `true` foi pego. Corrigindo:

```text saída
8081 teste true
```

`PORTA` já é número, e `AVISAR`, booleano. O resto do programa não sabe que um dia foram textos.

## A armadilha do booleano

`Boolean('false')` é **verdadeiro**, porque é um texto com letras. Por isso o esquema usa `stringbool`, que entende as palavras, e não `z.coerce.boolean()`.

## O arquivo .env

Desde o Node 20, não é preciso biblioteca para lê-lo:

```bash
node --env-file=.env principal.ts
```

| Arquivo | Vai para o repositório? |
| --- | --- |
| `.env` | **Nunca**: tem segredos |
| `.env.exemplo` | Sim: só os nomes, com valores falsos |

## No navegador, com Vite

Lá não existe `process.env`. O Vite usa `import.meta.env` e só deixa passar nomes que começam com `VITE_`. Os tipos se acrescentam em um `.d.ts`:

```ts
interface ImportMetaEnv {
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

Isto só **descreve**: não confere que a variável foi definida. Este trecho não foi executado. E o mais importante: o valor é **escrito dentro do JavaScript** enviado a todos.

> [!atencao] Segredo não vai para o navegador
>
> Nenhum tipo impede alguém de ler uma chave no código da página. Senhas e chaves ficam no servidor, e a página pede a ele.
