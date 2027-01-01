> [!definicao]
>
> **Repetir** um pedido que falhou resolve problemas passageiros. A **espera crescente** (*exponential backoff*) dobra o intervalo a cada tentativa, e um **sorteio** (*jitter*) evita que todos tentem no mesmo instante.

> [!analogia] Ligar para quem está ocupado
>
> Deu ocupado. Você liga de novo em um minuto, depois em dois, depois em quatro. Se **cem pessoas** ligam exatamente a cada minuto, a linha nunca desocupa. Se cada uma espera um tempinho **diferente**, todas conseguem.

```animacao
telefone-ocupado-js
```

## A função

```js repetir.js
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
const valeRepetir = (r) => r.status === 429 || r.status >= 500

async function pedirComCalma(url, { tentativas = 4, base = 20, ...opcoes } = {}) {
  for (let n = 1; ; n++) {
    let motivo
    try {
      const r = await fetch(url, opcoes)
      if (!valeRepetir(r)) return r
      motivo = r.status
      if (n === tentativas) return r
    } catch (erro) {
      if (erro.name === 'AbortError' || n === tentativas) throw erro
      motivo = erro.message
    }
    const teto = base * 2 ** (n - 1)
    console.log(`tentativa ${n}: ${motivo}. Espero até ${teto} ms`)
    await esperar(Math.random() * teto)
  }
}

const r = await pedirComCalma('http://localhost:4875/instavel')
console.log('resposta', r.status)
```

```text saída
tentativa 1: 503. Espero até 20 ms
tentativa 2: 503. Espero até 40 ms
tentativa 3: 429. Espero até 80 ms
resposta 200
```

Na vida real, a base fica entre 200 e 1000 milésimos, com um teto, como 30 segundos.

## O que repetir

| Falha | Repetir? |
| --- | --- |
| Sem conexão, tempo esgotado | Sim, se o pedido puder ser repetido |
| 429 | Sim, respeitando o `Retry-After` |
| 502, 503, 504 | Sim |
| 500 | Talvez: pode ser um defeito que não vai passar |
| 400, 401, 403, 404, 422 | **Não**: a resposta será a mesma |

## Quando o servidor diz quanto esperar

```js
const cabecalho = r.headers.get('retry-after')        // "5", ou uma data
const segundos = Number(cabecalho)
const ms = Number.isNaN(segundos)
  ? new Date(cabecalho) - Date.now()
  : segundos * 1000
```

Se ele disse, obedeça, em vez de calcular.

## Repetir sem cobrar duas vezes

GET, PUT e DELETE podem ser repetidos: o resultado final é o mesmo. **POST, não**. A saída é um número que identifica a **intenção**, criado uma vez e mandado em todas as tentativas:

```js
const chave = crypto.randomUUID()
await pedirComCalma('/pagamentos', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'idempotency-key': chave },
  body: JSON.stringify({ pedido: 482, total: 16 }),
})
```

Isso só protege se o **servidor** guardar a chave e reconhecer a repetição.

> [!atencao] Repetir em camadas multiplica
>
> A página tenta 3 vezes, o seu servidor tenta 3 vezes cada, a biblioteca do banco mais 3: um clique vira **27** pedidos contra um sistema que já estava mal. Repita em **uma** camada só.
