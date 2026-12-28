> [!definicao]
>
> O projeto é uma **API**: um servidor que responde a programas, e não só a pessoas. Ele junta as medições de quarenta estações meteorológicas e as entrega por **HTTP**, a língua em que navegadores e servidores conversam.

> [!analogia] A banca de jornal
>
> O jornaleiro não liga para o repórter a cada freguês. Ele compra uma pilha de manhã e **vende dela o dia todo**. A data está impressa na capa, então ninguém leva jornal de ontem achando que é de hoje.

```animacao
banca-de-jornal-api-tempo
```

## O que o projeto faz

- `GET /v1/tempo` devolve todas as estações.
- `GET /v1/tempo/e07` devolve uma.
- `GET /v1/tempo?estacoes=e01,e02` devolve as escolhidas.
- O mesmo endereço responde em JSON, em planilha CSV ou em página HTML.
- `GET /saude` diz se o servidor está de pé.

## Os perigos

| Perigo | Solução no projeto |
| --- | --- |
| Uma estação muda prende a resposta de todas | Prazo por pedido e resposta parcial, com a lista do que faltou |
| A leitura guardada vence e cem clientes perguntam juntos | Uma conversa só por estação, dividida entre todos |
| Um dado velho passa por novo | Idade no cabeçalho e aviso no corpo |
| Alguém pede planilha e recebe do cache a página de outra pessoa | `Vary` e um selo para cada formato |
| Um cliente com defeito faz mil pedidos por segundo | Balde de fichas por cliente e limite de pedidos juntos |

## As camadas

```ramos
Quem conhece quem
http | endereços, cabeçalhos, formatos
http | chama a aplicação
aplicacao | cache, prazo e resposta parcial
aplicacao | conhece só o contrato Fonte
infra | fala com as estações
infra | cumpre o contrato Fonte
dominio | leitura válida e prazos
dominio | não importa ninguém
```

```arvore
api-do-tempo/
  package.json
  tsconfig.json
  Dockerfile
  src/
    dominio/
      leitura.ts # o que é uma leitura válida
    aplicacao/
      consulta.ts # a gaveta de leituras
      painel.ts # várias estações, com prazo
    infra/
      estacoes.ts # conversa com as estações
      disjuntor.ts # para de insistir
      recentes.ts # mapa com lotação
    http/
      negociacao.ts # lê o cabeçalho Accept
      formatos.ts # JSON, CSV e HTML
      representacao.ts # selo, compressão, cache
      limites.ts # fichas por cliente
      servidor.ts # junta o HTTP
    main.ts # monta tudo
  ferramentas/
    estacoes-falsas.ts
    ingenua.ts # a versão comum
    carga.ts # cronômetro
  testes/
    gaveta.test.ts
    partes.test.ts
    api.test.ts
```

## A regra que não depende de rede

Sensor quebrado manda 999 graus. A camada mais interna decide o que é uma leitura possível e até quando ela serve:

```ts src/dominio/leitura.ts
export interface Leitura {
  estacao: string
  temperatura: number // graus Celsius
  umidade: number // de 0 a 100
  vento: number // km/h
  medidaEm: string // hora em que o sensor mediu, em ISO 8601
}

const entre = (n: unknown, min: number, max: number): n is number => typeof n === 'number' && n >= min && n <= max

/** Sensor quebrado manda 999 graus. Aqui a leitura é conferida antes de entrar no programa. */
export function lerLeitura(estacao: string, dado: unknown): Leitura {
  const { temperatura, umidade, vento, medidaEm } = (dado ?? {}) as Record<string, unknown>
  if (!entre(temperatura, -60, 60) || !entre(umidade, 0, 100) || !entre(vento, 0, 400)) throw new Error('leitura impossível')
  if (typeof medidaEm !== 'string' || Number.isNaN(Date.parse(medidaEm))) throw new Error('leitura sem hora')
  return { estacao, temperatura, umidade, vento, medidaEm: new Date(medidaEm).toISOString() }
}

export type Frescor = 'fresca' | 'morna' | 'emergencia' | 'vencida'

/** Limites em segundos. Os mesmos números vão para o cabeçalho Cache-Control. */
export const PRAZOS = { fresca: 60, morna: 120, emergencia: 3600 }

export function frescorDe(idade: number): Frescor {
  if (idade < PRAZOS.fresca) return 'fresca'
  if (idade < PRAZOS.fresca + PRAZOS.morna) return 'morna'
  return idade < PRAZOS.emergencia ? 'emergencia' : 'vencida'
}
```

Para onde olhar:

- **`dado: unknown`** obriga a conferir antes de usar. O que vem de fora do programa ainda não tem tipo nenhum.
- **`frescorDe`** dá nome às fases da vida de uma leitura. O resto do projeto fala em "morna" e "emergência", e não em números soltos.
- **`PRAZOS`** é usado também no cabeçalho HTTP. Se o número mudar, o servidor e os clientes mudam juntos.

## Montar

Só um arquivo conhece todas as peças:

```ts src/main.ts
import { Consulta } from './aplicacao/consulta.ts'
import { criarServidor } from './http/servidor.ts'
import { LimitePorCliente } from './http/limites.ts'
import { EstacoesHttp } from './infra/estacoes.ts'

const { PORTA = '8085', ENDERECO = '127.0.0.1', FONTE = 'http://127.0.0.1:8095', ESTACOES = '', POR_SEGUNDO = '10' } = process.env

const nomes = ESTACOES ? ESTACOES.split(',') : Array.from({ length: 40 }, (_, i) => `e${String(i + 1).padStart(2, '0')}`)
const servidor = criarServidor({
  consulta: new Consulta(new EstacoesHttp(FONTE)),
  estacoes: nomes,
  limite: new LimitePorCliente({ porSegundo: Number(POR_SEGUNDO), lotacao: Number(POR_SEGUNDO) * 3 }),
})

servidor.listen(Number(PORTA), ENDERECO, () => console.log(`API do tempo em http://${ENDERECO}:${PORTA}/v1/tempo`))

process.once('SIGTERM', () => {
  servidor.close(() => process.exit(0)) // para de aceitar e termina o que começou
  setTimeout(() => process.exit(1), 10_000).unref()
})
```

```json package.json
{
  "name": "api-do-tempo",
  "private": true,
  "type": "module",
  "engines": { "node": ">=26" },
  "scripts": {
    "conferir": "tsc",
    "estacoes": "node ferramentas/estacoes-falsas.ts",
    "start": "node src/main.ts",
    "test": "node --test testes/*.test.ts",
    "carga": "node ferramentas/carga.ts"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "typescript": "^7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src", "testes", "ferramentas"]
}
```

## Rodar

Em dois terminais:

```bash
npm run estacoes
npm start
```

```bash
curl -i http://127.0.0.1:8085/v1/tempo/e01
```

```text
HTTP/1.1 200 OK
age: 2
cache-control: public, max-age=60, stale-while-revalidate=120, stale-if-error=3600
cache-status: tempo; hit; ttl=58
etag: "aAM7wwx9AXWbsGwH_B31GT"
vary: Accept, Accept-Encoding
content-type: application/json; charset=utf-8

{"completo":true,"leituras":[{"estacao":"e01","temperatura":16,"umidade":41,"vento":1,"medidaEm":"2026-12-28T09:35:00.000Z","antiga":false}],"faltando":[]}
```

Cortamos alguns cabeçalhos. Os que ficaram têm, cada um, um pedaço deste módulo.

> [!nao] Começar pelo framework
>
> Um framework resolve rotas e pouco mais que isso. Prazo, cache e honestidade com dado velho continuam sendo decisões suas, com ou sem ele.

> [!atencao] Vale fazer sem biblioteca?
>
> Aqui sim, porque o assunto é o HTTP. Num trabalho real, use o framework da equipe e leve as ideias: quase tudo deste projeto cabe dentro dele.
