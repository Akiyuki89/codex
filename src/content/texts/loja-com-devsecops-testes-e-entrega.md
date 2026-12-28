> [!definicao]
>
> Um **teste de segurança** cobra uma defesa pelo nome: “pedido da Ana não abre para o cliente do lado”. Ele fica no projeto para sempre. A falha corrigida em março não volta em outubro, quando alguém reescrever aquela parte.

> [!analogia] O cadeado da bicicleta
>
> Você fecha o cadeado e **dá um puxão**. Leva um segundo, e quase nunca abre. No dia em que o pino não encaixou, o puxão salvou a bicicleta. Ninguém acha estranho puxar o próprio cadeado todo dia.

```animacao
puxao-no-cadeado-devsecops
```

## Os testes

```ts testes/seguranca.test.ts
// Cada teste cobra uma defesa. LOJA=antes roda contra a primeira versão, e todos falham.
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { abrir, embaralhar } from '../src/banco.ts'

const { criarLoja } = await import(process.env.LOJA === 'antes' ? '../antes/loja.ts' : '../src/loja.ts')
const origem = 'https://loja.exemplo', fotos = fileURLToPath(new URL('../fotos', import.meta.url))
const banco = abrir()
banco.db.exec(`INSERT INTO produtos VALUES (1, 'Camiseta azul', 5000, 1), (2, 'Coleção de verão', 9000, 0)`)
for (const [id, nome, papel] of [[1, 'ana', 'cliente'], [2, 'bia', 'cliente'], [3, 'gil', 'gerente']])
  banco.db.prepare('INSERT INTO pessoas VALUES (?, ?, ?, ?)').run(id, `${nome}@exemplo.com`, embaralhar(`senha-de-${nome}`), papel)

// O teste sobe a própria loja, na própria máquina. Não existe opção de apontar para outro endereço.
const loja = criarLoja({ banco, origem, fotos, chaves: `k2:${'x'.repeat(40)}` })
let base = ''
before(async () => { await new Promise<void>((ok) => loja.listen(0, '127.0.0.1', ok)); base = `http://127.0.0.1:${(loja.address() as AddressInfo).port}` })
after(() => loja.close())

const mandar = (caminho: string, corpo: unknown, cookie = '', de = origem) =>
  fetch(base + caminho, { method: 'POST', headers: { origin: de, cookie }, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) })
const ver = (caminho: string, cookie = '') => fetch(base + caminho, { headers: { cookie } })
const entrar = async (nome: string) => {
  const r = await mandar('/entrar', { email: `${nome}@exemplo.com`, senha: `senha-de-${nome}` })
  return { biscoito: r.headers.get('set-cookie')!, cookie: r.headers.get('set-cookie')!.split(';')[0] }
}

test('aspas na busca são só aspas, e o produto escondido continua escondido', async () => {
  const r = await ver(`/produtos?busca=${encodeURIComponent("' OR publicado = 0 --")}`)
  assert.deepEqual(await r.json(), [])
})
test('avaliação com marcação aparece como texto', async () => {
  const { cookie } = await entrar('ana')
  await mandar('/avaliacoes', { produto: 1, texto: '<b onclick="x()">oi</b>' }, cookie)
  assert.doesNotMatch(await (await ver('/produto?id=1')).text(), /<b/)
})
test('a foto sai da pasta de fotos, e de nenhum outro lugar', async () => {
  const r = await ver(`/foto?nome=${encodeURIComponent('../package.json')}`)
  assert.equal(r.status, 404)
})
test('a sexta senha errada encontra a porta fechada', async () => {
  let ultimo = 0
  for (let i = 0; i < 6; i++) ultimo = (await mandar('/entrar', { email: 'bia@exemplo.com', senha: `chute-${i}` })).status
  assert.equal(ultimo, 429)
})
test('o biscoito da sessão fica longe do código da página', async () => {
  const { biscoito } = await entrar('ana')
  for (const marca of ['HttpOnly', 'Secure', 'SameSite=Lax']) assert.match(biscoito, new RegExp(marca))
})
test('o preço é o do catálogo, e quantidade negativa não existe', async () => {
  const { cookie } = await entrar('ana')
  assert.equal((await (await mandar('/pedidos', { itens: [{ produto: 1, quantidade: 2, preco: 1 }] }, cookie)).json()).total, 10_000)
  assert.equal((await mandar('/pedidos', { itens: [{ produto: 1, quantidade: -3 }] }, cookie)).status, 422)
})
test('o pedido da Ana não abre para o cliente do lado', async () => {
  const ana = await entrar('ana'), { id } = await (await mandar('/pedidos', { itens: [{ produto: 1, quantidade: 1 }] }, ana.cookie)).json()
  banco.db.prepare('INSERT INTO pessoas VALUES (4, ?, ?, ?)').run('leo@exemplo.com', embaralhar('senha-de-leo'), 'cliente')
  const leo = await entrar('leo')
  assert.equal((await ver(`/pedido?id=${id}`, ana.cookie)).status, 200)
  assert.equal((await ver(`/pedido?id=${id}`, leo.cookie)).status, 404)
})
test('cliente não vê as vendas da gerência', async () => {
  assert.equal((await ver('/gerencia/vendas', (await entrar('ana')).cookie)).status, 403)
  assert.equal((await ver('/gerencia/vendas', (await entrar('gil')).cookie)).status, 200)
})
test('outro site não consegue mandar pedido em nome da Ana', async () => {
  const { cookie } = await entrar('ana')
  assert.equal((await mandar('/pedidos', { itens: [{ produto: 1, quantidade: 1 }] }, cookie, 'https://outro.exemplo')).status, 403)
})
test('erro não mostra a casa por dentro', async () => {
  const texto = await (await mandar('/entrar', '{quebrado')).text()
  assert.doesNotMatch(texto, /at |node:|\.ts/)
})
```

`LOJA=antes` troca a versão testada, e mais nada muda:

```json package.json
{
  "name": "loja-de-camisetas",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "teste": "node --test testes/*.test.ts",
    "antes": "LOJA=antes node --test testes/seguranca.test.ts"
  }
}
```


```text
$ npm run antes        $ npm run teste
ℹ pass 0               ℹ pass 10
ℹ fail 10              ℹ fail 0
```

São dez testes para oito falhas, porque duas defesas não estavam na lista: a página da gerência e a origem do pedido. **Escrever os testes encontrou mais do que tínhamos plantado.**

## O peso da defesa

```js medir/custo.mjs
// Quanto a defesa pesa? A mesma loja, antes e depois, dentro deste processo. Uso: node medir/custo.mjs
import { performance } from 'node:perf_hooks'
import { abrir, embaralhar } from '../src/banco.ts'

const origem = 'https://loja.exemplo', fotos = new URL('../fotos', import.meta.url).pathname
console.log = () => {} // o diário não entra na conta
async function medir(caminho, vezes, juntos, pedir) {
  const { criarLoja } = await import(caminho)
  const banco = abrir()
  banco.db.exec("INSERT INTO produtos VALUES (1, 'Camiseta azul', 5000, 1)")
  banco.db.prepare('INSERT INTO pessoas VALUES (1, ?, ?, ?)').run('ana@exemplo.com', embaralhar('senha-de-ana'), 'cliente')
  const loja = criarLoja({ banco, origem, fotos, chaves: `k1:${'x'.repeat(40)}` })
  await new Promise((ok) => loja.listen(0, '127.0.0.1', ok))
  const base = `http://127.0.0.1:${loja.address().port}`, tempos = []
  await pedir(base)
  const inicio = performance.now()
  await Promise.all(Array.from({ length: juntos }, async () => {
    for (let i = 0; i < vezes / juntos; i++) {
      const t = performance.now()
      await (await pedir(base)).arrayBuffer()
      tempos.push(performance.now() - t)
    }
  }))
  const total = performance.now() - inicio
  loja.close(); loja.closeAllConnections()
  return { porSegundo: Math.round((vezes / total) * 1000), p50: tempos.sort((a, b) => a - b)[Math.floor(tempos.length / 2)].toFixed(2) }
}
const busca = (base) => fetch(`${base}/produtos?busca=azul`)
const entrar = (base) => fetch(`${base}/entrar`, { method: 'POST', headers: { origin: origem }, body: '{"email":"ana@exemplo.com","senha":"senha-de-ana"}' })
for (const [nome, vezes, juntos, pedir] of [['busca', 20_000, 20, busca], ['entrada', 200, 1, entrar]]) {
  for (let volta = 0; volta < 3; volta++) for (const versao of ['antes', 'src']) {
    const r = await medir(`../${versao}/loja.ts`, vezes, juntos, pedir)
    process.stdout.write(`${nome.padEnd(8)} ${versao.padEnd(6)} ${String(r.porSegundo).padStart(6)} por segundo   p50 ${r.p50} ms\n`)
  }
}
```

| | Antes | Agora |
| --- | --- | --- |
| Buscas por segundo, três voltas | 9.344, 10.359, 10.343 | 9.942, 10.897, 9.187 |
| Busca, p50 | 1,58 ms | 1,61 ms |
| Entrar na conta, p50 | 22,9 ms | 22,9 ms |

As duas versões empatam: a diferença entre voltas é maior que a diferença entre as lojas. Passar a busca pelo lugar certo, conferir o dono e mandar os cabeçalhos **não custa nada que se possa medir** aqui.

O que pesa é a senha, com 23 ms de processador por tentativa, nas duas versões. É o preço de `scrypt`, e é ele que torna caro adivinhar. O mesmo peso serve a quem quiser cansar o servidor com entradas falsas, e por isso o freio vem **antes** da conta.

## Antes de publicar

- [ ] HTTPS na frente, com o endereço certo em `ORIGEM`
- [ ] `TREINO` desligado, e as pessoas de teste fora do banco
- [ ] `segredos/` fora do Git, com permissão só de leitura para o dono
- [ ] Diário copiado para fora do contêiner, e `procurar.mjs` agendado
- [ ] Imagem refeita toda semana, conferida pela assinatura antes de ligar
- [ ] Cópia do banco guardada, e a volta **testada**
- [ ] Um endereço público para receber avisos de falha, como `/.well-known/security.txt`
- [ ] Modelo de ameaças com data da próxima conversa

## Para ir além

1. **Segundo fator** para a gerência, com o código de seis números do celular. O teste vem antes.
2. **Freio que vale para todas as cópias.** O nosso mora na memória de uma. Leve-o para o banco ou para o Redis.
3. **A nona falha.** Peça a um colega para plantar uma, sem contar qual. Veja se a esteira acha, e em quanto tempo você acha.

> [!atencao] O que ficou de fora
>
> Não testamos carga maliciosa, não houve revisão por gente de fora, e a loja não tem recuperação de senha, que é onde muita conta se perde. Antes de receber dinheiro de verdade, **contrate um teste** feito por profissionais, com contrato e escopo assinados.
