> [!definicao]
>
> Um **teste de carga** finge muitos clientes ao mesmo tempo e anota quanto cada um esperou. Aqui são 50, cada um pedindo de novo assim que recebe a resposta.

> [!analogia] O café na garrafa
>
> Na copa do escritório, passar um café por pessoa faz fila até o corredor. Com a **garrafa térmica**, passa-se um a cada tanto, e todos se servem na hora. A garrafa não faz café melhor. Ela evita fazer o mesmo café cinquenta vezes.

```animacao
garrafa-termica-api-tempo
```

## A versão comum

```ts ferramentas/ingenua.ts
import { createServer } from 'node:http'
import { promisify } from 'node:util'
import { brotliCompress } from 'node:zlib'

const comprimir = promisify(brotliCompress)
const estacoes = Array.from({ length: 40 }, (_, i) => `e${String(i + 1).padStart(2, '0')}`)

/** A versão que nasce numa tarde: pergunta a todas, junta, comprime e responde. */
createServer(async (_req, res) => {
  try {
    const leituras = await Promise.all(
      estacoes.map(async (estacao) => {
        const resposta = await fetch(`http://127.0.0.1:8095/${estacao}`)
        if (!resposta.ok) throw new Error(`${estacao}: ${resposta.status}`)
        return { estacao, ...((await resposta.json()) as object) }
      }),
    )
    const corpo = await comprimir(JSON.stringify({ leituras }))
    res.writeHead(200, { 'content-type': 'application/json', 'content-encoding': 'br' }).end(corpo)
  } catch (erro) {
    res.writeHead(500).end(String(erro))
  }
}).listen(8085, '127.0.0.1', () => console.log('pronta'))
```

É um código razoável. Pergunta às quarenta em paralelo, comprime e trata o erro. Faltam o prazo, a memória e a tolerância.

## O cronômetro

```ts ferramentas/carga.ts
import { type ChildProcess, spawn } from 'node:child_process'
import { once } from 'node:events'
import { Agent, get, type IncomingMessage } from 'node:http'

const CLIENTES = 50
const SEGUNDOS = 8
const raiz = `${import.meta.dirname}/..`

async function ligar(arquivo: string, env: Record<string, string> = {}): Promise<ChildProcess> {
  const filho = spawn(process.execPath, [arquivo], { cwd: raiz, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'inherit'] })
  await once(filho.stdout!, 'data')
  return filho
}

/** Um pedido. Quem não responde em 5 segundos conta como falha, como faria uma pessoa. */
function pedir(agent: Agent, etag: string) {
  return new Promise<{ status: number; bytes: number; etag: string }>((resolve) => {
    const falhou = () => resolve({ status: 0, bytes: 0, etag: '' })
    const headers = { 'accept-encoding': 'br', ...(etag && { 'if-none-match': etag }) }
    const req = get('http://127.0.0.1:8085/v1/tempo', { agent, headers, signal: AbortSignal.timeout(5000) }, (res: IncomingMessage) => {
      let bytes = 0
      res.on('data', (p: Buffer) => (bytes += p.length))
      res.on('end', () => resolve({ status: res.statusCode!, bytes, etag: String(res.headers.etag ?? '') }))
      res.on('error', falhou)
    })
    req.on('error', falhou)
  })
}

async function medir(guardaSelo: boolean) {
  const agent = new Agent({ keepAlive: true, maxSockets: CLIENTES })
  const tempos: number[] = []
  let [falhas, bytes] = [0, 0]
  const fim = performance.now() + SEGUNDOS * 1000
  await Promise.all(
    Array.from({ length: CLIENTES }, async () => {
      let etag = ''
      while (performance.now() < fim) {
        const inicio = performance.now()
        const r = await pedir(agent, etag)
        tempos.push(performance.now() - inicio)
        if (r.status === 200 || r.status === 304) bytes += r.bytes
        else falhas++
        if (guardaSelo) etag = r.etag
      }
    }),
  )
  agent.destroy()
  tempos.sort((a, b) => a - b)
  const ate = (parte: number) => Math.round(tempos[Math.floor((tempos.length - 1) * parte)]! * 10) / 10
  const boas = tempos.length - falhas
  return {
    'respostas/s': Math.round(boas / SEGUNDOS),
    'falhas (%)': Math.round((falhas / tempos.length) * 100),
    'metade até (ms)': ate(0.5),
    '99% até (ms)': ate(0.99),
    'bytes por resposta': Math.round(bytes / Math.max(1, boas)),
  }
}

for (const problemas of ['não', 'sim']) {
  const tabela: Record<string, unknown> = {}
  for (const [nome, arquivo, guardaSelo] of [
    ['ingênua', 'ferramentas/ingenua.ts', false],
    ['nossa', 'src/main.ts', false],
    ['nossa, cliente com selo', 'src/main.ts', true],
  ] as const) {
    const estacoes = await ligar('ferramentas/estacoes-falsas.ts', { PROBLEMAS: problemas })
    const servidor = await ligar(arquivo, { POR_SEGUNDO: '1000000' })
    const resultado = await medir(guardaSelo)
    servidor.kill('SIGKILL')
    const [conta] = await Promise.all([once(estacoes.stdout!, 'data'), estacoes.kill('SIGTERM')])
    tabela[nome] = { ...resultado, 'pedidos às estações': Number(String(conta).trim()) }
  }
  console.log(problemas === 'sim' ? '\nCom uma estação muda, uma quebrada e duas instáveis' : '\nCom as 40 estações boas')
  console.table(tabela)
}
```

As estações, o servidor e os clientes são três programas separados, para um não roubar o tempo do outro. Quem espera mais de 5 segundos conta como falha.

```bash
npm run carga
```

## Com as estações boas

Terceira de três rodadas, com Node 26 num computador de 16 processadores lógicos. As estações falsas demoram entre 25 e 220 milissegundos.

| Versão | Respostas/s | Metade até | 99% até | Bytes por resposta | Perguntas às estações |
| --- | --- | --- | --- | --- | --- |
| Comum | 211 | 230,1 ms | 526,1 ms | 302 | 67.360 |
| Nossa | 29.931 | 1,4 ms | 5,4 ms | 356 | 40 |
| Nossa, cliente com selo | 33.718 | 1,3 ms | 3,7 ms | 0 | 40 |

**A comum tem a velocidade da estação mais lenta.** Nenhuma otimização de código mudaria isso. Só deixar de perguntar muda.

**67 mil perguntas viraram 40.** Esse é o número que interessa ao dono das estações. A versão comum, com cinquenta clientes, é quase um ataque.

**O 304 quase não acelerou.** Numa das três rodadas ele foi até mais lento. O corpo já tinha 356 bytes. Ganhamos banda, e pouco mais.

## Com quatro estações ruins

Uma muda, uma quebrada e duas que falham uma vez sim, outra não:

| Versão | Respostas/s | Falhas | Metade até | 99% até |
| --- | --- | --- | --- | --- |
| Comum | 0 | 100% | 241,5 ms | 1.178,5 ms |
| Nossa | 11.033 | 0% | 3,0 ms | 8,7 ms |
| Nossa, cliente com selo | 13.520 | 0% | 2,6 ms | 6,3 ms |

A comum não deu **nenhuma** resposta boa. Uma estação quebrada entre quarenta derruba as outras 39.

A nossa caiu para pouco mais de um terço da velocidade, e vale entender. Nos primeiros dois segundos, todo pedido espera a estação muda, até o terceiro silêncio abrir o disjuntor. Num teste de oito segundos, isso pesa. Depois, cada pedido ainda esbarra em duas recusas. Medimos à parte: montar o painel passa de 7 para 17 milionésimos de segundo.

Uma saída seria guardar também a **falha** por alguns segundos. Ficou para os desafios.

## Entregar

Não há construção nem `npm install`: o Node apaga os tipos e roda.

```dockerfile Dockerfile
FROM node:26-slim
WORKDIR /app
COPY package.json ./
COPY src ./src
ENV NODE_ENV=production ENDERECO=0.0.0.0
USER node
EXPOSE 8085
CMD ["node", "src/main.ts"]
```

Não executamos este contêiner aqui. O servidor foi testado direto no Node.

- [ ] `npm run conferir` e `npm test` sem falhas
- [ ] Endereço das estações em `FONTE`, e a lista real em `ESTACOES`
- [ ] HTTPS terminado no proxy da frente
- [ ] Endereço do cliente lido do proxy, e só dele
- [ ] CDN testada com `Vary: Accept`
- [ ] Alerta para `faltando` acima do normal e para 503
- [ ] Limite de fichas ajustado ao maior cliente honesto
- [ ] Relógio do servidor sincronizado

## O que ficou de fora

- **Previsão do tempo.** A API conta o que foi medido, e não o que vai acontecer.
- **Histórico.** Só a última leitura fica guardada. Um gráfico da semana pediria um banco de dados.
- **HTTP/2 e HTTP/3.** O proxy da frente cuida disso melhor, e o código não muda.

## Para ir além

1. **Guardar a falha.** Faça `Consulta` lembrar por cinco segundos que uma estação falhou, sem perguntar de novo. Rode a carga e veja quanto da velocidade volta.
2. **Dois idiomas.** Leia o `Accept-Language` com a mesma função `escolher` e responda o HTML em inglês. Não esqueça do `Vary`.
3. **Aviso em vez de pergunta.** Crie `/v1/tempo/avisos`, que mantém a conexão aberta e manda cada leitura nova, com Server-Sent Events. O que acontece com o limite de pedidos juntos?

> [!nao] Medir com o limite de fichas ligado
>
> Na primeira tentativa de medir qualquer API protegida, quase tudo volta 429, e o número parece ótimo, porque recusar é rápido. Olhe sempre a coluna de falhas antes da de velocidade.

> [!atencao] Trinta mil por segundo aqui
>
> Clientes e servidor dividiam a mesma máquina, sem internet no meio. Use a **diferença** entre as linhas, e não o número sozinho.
