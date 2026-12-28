> [!definicao]
>
> **Desligar com calma** é avisar o programa e dar tempo para ele terminar. O sistema manda um sinal chamado `SIGTERM`. Quem o ignora é desligado à força, com a tarefa na mão.

> [!analogia] A troca de turno no hospital
>
> A enfermeira que sai não larga a bandeja no corredor. Ela **para de receber** pacientes novos, termina o que começou, passa o plantão e vai embora. E se ela desmaiar, a colega nota a falta e assume.

```animacao
troca-de-turno-bullmq
```

## Os dois programas

```ts src/ajustes.ts
import { readFileSync } from 'node:fs'
import type { Ajustes } from './montar.ts'

function pedir(nome: string) {
  const valor = process.env[nome]
  if (!valor) throw new Error(`Defina ${nome}`)
  return valor
}

export const ajustes = (): Ajustes => ({
  redis: pedir('REDIS_URL'),
  arquivo: pedir('ARQUIVO'),
  empresas: JSON.parse(pedir('EMPRESAS')),
  chave: readFileSync(pedir('CHAVE'), 'utf8'),
  secretaria: pedir('SECRETARIA_URL'),
  correio: pedir('CORREIO_URL'),
})
```

```ts src/site.ts
import { ajustes } from './ajustes.ts'
import { montarSite } from './montar.ts'

const { servidor, fechar } = montarSite(ajustes())
const porta = Number(process.env.PORT ?? 3000)
servidor.listen(porta, () => console.log(`Balcão aberto na porta ${porta}`))
for (const sinal of ['SIGTERM', 'SIGINT'] as const) process.once(sinal, fechar)
```

```ts src/operario.ts
import { ajustes } from './ajustes.ts'
import { montarOperarios } from './montar.ts'

const { desligar } = await montarOperarios(ajustes(), { porSegundo: Number(process.env.POR_SEGUNDO ?? 20), juntas: 20 })
console.log('Operários a postos')

for (const sinal of ['SIGTERM', 'SIGINT'] as const)
  process.once(sinal, async () => {
    console.log('Terminando o que está na mão')
    await desligar()
    console.log('Operários dispensados')
  })
```

Se faltar uma configuração, o programa para **ao ligar** e diz qual. É melhor do que descobrir na primeira nota.

## A base dos testes

```ts testes/base.ts
import { generateKeyPairSync, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { Redis } from 'ioredis'
import type { Plano } from '../src/dominio/nota.ts'
import { arquivoNoSqlite } from '../src/infra/arquivo-no-sqlite.ts'
import { montarOperarios, montarSite, type Ajustes } from '../src/montar.ts'
import { criarVizinhos } from './vizinhos.ts'

export const redis = process.env.REDIS_URL ?? 'redis://127.0.0.1:6379'
export const chaves = generateKeyPairSync('rsa', { modulusLength: 2048, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } })

/** Um mundo novo para cada teste: arquivo próprio, prefixo próprio no Redis e vizinhos próprios. */
export async function criarMundo(opcoes: Parameters<typeof criarVizinhos>[0] = {}) {
  const { servidor, estado } = criarVizinhos(opcoes)
  await once(servidor.listen(0, '127.0.0.1'), 'listening')
  const vizinhos = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
  const pasta = mkdtempSync(join(tmpdir(), 'fabrica-'))
  const empresas: Record<string, Plano> = { padaria: 'comum', farmacias: 'comum', livraria: 'ouro' }
  const ajustes: Ajustes = { redis, arquivo: join(pasta, 'fabrica.db'), empresas, chave: chaves.privateKey, secretaria: vizinhos, correio: vizinhos, prefixo: `teste-${randomUUID()}` }

  after(async () => {
    servidor.close()
    servidor.closeAllConnections()
    rmSync(pasta, { recursive: true })
    const cliente = new Redis(redis)
    for await (const chaves of cliente.scanStream({ match: `${ajustes.prefixo}*`, count: 1_000 })) if (chaves.length) await cliente.unlink(chaves)
    await cliente.quit()
  })
  return { ajustes, estado }
}

export const rascunhos = (quantas: number) =>
  Array.from({ length: quantas }, (_, i) => ({ cliente: String(10_000_000_000_000 + i), email: `c${i}@exemplo.com`, centavos: 1_000 + i }))

export async function ate(condicao: () => unknown, ms = 15_000) {
  const limite = Date.now() + ms
  while (!(await condicao())) {
    if (Date.now() > limite) throw new Error('Não aconteceu a tempo')
    await esperar(50)
  }
}

/** A fábrica inteira, com balcão e operários. */
export async function ligar(opcoes: Parameters<typeof criarMundo>[0] = {}, porSegundo = 1_000) {
  const mundo = await criarMundo(opcoes)
  const site = montarSite(mundo.ajustes)
  await once(site.servidor.listen(0, '127.0.0.1'), 'listening')
  const url = `http://127.0.0.1:${(site.servidor.address() as AddressInfo).port}`
  const operarios = await montarOperarios(mundo.ajustes, { porSegundo, juntas: 10 })
  const arquivo = arquivoNoSqlite(mundo.ajustes.arquivo, {})
  return {
    ...mundo, ...operarios, arquivo,
    mandar: (lote: string, empresa: string, notas: unknown) => fetch(`${url}/lotes/${lote}`, { method: 'PUT', body: JSON.stringify({ empresa, notas }) }),
    pedir: async (caminho: string, opcoes = {}) => (await fetch(url + caminho, opcoes)).json() as Promise<any>,
    async fim() {
      await operarios.desligar()
      await site.fechar()
      arquivo.fecharArquivo()
    },
  }
}
```

O `prefixo` sorteado separa os testes dentro do mesmo Redis, e cada um apaga só o que é seu. Nada é apagado no geral, porque o Redis de quem roda pode ter outras coisas.

```bash
npm test
```

```text
✔ um lote atravessa a fábrica: assina, autoriza, entrega e fecha
✔ o mesmo lote, mandado duas vezes, gera as notas uma vez
✔ a resposta se perde no caminho: tenta de novo e recebe o mesmo protocolo
✔ Secretaria fora do ar: a fila espera, e nenhuma nota gasta tentativa
✔ o limite é respeitado, some quantos operários houver
✔ a padaria não espera a rede de farmácias terminar
✔ a senha é a posição na fila da própria empresa, e o plano a encurta
✔ nota sem CNPJ completo barra o lote e diz a linha
✔ a esteira cai depois de o lote ser salvo: alguém recolhe mais tarde
✔ o Redis perde tudo no meio do lote: a esteira renasce do arquivo
✔ seis falhas: a nota vai para as mortas, e volta quando alguém manda
✔ o operário some com a nota na mão, e outro termina o serviço
✔ ao desligar, termina a nota que está na mão
```

## A imagem e os contêineres

```dockerfile Dockerfile
FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY src ./src
RUN mkdir /dados && chown node /dados
USER node
CMD ["node", "src/site.ts"]
```

```text .dockerignore
node_modules
carga
testes
*.pem
```

```yaml compose.yaml
services:
  redis:
    image: redis:8-alpine
    # noeviction: com a memória cheia, o Redis recusa tarefa nova em vez de apagar uma antiga
    command: redis-server --requirepass troque-esta --maxmemory 256mb --maxmemory-policy noeviction --appendonly yes
    volumes: ["fila:/data"]
    healthcheck:
      test: redis-cli -a troque-esta ping | grep PONG
      interval: 2s

  site:
    build: .
    ports: ["127.0.0.1:3000:3000"]
    environment: &ambiente
      REDIS_URL: redis://:troque-esta@redis:6379
      ARQUIVO: /dados/fabrica.db
      EMPRESAS: '{"padaria":"comum","farmacias":"comum","livraria":"ouro"}'
      CHAVE: /run/secrets/chave
      SECRETARIA_URL: http://vizinhos:4000
      CORREIO_URL: http://vizinhos:4000
      POR_SEGUNDO: 15
    volumes: &dados ["arquivo:/dados"]
    secrets: [chave]
    depends_on: &espera
      redis: { condition: service_healthy }

  operario:
    build: .
    command: node src/operario.ts
    environment: *ambiente
    volumes: *dados
    secrets: [chave]
    depends_on: *espera
    stop_grace_period: 30s # tempo para terminar a nota que está na mão
    restart: unless-stopped
    deploy: { replicas: 2 }

  vizinhos: # só para experimentar em casa
    image: node:24-alpine
    command: node /vizinhos.ts
    volumes: ["./testes/vizinhos.ts:/vizinhos.ts:ro"]

secrets:
  chave: { file: ./chave.pem }
volumes:
  fila:
  arquivo:
```

- **`appendonly yes`** faz o Redis anotar cada mudança no disco. Um reinício não esvazia a fila.
- **`stop_grace_period`** dá 30 segundos para o operário terminar. O padrão é 10.
- **`secrets`** entrega a chave como arquivo, e ela não aparece na lista de variáveis. O `.dockerignore` impede que vá parar dentro da imagem.

Para não escrever cem notas à mão, um gerador:

```ts testes/lote.ts
import { rascunhos } from './base.ts'

// Escreve um lote pronto para o curl: node testes/lote.ts padaria 5
const [empresa, quantas] = process.argv.slice(2)
console.log(JSON.stringify({ empresa, notas: rascunhos(Number(quantas)) }))
```

## Ver funcionando

```bash
docker rm -f fabrica-redis   # o Redis avulso do primeiro artigo não é mais preciso
openssl genrsa -out chave.pem 3072
docker compose up -d --build
node testes/lote.ts farmacias 300 | curl -X PUT localhost:3000/lotes/grande -d @-
node testes/lote.ts padaria 5 | curl -X PUT localhost:3000/lotes/pequeno -d @-
curl localhost:3000/lotes/pequeno
curl localhost:3000/lotes/grande
```

Dois segundos depois, a padaria estava pronta e a rede seguia:

```text
{"empresa":"padaria","fechado":true,"total":5,"entregues":5,"lote":"pequeno","recusadas":[]}
{"empresa":"farmacias","fechado":false,"total":300,"entregues":25,"lote":"grande","recusadas":[]}
```

### Derrubar tudo

Com o lote grande no meio, fizemos, em sequência:

1. `docker compose kill -s SIGUSR2 vizinhos`, que tira a Secretaria do ar, e de novo para devolver.
2. `docker kill` em um operário, sem aviso. Depois, ligamos de volta.
3. `docker stop` no outro. Ele escreveu "Terminando o que está na mão" e saiu com código 0.
4. `docker restart` no Redis.

O lote fechou com **300 entregues** e nenhuma nota morta.

## Antes de abrir a fábrica

- [ ] Senha do Redis trocada e guardada fora do `compose.yaml`, com TLS se sair da máquina
- [ ] Login no balcão: hoje quem disser "sou a padaria" é atendido como padaria
- [ ] `/filas` e `/mortas` fechadas para o público
- [ ] Cópia de segurança do arquivo de notas testada, incluindo a **volta**
- [ ] Alerta para qualquer `failed` maior que zero
- [ ] Alerta para a tarefa mais antiga esperando há mais de cinco minutos
- [ ] `POR_SEGUNDO` um pouco abaixo do limite combinado com o serviço

## Para ir além

1. **Cancelar um lote** com metade pronta: as pendentes saem da fila, e as autorizadas ganham uma tarefa de cancelamento na Secretaria.
2. **Outro banco**: troque o SQLite por PostgreSQL e ligue operários em duas máquinas. Os testes precisam passar sem mudar as regras.
3. **Aviso ao vivo**: use os eventos do BullMQ para mostrar a barra de progresso do lote no navegador.

> [!nao] Testar com uma fila de mentira
>
> Um vetor na memória não tem trava, prazo, limite nem queda. Quase tudo que pode dar errado aqui mora justamente no Redis. Suba um de verdade, que custa um segundo.

> [!atencao] O que ficou de fora
>
> Números de notas recusadas costumam precisar de uma baixa formal, e não fazemos isso. O Redis é um só: enquanto ele reinicia, os lotes são salvos e nada anda. E a assinatura usa uma chave única, quando cada empresa teria a sua.
