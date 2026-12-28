> [!definicao]
>
> Um **quadro branco compartilhado** é uma folha na tela em que várias pessoas desenham juntas, cada uma no seu computador. Aqui ele é feito com **WebSocket**, uma ligação que fica aberta e fala nos dois sentidos, sem biblioteca de colaboração.

> [!analogia] A toalha de papel
>
> Numa cantina, a mesa tem toalha de papel e giz de cera. Oito crianças desenham **ao mesmo tempo**. Uma vai ao banheiro e volta: o desenho dela está lá, e ela vê o que os outros fizeram. Ninguém pediu licença, ninguém esperou a vez. É isso que queremos, com cada criança numa casa diferente.

```animacao
toalha-de-papel-websocket
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Conflito | Ana apaga o traço que Bia ainda está riscando | O servidor dá a ordem, e uma regra decide |
| Queda | O traço feito no túnel some, ou aparece duas vezes | Tudo é numerado e só sai da lista quando volta confirmado |
| Gente demais | Cada ponto de cada um vai para todos: a conta explode | Uma remessa por batida, em bytes |
| Cliente lento | O servidor guarda na memória o que ele não leu | Quem está entupido fica com um marcador, e não com uma fila |
| Quem envia sem parar | Um só ocupa o servidor de todos | O servidor para de escutar aquela linha por um instante |

## As pastas

```arvore
quadro-branco/
├── package.json
├── tsconfig.json
├── publico/
│   └── index.html
├── src/
│   ├── nucleo/  # mensagens e desenho, usados dos dois lados
│   ├── cliente/  # a conversa e a tela
│   └── servidor/  # a sala, o diário e os freios
├── testes/
└── medir/
```

A pasta `nucleo/` roda no navegador **e** no servidor. Os dois precisam entender as mensagens e o desenho exatamente do mesmo jeito.

## Preparar

```json package.json
{
  "name": "quadro-branco",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "construir": "esbuild src/cliente/pagina.ts --bundle --minify --format=esm --outfile=publico/pagina.js",
    "iniciar": "npm run construir && node src/servidor/iniciar.ts",
    "tipos": "tsc --noEmit",
    "test": "npm run construir && node --test testes/*.test.ts",
    "medir": "node medir/medir.ts"
  },
  "dependencies": {
    "ws": "^8.23.4"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "@types/ws": "^8.18.1",
    "esbuild": "^0.28.2",
    "playwright": "^1.66.1",
    "typescript": "^7.1.2"
  }
}
```

```json tsconfig.json
{
  "compilerOptions": {
    "target": "ES2024",
    "lib": ["ES2024", "DOM", "DOM.Iterable"],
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
  "include": ["src", "testes", "medir"]
}
```

```ts src/servidor/iniciar.ts
import { abrirServidor } from './servidor.ts'

const servidor = await abrirServidor({
  porta: Number(process.env.PORT ?? 4100),
  diario: process.env.DIARIO ?? 'quadro.diario',
  origens: process.env.ORIGENS?.split(',') ?? [],
})
console.log(`quadro aberto em ${servidor.endereco}`)
for (const sinal of ['SIGINT', 'SIGTERM'] as const) process.once(sinal, () => servidor.fechar())
```

```bash
npm install
npx playwright install chromium
npm run iniciar
```

Abra `http://127.0.0.1:4100/?nome=Ana` numa janela e `/?nome=Bia` em outra. Risque nas duas. Depois pare o servidor com Ctrl+C, continue desenhando e ligue de novo.

## Aonde queremos chegar

São 300 pessoas conectadas e 30 desenhando, com 60 pontos por segundo cada uma.

| Pergunta | Repassar cada ponto | Este projeto |
| --- | --- | --- |
| Mensagens que cada pessoa recebe por segundo | 1.158, e deveriam ser 1.800 | 30 |
| Dados por pessoa, por segundo | 76,3 KB | 12 KB |
| Processador do servidor | 101% de um núcleo | 8% |
| Demora até o traço aparecer, na metade dos casos | 2.252 ms | 32 ms |

> [!atencao] Por que não o Socket.IO?
>
> Ele cuida de reconectar, de salas e de confirmações, e é uma ótima escolha. Aqui usamos o WebSocket puro para **ver as peças**. O que ele não resolve sozinho é justamente o centro deste projeto: ordem, conflito e retomada sem perda. [A comparação](/conceitos/websocket-ou-socket-io) está em outro artigo.
