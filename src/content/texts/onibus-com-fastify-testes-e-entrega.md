> [!definicao]
>
> Os testes daqui criam os **dias ruins** de propósito: disco quebrado, sala cheia, celular no elevador, aparelho repetindo o que já mandou. O dia bom, os usuários testam sozinhos.

> [!analogia] O curso de salva-vidas
>
> Na piscina do curso, um voluntário **finge que se afoga**. O aluno pula, erra, repete. Ninguém está em perigo, e o susto acontece na hora marcada, quantas vezes for preciso. No mar, com gente de verdade, o corpo já sabe o que fazer.

```animacao
curso-de-salva-vidas-fastify
```

## As regras e o disco quebrado

```ts testes/regras.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { criarColetor, Lotado } from '../src/aplicacao/coletor.ts'
import { criarFrota } from '../src/dominio/frota.ts'
import { metrosEntre, type Posicao } from '../src/dominio/posicao.ts'

const AGORA = 1_798_000_000_000
const centro: Posicao = { onibus: 'A-1', linha: '10', instante: AGORA, lat: -23.55, lon: -46.63, velocidade: 30 }
const segundos = (s: number, resto: Partial<Posicao> = {}): Posicao => ({ ...centro, instante: AGORA + s * 1_000, ...resto })

test('um grau de latitude tem cerca de 111 km', () => {
  assert.ok(Math.abs(metrosEntre({ ...centro, lat: 0 }, { ...centro, lat: 1 }) - 111_195) < 1)
})

test('posição atrasada completa a história, mas não puxa o ônibus para trás', () => {
  const frota = criarFrota([centro])
  assert.equal(frota.registrar(segundos(-20), AGORA), 'atrasada')
  assert.deepEqual(frota.naLinha('10'), [centro])
})

test('teleporte e relógio errado são descartados; três teimosias convencem', () => {
  const frota = criarFrota([centro])
  assert.equal(frota.registrar(segundos(3_600), AGORA), 'descartada')
  const longe = { lat: -22.9, lon: -43.2 } // Rio de Janeiro, dez segundos depois
  const destinos = [10, 20, 30].map((s) => frota.registrar(segundos(s, longe), AGORA))
  assert.deepEqual(destinos, ['descartada', 'descartada', 'nova'])
})

test('quem muda de linha some da antiga', () => {
  const frota = criarFrota([centro])
  frota.registrar(segundos(10, { linha: '20' }), AGORA)
  assert.deepEqual([frota.naLinha('10').length, frota.naLinha('20').length], [0, 1])
})

test('com o disco parado, a sala enche, recusa e depois grava tudo uma vez', async () => {
  const disco: Posicao[] = []
  let quebrado = true
  const historico = {
    async gravar(leva: Posicao[]) {
      if (quebrado) throw new Error('disco cheio')
      disco.push(...leva)
    },
  }
  const coletor = criarColetor(
    { historico, frota: criarFrota(), transmissao: { mexeu() {} }, agora: () => AGORA },
    { capacidade: 50, porLeva: 20, intervalo: 1, aoFalhar() {} },
  )
  for (let i = 0; i < 50; i++) coletor.receber(`B-${i}`, '10', [centro])
  assert.throws(() => coletor.receber('B-51', '10', [centro]), Lotado)

  quebrado = false
  await coletor.fechar()
  assert.equal(new Set(disco.map((p) => p.onibus)).size, 50)
  assert.deepEqual([disco.length, coletor.naSala], [50, 0])
})
```

O último teste é o mais valioso, e não usa banco nem rede. O disco é um objeto que falha enquanto `quebrado` for verdadeiro. A sala enche, a recusa aparece, o disco volta, e as cinquenta posições chegam **uma vez cada**.

## O sistema inteiro

```ts testes/rastreador.test.ts
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import type { ServerResponse } from 'node:http'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { criarAoVivo } from '../src/infra/ao-vivo.ts'
import { montar, type Config } from '../src/montar.ts'

const CHAVE = 'chave-dos-aparelhos'

async function abrir(t: TestContext, ajustes: Partial<Config> = {}) {
  const pasta = ajustes.banco ? undefined : mkdtempSync('teste-')
  const banco = ajustes.banco ?? join(pasta!, 'r.db')
  const app = await montar({ banco, chave: CHAVE, ...ajustes })
  t.after(async () => {
    await app.close()
    if (pasta) rmSync(pasta, { recursive: true })
  })
  const enviar = (onibus: string, leituras: object[], chave = CHAVE) =>
    app.inject({ method: 'POST', url: '/posicoes', headers: { 'x-chave': chave }, payload: { onibus, linha: '10', leituras } })
  const trajeto = async (onibus: string, de: number, ate: number) => {
    const res = await app.inject(`/onibus/${onibus}/trajeto?de=${de}&ate=${ate}`)
    return res.body.split('\n').filter(Boolean).map((l) => JSON.parse(l))
  }
  return { app, banco, enviar, trajeto }
}

const leitura = (instante = Date.now(), resto = {}) => ({ instante, lat: -23.55, lon: -46.63, velocidade: 30, ...resto })

test('sem chave não entra, com dado torto também não, e o mapa é aberto', async (t) => {
  const { app, enviar } = await abrir(t)
  assert.equal((await enviar('A-1', [leitura()], 'errada')).statusCode, 401)
  assert.equal((await enviar('A-1', [leitura(Date.now(), { lat: 123 })])).statusCode, 400)
  assert.equal((await enviar('A-1', [])).statusCode, 400)
  assert.deepEqual((await enviar('A-1', [leitura(), leitura(5)])).json(), { aceitas: 1, descartadas: 1 })
  assert.equal((await app.inject('/linhas/10/agora')).json().length, 1)
})

test('dois mil ônibus ao mesmo tempo, e tudo chega ao disco depois de fechar e abrir', async (t) => {
  const { app, banco, enviar } = await abrir(t)
  const respostas = await Promise.all(Array.from({ length: 2_000 }, (_, i) => enviar(`B-${i}`, [leitura()])))
  assert.ok(respostas.every((r) => r.statusCode === 202))
  await app.close()

  const depois = await abrir(t, { banco })
  assert.equal((await depois.app.inject('/linhas/10/agora')).json().length, 2_000)
})

test('reenviar depois de um túnel não duplica', async (t) => {
  const { app, banco, enviar } = await abrir(t)
  const base = Date.now() - 60_000
  const guardadas = Array.from({ length: 50 }, (_, i) => leitura(base + i * 1_000))
  await enviar('A-1', guardadas)
  await enviar('A-1', guardadas)
  await app.close()
  const depois = await abrir(t, { banco })
  assert.equal((await depois.trajeto('A-1', base, base + 60_000)).length, 50)
})

test('sala cheia responde 503 com prazo para voltar', async (t) => {
  const { enviar } = await abrir(t, { coletor: { capacidade: 10, intervalo: 200 } })
  const base = Date.now()
  assert.equal((await enviar('A-1', Array.from({ length: 10 }, (_, i) => leitura(base + i)))).statusCode, 202)
  const recusa = await enviar('A-2', [leitura()])
  assert.equal(recusa.statusCode, 503)
  assert.ok(Number(recusa.headers['retry-after']) >= 1)
  await esperar(400)
  assert.equal((await enviar('A-2', [leitura()])).statusCode, 202)
})

test('o trajeto vem inteiro, em ordem, e a janela tem limite', async (t) => {
  const { app, banco, enviar } = await abrir(t)
  const base = Date.now() - 3_600_000
  for (let p = 0; p < 35; p++) await enviar('A-1', Array.from({ length: 100 }, (_, i) => leitura(base + (p * 100 + i) * 1_000)))
  await app.close()
  const { app: outro, trajeto } = await abrir(t, { banco })
  const pontos = await trajeto('A-1', base, base + 3_500_000)
  assert.equal(pontos.length, 3_500) // passa por quatro páginas
  assert.ok(pontos.every((p, i) => p.instante === base + i * 1_000))
  assert.equal((await outro.inject(`/onibus/A-1/trajeto?de=0&ate=${base}`)).statusCode, 400)
})

test('dez posições no mesmo quadro viram uma mudança', async (t) => {
  const { app, enviar } = await abrir(t, { intervaloAoVivo: 50 })
  const endereco = await app.listen({ port: 0, host: '127.0.0.1' })
  const leitor = (await fetch(`${endereco}/linhas/10/ao-vivo`)).body!.pipeThrough(new TextDecoderStream()).getReader()
  assert.equal((await leitor.read()).value, 'event: foto\ndata: []\n\n')

  const base = Date.now()
  await enviar('A-1', Array.from({ length: 10 }, (_, i) => leitura(base + i, { velocidade: i })))
  const { value } = await leitor.read()
  assert.match(value!, /^event: mudou\n/)
  assert.deepEqual(JSON.parse(value!.split('data: ')[1]).map((p: { velocidade: number }) => p.velocidade), [9])
})

test('quem lê devagar perde quadros e depois recebe uma foto', async () => {
  const posicao = { onibus: 'A-1', linha: '10', ...leitura() }
  const aoVivo = criarAoVivo(() => [posicao], 10)
  const recebidos: string[] = []
  const tela = { writableLength: 0, writeHead() {}, on() {}, end() {}, write: (texto: string) => recebidos.push(texto.split('\n')[0]) }
  aoVivo.entrar('10', tela as unknown as ServerResponse)

  tela.writableLength = 100_000 // o celular entrou no elevador
  for (let i = 0; i < 5; i++) aoVivo.mexeu(posicao), await esperar(12)
  assert.deepEqual(recebidos, ['event: foto'])
  tela.writableLength = 0
  await esperar(25)
  assert.deepEqual(recebidos, ['event: foto', 'event: foto'])
  aoVivo.fechar()
})
```

O `app.inject` entrega o pedido direto ao Fastify, sem passar pela rede. Os schemas, os ganchos e os erros rodam de verdade. Só o teste ao vivo abre uma porta, porque precisa de uma conexão que continue aberta.

```bash
npm test
```

```text
✔ sem chave não entra, com dado torto também não, e o mapa é aberto
✔ dois mil ônibus ao mesmo tempo, e tudo chega ao disco depois de fechar e abrir
✔ reenviar depois de um túnel não duplica
✔ sala cheia responde 503 com prazo para voltar
✔ o trajeto vem inteiro, em ordem, e a janela tem limite
✔ dez posições no mesmo quadro viram uma mudança
✔ quem lê devagar perde quadros e depois recebe uma foto
✔ um grau de latitude tem cerca de 111 km
✔ posição atrasada completa a história, mas não puxa o ônibus para trás
✔ teleporte e relógio errado são descartados; três teimosias convencem
✔ quem muda de linha some da antiga
✔ com o disco parado, a sala enche, recusa e depois grava tudo uma vez
```

## O contêiner

```dockerfile Dockerfile
FROM node:26-alpine
ENV NODE_ENV=production HOST=0.0.0.0 BANCO=/dados/rastreador.db
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN mkdir /dados && chown node /dados
USER node
VOLUME /dados
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=2s CMD wget -qO- http://127.0.0.1:3000/saude || exit 1
CMD ["node", "src/main.ts"]
```

```bash
docker build -t rastreador .
docker run -p 3000:3000 -v rastreador:/dados -e CHAVE=troque-por-uma-chave-longa rastreador
```

Não executamos o contêiner no nosso laboratório. O desligamento, sim, fora dele: um `SIGTERM` terminou com código 0 e esta despedida:

```text
Fechando: a última leva ainda vai para o disco
```

`HOST=0.0.0.0` é obrigatório dentro do contêiner. Sem isso, o Fastify escuta só para ele mesmo, e a porta publicada não responde.

## Antes de colocar na rua

- [ ] `CHAVE` longa, sorteada e fora do repositório, com plano para trocar
- [ ] HTTPS na frente, e o proxy sem juntar a resposta das rotas ao vivo
- [ ] Prazo de guarda definido, e a limpeza agendada
- [ ] Alerta quando `naSala`, em `/saude`, passar da metade da capacidade
- [ ] Alerta para `503` e para posições descartadas acima do normal
- [ ] Rota de trajeto protegida, porque ela conta a rotina de um motorista
- [ ] `npm run carga` rodado numa máquina igual à de produção

## Para ir além

1. Calcule a **previsão de chegada** ao ponto com a velocidade média do trecho. É regra pura, e cabe no domínio.
2. Guarde **um arquivo de banco por dia** e faça `trajeto` atravessar a meia-noite sem que ninguém perceba.
3. Faça uma chave **por aparelho** e descubra quanto isso custa na medição.

> [!atencao] O que ficou de fora
>
> Não há tela de mapa, cadastro de linhas nem alerta de atraso. Também há um processo só: se ele parar, os aparelhos guardam as leituras e reenviam quando voltar, mas o mapa fica parado nesse meio-tempo.
