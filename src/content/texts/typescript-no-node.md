> [!definicao]
>
> O **Node** executa arquivos `.ts` sem nenhuma ferramenta a mais: ele **apaga** os tipos e roda o que sobra. Montar um projeto é combinar três coisas: um `tsconfig` que só deixe passar o que o Node aceita, os tipos do próprio Node e um comando de conferência.

> [!analogia] O ator que pula as rubricas
>
> O texto da peça tem falas e **rubricas**: "(entra pela esquerda)". O ator lê as falas e **pula** o que está entre parênteses. Funciona bem. Mas ele não avisa se uma rubrica está errada. Quem confere isso é o **diretor**, antes do espetáculo.

```animacao
ator-e-rubricas-ts
```

## Montar

```bash
npm init -y
npm install --save-dev typescript @types/node
```

```json package.json
{
  "type": "module",
  "private": true,
  "scripts": {
    "dev": "node --watch src/principal.ts",
    "tipos": "tsc",
    "teste": "node --test",
    "inicio": "node src/principal.ts"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "module": "nodenext",
    "types": ["node"],
    "lib": ["es2025"],
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

| Opção | Por quê, no Node |
| --- | --- |
| `module: nodenext` | Segue as regras de importação do Node |
| `types: ["node"]` | `process`, `Buffer` e companhia |
| `lib` sem `dom` | `document` e `window` não existem ali |
| `erasableSyntaxOnly` | Recusa `enum` e outras escritas que não se apagam |
| `verbatimModuleSyntax` | Exige `import type` |
| `allowImportingTsExtensions` | O Node pede a extensão de verdade |

## Um servidor pequeno

```ts src/caixas.ts
export interface Caixa {
  codigo: string
  peso: number
}

const caixas = new Map<string, Caixa>([['A1', { codigo: 'A1', peso: 4 }]])

export function buscar(codigo: string): Caixa | null {
  return caixas.get(codigo) ?? null
}
```

```ts src/servidor.ts
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { buscar } from './caixas.ts'

function responder(resposta: ServerResponse, status: number, corpo: unknown) {
  resposta.writeHead(status, { 'content-type': 'application/json' })
  resposta.end(JSON.stringify(corpo))
}

export function criarServidor() {
  return createServer((pedido: IncomingMessage, resposta) => {
    const codigo = pedido.url?.match(/^\/caixas\/(\w+)$/)?.[1]
    if (!codigo) return responder(resposta, 404, { erro: 'rota desconhecida' })

    const caixa = buscar(codigo)
    return caixa
      ? responder(resposta, 200, caixa)
      : responder(resposta, 404, { erro: `não há ${codigo}` })
  })
}
```

```ts src/principal.ts
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { criarServidor } from './servidor.ts'

const servidor = criarServidor().listen(0)
await once(servidor, 'listening')

const { port } = servidor.address() as AddressInfo

for (const caminho of ['/caixas/A1', '/caixas/Z9', '/motos']) {
  const resposta = await fetch(`http://localhost:${port}${caminho}`)
  console.log(caminho, resposta.status, await resposta.text())
}

servidor.close()
```

```bash
npm run tipos
npm run inicio
```

```text saída
/caixas/A1 200 {"codigo":"A1","peso":4}
/caixas/Z9 404 {"erro":"não há Z9"}
/motos 404 {"erro":"rota desconhecida"}
```

Nenhuma pasta `dist`, nenhum passo de construção. Em um programa de verdade, o `principal.ts` só abriria a porta; aqui ele faz três pedidos a si mesmo e fecha.

## Conferir o que o Node não confere

```ts
enum Zona {
  Norte,
}

console.log(buscar('A1').peso, Zona.Norte)
```

O resultado:

```text saída
src/errado.ts(3,6): error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.
src/errado.ts(7,13): error TS2531: Object is possibly 'null'.
```

O `tsc` pegou as duas coisas: o `null` esquecido e uma escrita que o Node recusaria ao rodar.

## Testes sem instalar nada

```ts src/caixas.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buscar } from './caixas.ts'

test('acha a caixa', () => {
  assert.equal(buscar('A1')?.peso, 4)
})

test('devolve null quando não há', () => {
  assert.equal(buscar('Z9'), null)
})
```

O resultado:

```text saída
✔ acha a caixa
✔ devolve null quando não há
ℹ pass 2
ℹ fail 0
```

## Em produção

| Caminho | Bom quando |
| --- | --- |
| Rodar o `.ts` direto | Serviço seu, com o Node atualizado |
| `tsc` e rodar `dist/*.js` | Quer o mesmo código em qualquer versão, ou usa `enum` |
| Empacotar com o esbuild | Funções na nuvem, em que o tamanho conta |
| Publicar no npm | Sempre `.js` e `.d.ts` |

Se for gerar JavaScript, troque `noEmit` por `outDir` e ligue `rewriteRelativeImportExtensions`: ele reescreve `./caixas.ts` como `./caixas.js` na saída.

**No servidor de testes**

```fluxo
npm ci | Instala as versões exatas
npm run tipos | Se falhar, para aqui
npm run teste | Depois dos tipos
Publica | O Node só apaga o que já foi conferido
```

> [!atencao] Sem o tsc, são só enfeites
>
> O esquecimento é comum: o servidor sobe, tudo funciona, e ninguém roda a conferência há semanas. Ponha `npm run tipos` no caminho obrigatório de toda mudança.
