> [!definicao]
>
> Um **teste de contrato** confere o combinado entre dois programas sem ligar os dois ao mesmo tempo. Quem usa escreve o que precisa. Quem atende prova, a cada mudança, que continua entregando aquilo.

> [!analogia] A medida da cortina
>
> A costureira não leva a janela para o ateliê. Ela leva **o papel com as medidas**. Se o pedreiro quiser mudar a janela, confere o papel primeiro. Sem o papel, os dois só descobrem no dia da instalação, com a cortina pronta.

```animacao
papel-com-medidas-observabilidade
```

## O papel

A equipe de lembretes só usa três campos, e só eles entram:

```json lembretes/contrato.json
{
  "quem_usa": "lembretes",
  "quem_atende": "agenda",
  "combinados": [
    {
      "nome": "lista as marcações de um dia",
      "pedido": { "metodo": "GET", "caminho": "/marcacoes?dia=2030-01-10" },
      "resposta": {
        "status": 200,
        "corpo": { "marcacoes": [{ "cartao": "700", "vacina": "gripe", "hora": "09:00" }] }
      }
    },
    {
      "nome": "um dia sem ninguém devolve lista vazia",
      "pedido": { "metodo": "GET", "caminho": "/marcacoes?dia=2030-01-11" },
      "resposta": { "status": 200, "corpo": { "marcacoes": [] } }
    }
  ]
}
```

O valor é um exemplo. O que importa é o nome do campo e o tipo. `id` ficou de fora, porque ninguém nos lembretes precisa dele, e a agenda pode mudá-lo à vontade.

## Quem usa

```ts lembretes/lembretes.ts
type Marcacao = { cartao: string; vacina: string; hora: string }

/** Serviço de outra equipe: escreve os lembretes de amanhã. */
export async function lembretes(agenda: string, dia: string): Promise<string[]> {
  const resposta = await fetch(`${agenda}/marcacoes?dia=${dia}`)
  if (resposta.status !== 200) throw new Error(`agenda respondeu ${resposta.status}`)
  const { marcacoes } = (await resposta.json()) as { marcacoes: Marcacao[] }
  return marcacoes.map((m) => `${m.cartao}: amanhã, às ${m.hora}, vacina ${m.vacina}`)
}
```

```ts lembretes/lembretes.test.ts
// Lado de quem usa: a agenda é de mentira e responde o que está no contrato.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { lembretes } from './lembretes.ts'

const { combinados } = JSON.parse(readFileSync(new URL('contrato.json', import.meta.url), 'utf8'))

test('os lembretes saem com o que o contrato promete', async () => {
  const agenda = createServer((pedido, resposta) => {
    const c = combinados.find((c: any) => c.pedido.caminho === pedido.url && c.pedido.metodo === pedido.method)
    resposta.writeHead(c?.resposta.status ?? 404).end(JSON.stringify(c?.resposta.corpo ?? {}))
  }).listen(0)
  const base = `http://127.0.0.1:${(agenda.address() as AddressInfo).port}`
  assert.deepEqual(await lembretes(base, '2030-01-10'), ['700: amanhã, às 09:00, vacina gripe'])
  assert.deepEqual(await lembretes(base, '2030-01-11'), [])
  agenda.close()
})
```

## Quem atende

```ts agenda/testes/contrato.test.ts
// Lado de quem atende: a agenda de verdade precisa cumprir o que os outros esperam dela.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { test } from 'node:test'
import { servidor } from '../src/http.ts'
import { bancoLimpo } from './banco-de-teste.ts'

const arquivo = process.env.CONTRATO ?? new URL('../../lembretes/contrato.json', import.meta.url)
const { quem_usa, combinados } = JSON.parse(readFileSync(arquivo, 'utf8'))

/** Todo campo do contrato existe, com o mesmo tipo. Campo a mais não incomoda. */
function cumpre(veio: any, combinado: any, onde = 'corpo') {
  if (Array.isArray(combinado)) {
    assert.ok(Array.isArray(veio), `${onde} deveria ser lista`)
    if (combinado.length === 0) assert.equal(veio.length, 0, `${onde} deveria vir vazia`)
    else assert.ok(veio.length > 0, `${onde} veio vazia`)
    for (const item of veio) cumpre(item, combinado[0], `${onde}[]`)
  } else if (combinado && typeof combinado === 'object') {
    for (const campo of Object.keys(combinado)) cumpre(veio?.[campo], combinado[campo], `${onde}.${campo}`)
  } else assert.equal(typeof veio, typeof combinado, `${onde} mudou de tipo ou sumiu`)
}

test(`a agenda cumpre o contrato com ${quem_usa}`, async (t) => {
  const banco = await bancoLimpo()
  await banco.marcar({ cartao: '700', nascimento: '1990-01-01', vacina: 'gripe', dia: '2030-01-10', hora: '09:00' })
  const http = servidor(banco).listen(0)
  for (const { nome, pedido, resposta } of combinados) {
    await t.test(nome, async () => {
      const veio = await fetch(`http://127.0.0.1:${(http.address() as AddressInfo).port}${pedido.caminho}`, { method: pedido.metodo })
      assert.equal(veio.status, resposta.status)
      cumpre(await veio.json(), resposta.corpo)
    })
  }
  http.close()
  await banco.pool.end()
})
```

A agenda é a de verdade, com o banco de verdade. `cumpre` caminha pelo exemplo e procura cada campo na resposta.

## O dia da mudança

Alguém achou que `horario` era um nome melhor que `hora`. Os testes de unidade e de integração passaram. O de contrato respondeu:

```text
✖ a agenda cumpre o contrato com lembretes
  ✖ lista as marcações de um dia
    corpo.marcacoes[].hora mudou de tipo ou sumiu
    + 'undefined'
    - 'string'
```

O recado diz **o campo**, e o título do teste diz **quem** ficaria sem ele. A conversa entre as equipes acontece antes de publicar.

A mudança ainda pode ser feita, em três passos: a agenda passa a mandar os dois nomes, os lembretes trocam, e só depois o nome antigo sai.

> [!nao] Contrato escrito por quem atende
>
> Se a agenda escreve o contrato sozinha, ele vira a descrição do que ela já faz. Aí, mudar o código e o contrato juntos sempre passa. Quem escreve é **quem se machuca** quando muda.

> [!atencao] Quando usar uma ferramenta
>
> Com um vizinho, um arquivo no Git resolve. Com vinte equipes, aparece a pergunta “qual versão de quem está no ar?”. O Pact e o seu servidor de contratos cuidam disso. A ideia é a mesma que você acabou de ler em trinta linhas.
