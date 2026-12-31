> [!definicao]
>
> Num pedido comum, a pessoa pergunta e o servidor responde. Num **WebSocket**, a conexão **fica aberta**, e os dois lados mandam mensagens a qualquer momento. Um Worker aceita essa conexão e conversa com a pessoa do outro lado.

> [!analogia] A ligação de telefone
>
> Mandar cartas serve para muita coisa. Para combinar o caminho **enquanto a pessoa dirige**, você liga e deixa a linha aberta. Os dois falam, os dois ouvem, e ninguém disca de novo a cada frase.

```animacao
linha-de-telefone-cloudflare
```

## Um Worker que atende a ligação

```js index.js
export default {
  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket")
      return new Response("este endereço espera um WebSocket\n", { status: 426 });

    const [visitante, servidor] = Object.values(new WebSocketPair());
    servidor.accept();
    let somas = 0;

    servidor.addEventListener("message", ({ data }) => {
      const n = Number(data);
      if (data === "tchau") return servidor.close(1000, "até logo");
      if (!Number.isFinite(n)) return servidor.send("mande um número");
      somas += n;                                    // vive enquanto a conexão viver
      servidor.send(`somando ${n}, dá ${somas}`);
    });
    servidor.send("pode mandar");

    return new Response(null, { status: 101, webSocket: visitante });
  },
};
```

O **`WebSocketPair`** cria duas pontas ligadas. Uma você devolve ao visitante, com o código **101** (trocar de protocolo). A outra fica com você.

```js cliente.mjs
const ws = new WebSocket(process.argv[2].replace("http", "ws"));
const falas = ["10", "abacaxi", "5.5", "tchau"];
ws.onmessage = ({ data }) => {
  console.log("<-", data);
  const proxima = falas.shift();
  if (proxima) { console.log("->", proxima); ws.send(proxima); }
};
ws.onclose = (e) => console.log("fim:", e.code, e.reason);
```

```text a conversa inteira, e um navegador que entrou errado
<- pode mandar
-> 10
<- somando 10, dá 10
-> abacaxi
<- mande um número
-> 5.5
<- somando 5.5, dá 15.5
-> tchau
fim: 1000 até logo
este endereço espera um WebSocket
(código 426)
```

Do lado do navegador, o código é o mesmo: `new WebSocket("wss://exemplo.com.br/sala")`. Use sempre `wss`, que é a versão criptografada.

## O limite de um Worker sozinho

Cada conexão é atendida por um Worker em algum centro de dados. A Ana pode estar conectada em São Paulo e o Rui em Lisboa. **As duas conexões não se conhecem**, e não existe uma lista de "todos os conectados".

```ramos
O que eu preciso construir?
Conte quantas pessoas conversam entre si
Uma pessoa e o servidor -> um Worker basta
Uma pessoa e um modelo de IA -> um Worker, ou streaming comum
Uma sala com várias pessoas -> Worker e Durable Object
Só mandar avisos do servidor para a tela -> streaming comum
```

Um [Durable Object](/conceitos/durable-objects) é um ponto de encontro: todas as conexões da sala chegam ao **mesmo** objeto. O exemplo completo está em [chat com Durable Objects](/conceitos/chat-com-durable-objects).

## Conexões caem

O celular troca de rede, o notebook dorme, a Cloudflare atualiza as máquinas. A documentação de dezembro de 2026 avisa que, nas atualizações, as conexões abertas têm até **20 minutos** para terminar. Conte com a queda:

**Reconectar com calma**

```fluxo
A conexão caiu
Espere 1 segundo e tente
Falhou: espere 2, depois 4, depois 8, até 30
Some um pouco de sorteio à espera
Ao voltar, peça o que perdeu desde a última mensagem
```

O sorteio existe para que mil pessoas não voltem **no mesmo segundo**.

## Preço e segurança

- Abrir a conexão conta como **um** pedido. As mensagens que passam por um Worker não contam como pedidos.
- O navegador manda os cookies na abertura, e o WebSocket **não obedece ao CORS**. Confira o cabeçalho `Origin` antes de aceitar.
- Limite o tamanho e a quantidade de mensagens por segundo.

> [!nao] Também funciona para fora
>
> Um Worker pode ser o **cliente** de outro WebSocket, usando `fetch` com o cabeçalho `Upgrade`. Serve para pôr uma conferência de login na frente de um serviço que não tem.

> [!atencao] Quem entrou às 9h ainda pode às 17h?
>
> A permissão foi conferida **na abertura**. Se a conta foi bloqueada no meio do dia, a conexão continua viva. Em assuntos sensíveis, feche e peça para reconectar de tempos em tempos.
