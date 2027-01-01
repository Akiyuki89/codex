> [!definicao]
>
> **`AbortController`** é um botão de **cancelar**. Ele tem um **`signal`**, que você entrega ao `fetch`. Ao chamar **`abort()`**, todos os que receberam aquele sinal param.

> [!analogia] O cordão do ônibus
>
> O **cordão** percorre o ônibus inteiro: é o `signal`. Você pode puxar de qualquer banco: é o `abort()`. O motorista ouve e para. Um cordão serve a **vários** passageiros. E puxá-lo **não traz de volta** os pontos que já passaram.

```animacao
cordao-do-onibus-js
```

## Desistir

```js desistir.js
const controle = new AbortController()

setTimeout(() => controle.abort(), 30)   // a pessoa clicou em Cancelar

try {
  await fetch('http://localhost:4874/lento', { signal: controle.signal })
} catch (erro) {
  console.log(erro.name, '-', erro.message)
}
```

```text saída
AbortError - This operation was aborted
```

Um `AbortError` é uma desistência **sua**, e não um defeito. Não mostre "ocorreu um erro" à pessoa.

## Tempo limite

O `fetch` não tem limite de espera próprio. Sem um, ele pode ficar minutos pendurado.

```js limite.js
try {
  await fetch('http://localhost:4874/lento', { signal: AbortSignal.timeout(50) })
} catch (erro) {
  console.log(erro.name)
}
```

O resultado:

```text saída
TimeoutError
```

O nome é outro, **`TimeoutError`**: assim você sabe se a pessoa desistiu ou se o servidor demorou.

## Os dois motivos juntos

```js juntos.js
const controle = new AbortController()
const signal = AbortSignal.any([controle.signal, AbortSignal.timeout(60)])

const mensagens = { AbortError: 'você cancelou', TimeoutError: 'demorou demais' }

await fetch('http://localhost:4874/lento', { signal })
  .catch((e) => console.log(mensagens[e.name] ?? 'sem conexão'))
```

O resultado:

```text saída
demorou demais
```

## Nas suas próprias funções

```js propria.js
async function prepararLote(n, { signal } = {}) {
  for (let i = 1; i <= n; i++) {
    signal?.throwIfAborted()
    await new Promise((ok) => setTimeout(ok, 10))
    console.log('pote', i)
  }
}

const controle = new AbortController()
setTimeout(() => controle.abort(new Error('faltou luz')), 25)

await prepararLote(100, { signal: controle.signal })
  .catch((e) => console.log('parou:', e.message))
```

O resultado:

```text saída
pote 1
pote 2
pote 3
parou: faltou luz
```

O que você passa ao `abort(...)` vira o **motivo**. `throwIfAborted` confere em cada volta.

| Aceita `signal` | Efeito |
| --- | --- |
| `fetch` | Cancela o pedido e a leitura do corpo |
| `addEventListener` | Remove o ouvinte |
| `readFile`, `setTimeout` de promises do Node.js | Interrompe |

> [!atencao] Cancelar não é desfazer
>
> Se o servidor já recebeu o POST, ele pode ter cobrado mesmo que você tenha desistido de ouvir a resposta. Cancele buscas à vontade. Em pagamentos, depois de um limite de tempo, **pergunte ao servidor** o que aconteceu antes de tentar de novo.
