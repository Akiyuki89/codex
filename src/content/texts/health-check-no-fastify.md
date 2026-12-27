> [!definicao]
>
> Uma **verificação de saúde** é uma rota que outro programa visita a cada poucos segundos para saber se o servidor está bem. Quem pergunta é o balanceador, o Kubernetes ou um serviço de monitoria. São duas perguntas diferentes: **está vivo?** e **está pronto?**

> [!analogia] O médico do atleta
>
> Antes da corrida, o médico faz duas perguntas. "O coração bate?" Se não, é caso de reanimação. "Dá para correr agora?" Um atleta com cãibra está bem vivo, e mesmo assim **não entra na pista**. Espera passar. Tratar cãibra com desfibrilador só piora.

```animacao
medico-do-atleta-fastify
```

## Duas rotas

```ts servidor.ts
import Fastify from 'fastify'

let bancoNoAr = true
const consultarBanco = async () => { if (!bancoNoAr) throw new Error('sem banco') }

const app = Fastify({ logger: true })

app.get('/vivo', { logLevel: 'warn' }, async () => ({ ok: true }))

app.get('/pronto', { logLevel: 'warn', handlerTimeout: 2000 }, async (request, reply) => {
  try {
    await consultarBanco() // na vida real: app.pg.query('SELECT 1')
    return { ok: true }
  } catch (erro) {
    request.log.warn({ err: erro }, 'fora do rodízio')
    return reply.code(503).send({ ok: false })
  }
})

app.post('/derrubar-banco', async () => { bancoNoAr = false; return 'feito' }) // só para o exemplo

await app.listen({ port: 3000 })
```

```bash
curl -w ' %{http_code}' http://localhost:3000/pronto
curl -X POST http://localhost:3000/derrubar-banco
curl -w ' %{http_code}' http://localhost:3000/pronto
curl -w ' %{http_code}' http://localhost:3000/vivo
```

```text
{"ok":true} 200
feito
{"ok":false} 503
{"ok":true} 200
```

O banco caiu, e o servidor continua **vivo**. Só não está pronto. O balanceador para de mandar visitas e volta a mandar quando o banco voltar.

| | `/vivo` | `/pronto` |
| --- | --- | --- |
| Nome em inglês | *Liveness* | *Readiness* |
| Se falhar | Reinicia o processo | Tira do rodízio e espera |
| Consulta o banco? | **Não** | Sim, com prazo curto |

> [!nao] O reinício que não ajuda
>
> Se o `/vivo` consultasse o banco, uma queda de dez segundos dele faria todos os servidores reiniciarem ao mesmo tempo. O banco voltaria, e não haveria ninguém para atender.

O `logLevel: 'warn'` cala a linha de log de cada visita. A cada cinco segundos, seriam mais de dezessete mil por dia.

## No Kubernetes

```yaml
livenessProbe:
  httpGet: { path: /vivo, port: 3000 }
readinessProbe:
  httpGet: { path: /pronto, port: 3000 }
  periodSeconds: 5
  timeoutSeconds: 3
```

O Kubernetes chega pelo endereço de rede do contêiner. O Fastify, por padrão, só ouve em `localhost`, e a verificação falha. Use `host: '0.0.0.0'` no [listen](/conceitos/deploy-do-fastify). As outras opções estão em [probes](/conceitos/probes).

## O freio

Quando chegam mais pedidos do que o processo aguenta, atender todos mal é pior do que recusar alguns. O **@fastify/under-pressure** mede o processo e responde 503 enquanto ele estiver acima do limite. Aqui o limite é minúsculo, de propósito, para o freio agir:

```ts pressao.ts
import { setTimeout as esperar } from 'node:timers/promises'
import underPressure from '@fastify/under-pressure'
import Fastify from 'fastify'

const app = Fastify()
await app.register(underPressure, {
  maxHeapUsedBytes: 1000,
  sampleInterval: 100,
  retryAfter: 10,
})
app.get('/', async () => 'ok')
await app.ready()
await esperar(300) // tempo para a primeira medição

const resposta = await app.inject('/')
console.log(resposta.statusCode, 'volte em', resposta.headers['retry-after'], 's')
console.log(resposta.body)
await app.close()
```

```bash
node pressao.ts
```

```text
503 volte em 10 s
{"statusCode":503,"code":"FST_UNDER_PRESSURE","error":"Service Unavailable","message":"Service Unavailable"}
```

| Opção | Mede | Um começo razoável |
| --- | --- | --- |
| `maxEventLoopDelay` | O atraso do [event loop](/conceitos/event-loop), em ms | 1000 |
| `maxEventLoopUtilization` | Quanto do tempo ele está ocupado, de 0 a 1 | 0,98 |
| `maxHeapUsedBytes` | Memória dos objetos do programa | Um pouco abaixo do máximo do Node |
| `maxRssBytes` | Memória total do processo | Um pouco abaixo do limite do contêiner |

O `sampleInterval` diz de quanto em quanto tempo ele mede. O padrão é 1 segundo. O valor 0, que é o padrão dos quatro limites, desliga cada conferência. Os dois primeiros números vêm do exemplo da documentação do plugin: ajuste ao que você [medir](/conceitos/desempenho-no-fastify).

> [!sim] Não conte segredos
>
> Uma rota de saúde é pública com frequência. Devolva `ok`, e não a versão do banco, o endereço dele ou a mensagem do erro. O detalhe vai para o log.

> [!atencao] Saúde não é cobertura completa
>
> As duas rotas podem estar verdes com o cálculo do frete errado. Elas dizem que o processo funciona, e não que o negócio funciona. Para isso existem [testes](/conceitos/testes-no-fastify) e métricas.
