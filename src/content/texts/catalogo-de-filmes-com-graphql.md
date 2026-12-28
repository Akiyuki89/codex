> [!definicao]
>
> Este projeto é uma API de **catálogo de filmes**: títulos, diretoras, notas e críticas de leitores. Ela fala **GraphQL**, uma linguagem em que quem pede escreve a forma da resposta.

> [!analogia] O balconista da locadora
>
> Você chega à locadora e diz: “quero uma comédia, o nome de quem dirigiu e o que falaram dela”. O balconista bom volta **uma vez**, com tudo. O balconista novo vai ao fundo buscar o filme. Volta. Vai buscar o nome. Volta. Vai buscar cada opinião. A pergunta foi uma só. As viagens, não.

```animacao
balconista-da-locadora-graphql
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Idas ao banco | Um pedido vira centenas de consultas | Busca em lote, e um teste que conta |
| Consulta cara | Uma linha de texto pede três milhões de campos | O preço é calculado antes de executar |
| Página que pula | Chega um item novo e alguém some da lista | Cursor, com desempate |
| Dado de outra pessoa | O e-mail aparece dentro de uma crítica | Permissão no campo, e não na tela |
| Erro que fala demais | A mensagem mostra o nome da tabela | O detalhe fica no registro, com um código |

## As pastas

```arvore
catalogo/
├── package.json
├── tsconfig.json
├── cliente/  # as consultas do aplicativo
├── src/
│   ├── dominio/  # regras de crítica, permissão e página
│   ├── dados/  # banco, SQL e dados inventados
│   ├── api/  # schema, resolvedores, custo e servidor
│   └── iniciar.ts
├── ferramentas/
│   └── registrar.ts
├── testes/
└── medir/
```

## Preparar

```json package.json
{
  "name": "catalogo",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "registrar": "node ferramentas/registrar.ts",
    "iniciar": "npm run registrar && node src/iniciar.ts",
    "tipos": "tsc --noEmit",
    "test": "npm run registrar && node --test testes/*.test.ts",
    "medir": "node medir/medir.ts"
  },
  "dependencies": {
    "dataloader": "^2.2.3",
    "graphql": "^17.1.0"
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
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "types": ["node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src", "testes", "medir", "ferramentas"]
}
```

```ts src/iniciar.ts
import { existsSync, readFileSync } from 'node:fs'
import { criarExecutor } from './api/executar.ts'
import { abrirServidor } from './api/servidor.ts'
import { abrirBanco } from './dados/banco.ts'
import { criarRepositorio } from './dados/repositorio.ts'
import { semear } from './dados/semear.ts'

const arquivo = process.env.BANCO ?? 'catalogo.db'
const novo = !existsSync(arquivo)
const banco = abrirBanco(arquivo)
if (novo) semear(banco)

const repositorio = criarRepositorio(banco)
const conhecidas = JSON.parse(readFileSync('consultas.json', 'utf8')) as Record<string, string>
const executar = criarExecutor({ repositorio, conhecidas, aberto: process.env.ABERTO === 'sim' })
const servidor = await abrirServidor({ executar, repositorio, porta: Number(process.env.PORT ?? 4200) })
console.log(`catálogo em ${servidor.endereco}`)
for (const sinal of ['SIGINT', 'SIGTERM'] as const) process.once(sinal, async () => {
  await servidor.fechar()
  banco.db.close()
})
```

```bash
npm install
npm run registrar
ABERTO=sim npm run iniciar
```

Com `ABERTO=sim`, o servidor aceita qualquer consulta, bom para experimentar. Em outro terminal:

```bash
curl http://127.0.0.1:4200/graphql \
  -H 'content-type: application/json' -H 'authorization: Bearer sessao-7' \
  -d '{"query":"{ eu { nome email } filmes(first: 2) { edges { node { titulo nota diretor { nome } } } } }"}'
```

```json resposta
{
  "data": {
    "eu": { "nome": "Leitor 7", "email": "leitor7@exemplo.test" },
    "filmes": {
      "edges": [
        { "node": { "titulo": "Filme 494", "nota": 5.4, "diretor": { "nome": "Diretora 494" } } },
        { "node": { "titulo": "Filme 483", "nota": 5.4, "diretor": { "nome": "Diretora 483" } } }
      ]
    }
  }
}
```

## Aonde queremos chegar

| Pergunta | Primeira ideia | Este projeto |
| --- | --- | --- |
| Consultas ao banco na página inicial | 251 | 4 |
| Tempo, com o banco a 2 ms de distância | 58,9 ms | 8,7 ms |
| Página que começa no filme 90.000 | 1,2 ms | 0,1 ms |
| Tamanho do pedido | 385 letras | 73 |

> [!atencao] Por que não um framework?
>
> O Apollo Server e o GraphQL Yoga fazem o que está em `executar.ts` e `servidor.ts`, e muito mais. Num trabalho, comece por um deles. Aqui montamos à mão para ver **em que ordem** as defesas acontecem. As ideias são as mesmas lá.
