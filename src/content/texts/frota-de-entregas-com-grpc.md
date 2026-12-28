> [!definicao]
>
> Uma **frota de entregas** tem gente na rua, alguém que distribui os pedidos e alguém que olha o mapa. Aqui, cada papel é um programa. Eles se falam por **gRPC**: um jeito de chamar funções de outro computador, com um contrato escrito que os dois lados seguem.

> [!analogia] A central de rádio-táxi
>
> A atendente ouve todos os carros pelo rádio: “carro 7, na praça”. Chega um pedido. Ela pergunta ao colega do mapa quanto tempo leva, escolhe o carro mais próximo e avisa **pela mesma linha** em que ele fala. Se o colega do mapa saiu para o café, ela não deixa o cliente esperando: “uns vinte minutos”.

```animacao
central-de-taxi-grpc
```

## Quem é quem

```ramos
Quem fala com a central
rotas | calcula o tempo de um caminho
rotas | não conhece ninguém
entregador | manda posições
entregador | recebe entregas
painel | assiste ao mapa
pedir | chama e espera a resposta
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Contrato que quebra | O aplicativo antigo para de funcionar na rua | Um programa compara as versões e acusa |
| Espera sem fim | As rotas travam, e a central trava junto | Prazo em toda chamada, e um palpite no lugar |
| Pedido repetido | A resposta se perde, o pedido volta, saem duas motos | Uma chave por pedido |
| Queda da central | O trajeto feito sem rede some | Posições numeradas, reenviadas até a confirmação |
| Tela lenta | O painel vê a moto onde ela estava há um minuto | Só a última posição de cada um é enviada |

## As pastas

```arvore
frota/
├── package.json
├── tsconfig.json
├── proto/frota/v1/
│   └── frota.proto  # o contrato de hoje
├── contrato/
│   └── frota-inicial.proto  # o primeiro, congelado
├── src/
│   ├── dominio/  # cidade, frota e painel, sem gRPC
│   ├── gerado/  # tipos feitos a partir do contrato
│   ├── contrato.ts
│   ├── rotas.ts
│   ├── central.ts
│   ├── entregador.ts
│   └── iniciar.ts
├── ferramentas/
├── testes/
└── medir/
```

## Preparar

```json package.json
{
  "name": "frota",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "gerar": "proto-loader-gen-types --longs=Number --enums=String --oneofs --defaults --grpcLib=@grpc/grpc-js --targetFileExtension=.ts --importFileExtension=.ts --outDir=src/gerado proto/frota/v1/frota.proto",
    "contrato": "node ferramentas/compativel.ts contrato/frota-inicial.proto proto/frota/v1/frota.proto",
    "rotas": "node src/iniciar.ts rotas",
    "central": "node src/iniciar.ts central",
    "entregador": "node src/iniciar.ts entregador",
    "pedir": "node src/iniciar.ts pedir",
    "tipos": "npm run gerar && tsc --noEmit",
    "test": "npm run contrato && node --test testes/*.test.ts",
    "medir": "node medir/medir.ts && node medir/desistencia.ts"
  },
  "dependencies": {
    "@grpc/grpc-js": "^1.14.7",
    "@grpc/proto-loader": "^0.8.1"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "protobufjs": "^7.5.4",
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
import { setInterval as cada } from 'node:timers/promises'
import { abrirCentral } from './central.ts'
import { ligar } from './contrato.ts'
import { esquina } from './dominio/cidade.ts'
import { criarEntregador } from './entregador.ts'
import { abrirRotas } from './rotas.ts'

const [papel, nome = 'moto-1'] = process.argv.slice(2)
const rotas = process.env.ROTAS ?? '127.0.0.1:5101'
const central = process.env.CENTRAL ?? '127.0.0.1:5102'
const portaDe = (endereco: string) => Number(endereco.split(':').at(-1))

if (papel === 'rotas' || papel === 'central') {
  const servico = papel === 'rotas' ? await abrirRotas(portaDe(rotas)) : await abrirCentral({ porta: portaDe(central), rotas })
  console.log(`${papel} atende na porta ${servico.porta}`)
  for (const sinal of ['SIGINT', 'SIGTERM'] as const) process.once(sinal, () => servico.fechar())
} else if (papel === 'entregador') {
  const entregador = criarEntregador(central, nome, (e) => console.log(`nova entrega ${e.id}, ${Math.round(e.segundos / 60)} minutos${e.palpite ? ' (palpite)' : ''}`))
  let passo = 0
  for await (const _ of cada(1000)) entregador.andar(esquina(100 + passo++, 100), 80)
} else if (papel === 'pedir') {
  const cliente = ligar.despacho(central)
  const pedido = { chave: nome, retirada: esquina(110, 120), destino: esquina(200, 230) }
  cliente.atribuir(pedido, { deadline: Date.now() + 2000 }, (erro, resposta) => {
    console.log(erro ? `não deu: ${erro.details}` : `${resposta!.entregadorId} busca, e o caminho leva ${Math.round(resposta!.entrega!.segundos / 60)} minutos`)
    cliente.close()
  })
} else console.log('use: rotas, central, entregador [nome] ou pedir [chave]')
```

Cada linha abaixo vai num terminal:

```bash
npm install && npm run gerar
npm run rotas
npm run central
npm run entregador
npm run pedir -- pedido-1
```

```text nos dois últimos terminais
nova entrega addb0c5a-c352-41af-a7fa-a151c765d072, 25 minutos
moto-1 busca, e o caminho leva 25 minutos
```

Pare o serviço de rotas, chame outro entregador com `npm run entregador -- moto-2` e faça um segundo pedido. A resposta vem com um palpite.
