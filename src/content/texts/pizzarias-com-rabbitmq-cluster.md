> [!definicao]
>
> Uma **fila quorum** existe em várias máquinas ao mesmo tempo. Uma delas é a líder, e as outras copiam. **Quorum** é a maioria: com três cópias, bastam duas de acordo. Se a líder cai, as outras escolhem uma nova.

> [!analogia] As três cópias do contrato
>
> O contrato fica com o vendedor, com o comprador e com o cartório. Pegou fogo no cartório? As outras duas **batem**, e o negócio vale. Mas se só uma pessoa aparece com um papel, ninguém aceita: falta a segunda para confirmar.

```animacao
tres-copias-do-contrato-rabbitmq
```

## A configuração

```text rabbitmq.conf
# As três máquinas se procuram ao ligar.
cluster_formation.peer_discovery_backend = classic_config
cluster_formation.classic_config.nodes.1 = rabbit@coelho1
cluster_formation.classic_config.nodes.2 = rabbit@coelho2
cluster_formation.classic_config.nodes.3 = rabbit@coelho3
# Se uma se separar das outras duas, ela para em vez de decidir sozinha.
cluster_partition_handling = pause_minority
default_user = pizzaria
default_pass = troque-esta
net_ticktime = 10 # descobre em segundos que uma vizinha sumiu; o padrão é 60
```

- **`pause_minority`**: um servidor isolado dos outros dois para de atender. É melhor do que aceitar pedidos que os outros nunca verão.
- **`net_ticktime`**: de quanto em quanto tempo uma máquina confere se a vizinha está viva.

## Os contêineres

```yaml compose.yaml
x-coelho: &coelho
  image: rabbitmq:4-management-alpine
  environment: { RABBITMQ_ERLANG_COOKIE: troque-este-segredo } # o mesmo nas três: é a senha entre elas
  volumes: ["./rabbitmq.conf:/etc/rabbitmq/conf.d/20-pizzaria.conf:ro"]
  networks: { default: { aliases: [coelho] } } # um nome só para as três
  mem_limit: 512m
  stop_grace_period: 60s
  healthcheck:
    test: rabbitmq-diagnostics -q check_running
    interval: 5s
    timeout: 15s
    retries: 30

x-programa: &programa
  build: .
  restart: unless-stopped
  stop_grace_period: 30s
  # As filas nascem com uma cópia em cada máquina, e por isso as três precisam estar de pé.
  depends_on:
    coelho1: { condition: service_healthy }
    coelho2: { condition: service_healthy }
    coelho3: { condition: service_healthy }

x-ambiente: &ambiente
  RABBIT_URL: amqp://pizzaria:troque-esta@coelho:5672
  ARQUIVO: /dados/caderno.db

services:
  coelho1: { <<: *coelho, hostname: coelho1 }
  coelho2: { <<: *coelho, hostname: coelho2 }
  coelho3: { <<: *coelho, hostname: coelho3 }

  central:
    <<: *programa
    ports: ["127.0.0.1:3000:3000"]
    environment: { <<: *ambiente, BAIRROS: '{"centro":["centro","praia"],"orla":["praia","centro"]}' }
    volumes: ["central:/dados"]
  caixa:
    <<: *programa
    command: node src/caixa.ts
    environment: { <<: *ambiente, BANCO_URL: "http://vizinhos:4000" }
    volumes: ["caixa:/dados"]
  loja-centro:
    <<: *programa
    command: node src/loja.ts
    environment: { <<: *ambiente, LOJA: centro }
    volumes: ["centro:/dados"]
  loja-praia:
    <<: *programa
    command: node src/loja.ts
    environment: { <<: *ambiente, LOJA: praia }
    volumes: ["praia:/dados"]

  vizinhos: # só para experimentar em casa
    image: node:24-alpine
    command: node /vizinhos.ts
    volumes: ["./testes/vizinhos.ts:/vizinhos.ts:ro"]

volumes: { central: , caixa: , centro: , praia: }
```

- **`aliases: [coelho]`** dá um nome só aos três. Quem perde a conexão chama `coelho` de novo e cai em um dos que estão de pé.
- **`depends_on` espera os três.** Uma fila quorum criada com uma máquina ligada nasce com **uma cópia**, e continua com uma depois.
- **Cada serviço tem o próprio volume.** O caderno é dele, e de mais ninguém.

```dockerfile Dockerfile
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY src ./src
RUN mkdir /dados && chown node /dados
USER node
CMD ["node", "src/central.ts"]
```

```text .dockerignore
node_modules
carga
testes
```

## Os programas

```ts src/ajustes.ts
import type { Comum } from './montar.ts'

export function pedir(nome: string) {
  const valor = process.env[nome]
  if (!valor) throw new Error(`Defina ${nome}`)
  return valor
}
export const comum = (): Comum => ({
  url: pedir('RABBIT_URL'),
  arquivo: pedir('ARQUIVO'),
  prazos: { curto: Number(process.env.PRAZO_CURTO ?? 10_000), longo: Number(process.env.PRAZO_LONGO ?? 300_000) },
})
export function aoEncerrar(nome: string, desligar: () => Promise<unknown>) {
  console.log(`${nome}: a postos`)
  for (const sinal of ['SIGTERM', 'SIGINT'] as const)
    process.once(sinal, async () => {
      await desligar()
      console.log(`${nome}: encerrado`)
    })
}
```

```ts src/central.ts
import { aoEncerrar, comum, pedir } from './ajustes.ts'
import { ligarCentral } from './montar.ts'

const { servidor, desligar } = await ligarCentral(comum(), JSON.parse(pedir('BAIRROS')))
servidor.listen(Number(process.env.PORT ?? 3000))
aoEncerrar('Central', async () => {
  await new Promise((pronto) => servidor.close(pronto))
  await desligar()
})
```

```ts src/caixa.ts
import { aoEncerrar, comum, pedir } from './ajustes.ts'
import { ligarCaixa } from './montar.ts'

const { desligar } = await ligarCaixa(comum(), pedir('BANCO_URL'))
aoEncerrar('Caixa', desligar)
```

```ts src/loja.ts
import { aoEncerrar, comum, pedir } from './ajustes.ts'
import { ligarLoja } from './montar.ts'

const nome = pedir('LOJA')
const { desligar } = await ligarLoja(comum(), nome, { vagas: Number(process.env.VAGAS ?? 6), fornos: Number(process.env.FORNOS ?? 2), assarMs: Number(process.env.ASSAR_MS ?? 3_000) })
aoEncerrar(`Loja ${nome}`, desligar)
```

Uma loja nova é o mesmo programa com outro `LOJA`. Ela cria as próprias filas ao ligar.

## Derrubar um servidor

Cada loja tem 6 vagas, 2 fornos e assa em 3 segundos. Mandamos 10 pedidos e, dois segundos depois, `docker kill` em um dos três:

| | Tempo até os 10 ficarem prontos |
| --- | --- |
| Nenhuma queda | 8 s |
| Queda do servidor 1 | 8 s |
| Queda do servidor 2 | 7 s |

Depois, repetimos por 15 vezes, revezando o servidor, com pedidos entrando antes e logo após cada queda. Foram 60 pedidos, e os **60 terminaram prontos**. Entre os que chegavam depois da queda, a maioria levou 3 segundos, que é o tempo de assar. O pior levou 7.

### O que só apareceu derrubando

1. Na primeira tentativa, dois pedidos ficaram **mais de um minuto** parados. As máquinas que sobraram demoravam a aceitar que a vizinha tinha sumido, porque o `net_ticktime` padrão é de 60 segundos. Com 10, isso não se repetiu.
2. Em outra rodada, um pedido ficou parado e não descobrimos a causa exata. Relendo o correio, achamos dois pontos sem recuperação: um recibo que não vem e uma leitura cancelada. Os dois estão no código do [artigo anterior](/conceitos/pizzarias-com-rabbitmq-recibos), e as 15 quedas acima foram feitas com ele.

### A fila comum, para comparar

Pusemos 100 mensagens em uma fila quorum e 100 em uma *classic*, que mora em uma máquina só. Com essa máquina desligada, a quorum seguiu com as 100. A outra **sumiu da lista**. Quando a máquina voltou, as 100 da classic reapareceram, porque estavam no disco. Nesse meio-tempo, ninguém conseguia lê-las.

> [!nao] Duas máquinas para "ter reserva"
>
> Com duas cópias, a maioria são duas. Se uma cai, a outra **para**. Você pagou o dobro e continua podendo perder zero. Comece com três.

> [!atencao] Três contêineres no mesmo computador
>
> Isto treina o comportamento, e não protege de nada: se o computador desligar, vão os três. Em produção, eles ficam em máquinas diferentes, de preferência em prédios diferentes da mesma região. E o recibo passa a esperar a rede entre eles.
