> [!definicao]
>
> Com `fetch`, o servidor só responde quando você pergunta. Para ele **avisar sozinho**, há dois caminhos: **Server-Sent Events** (SSE), em que só ele fala, e **WebSocket**, em que **os dois** falam pela mesma ligação.

> [!analogia] Rádio ou telefone
>
> **Perguntar** a cada minuto "saiu o resultado?" cansa. Ligar o **rádio** deixa você ouvindo: SSE. Você não responde ao locutor, e não precisa. Já uma conversa pede **telefone**: WebSocket. A linha fica aberta, e cada um fala quando quer.

```animacao
radio-ou-telefone-js
```

## SSE: só ouvir

```html sse.html
<p id="status">…</p>
<script>
  const radio = new EventSource('/api/preparo')

  radio.onmessage = (e) => {
    document.querySelector('#status').textContent = e.data
    console.log('chegou:', e.data)
  }
  radio.addEventListener('fim', () => {
    radio.close()
    console.log('desliguei o rádio')
  })
</script>
```

```text saída
chegou: recebido
chegou: preparando
chegou: pronto!
desliguei o rádio
```

O servidor mantém a resposta aberta e escreve textos neste formato:

```text o que passa no cano
data: preparando

event: fim
data: -

```

Uma linha vazia separa as mensagens. Se a ligação cair, o navegador **reconecta sozinho**.

## WebSocket: conversar

```js chat.js
const ws = new WebSocket('ws://localhost:4878')

ws.onopen = () => {
  console.log('linha aberta')
  ws.send(JSON.stringify({ de: 'Ana', texto: 'Tem uva?' }))
}
ws.onmessage = (e) => {
  const { de, texto } = JSON.parse(e.data)
  console.log(`${de}: ${texto}`)
  if (de === 'Loja') ws.close()
}
ws.onclose = () => console.log('linha fechada')
```

```text saída
linha aberta
Ana: Tem uva?
Loja: Tem sim!
linha fechada
```

O servidor de testes devolve a mensagem a todos e responde. Em produção, o endereço é `wss://`, com criptografia.

## Qual escolher

| | Perguntar de tempos em tempos | SSE | WebSocket |
| --- | --- | --- | --- |
| Quem fala | Você pergunta | Só o servidor | Os dois |
| Reconecta sozinho | Não se aplica | Sim | Não: você escreve |
| Dados | Qualquer | Texto | Texto e bytes |
| Bom para | Algo que muda pouco | Avisos, progresso, texto de IA | Chat, jogos, edição em conjunto |

## Reconectar com calma

```js
function ligar(tentativa = 0) {
  const ws = new WebSocket('wss://loja.exemplo/chat')
  ws.onopen = () => { tentativa = 0 }
  ws.onclose = () => {
    const teto = Math.min(30_000, 1000 * 2 ** tentativa)
    setTimeout(ligar, Math.random() * teto, tentativa + 1)
  }
}
```

Ao voltar, **peça o que perdeu**: as mensagens enviadas enquanto a linha estava caída não chegam sozinhas.

> [!nao] O que é um heartbeat?
>
> Uma mensagem curta, mandada de tempos em tempos só para saber se o outro lado ainda está lá. Conexões mortas nem sempre avisam que morreram.

> [!atencao] O WebSocket não passa pelo CORS
>
> Qualquer site pode tentar abrir uma ligação com o seu servidor, e os cookies vão junto. O **servidor** precisa conferir o cabeçalho `Origin` e quem é a pessoa antes de aceitar.
