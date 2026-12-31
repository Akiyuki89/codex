> [!definicao]
>
> O **`wrangler tail`** liga o seu terminal ao Worker **que está no ar** e mostra cada pedido na hora em que ele acontece. Serve para o "publiquei agora, está tudo bem?". Fechou o terminal, acabou: ele **não guarda** nada.

> [!analogia] A babá eletrônica
>
> Você ouve o quarto do bebê **enquanto** o aparelho está ligado. Ele não grava a noite. Para saber o que houve às três da manhã, precisaria ter deixado um gravador. O tail é a babá eletrônica; os [logs guardados](/conceitos/logs-de-workers) são o gravador.

```animacao
baba-eletronica-cloudflare
```

## O uso do dia a dia

Estes comandos falam com a sua conta. Vêm da documentação de dezembro de 2026:

```bash
npx wrangler tail                       # o Worker desta pasta
npx wrangler tail frete                 # um Worker pelo nome
npx wrangler tail frete --status error  # só o que falhou
npx wrangler tail frete --ip self       # só os meus pedidos
npx wrangler tail frete --search checkout
npx wrangler tail frete --format json | jq '.exceptions'
```

O `--ip self` é uma joia: num site movimentado, você abre a página no navegador e vê **só o seu** pedido passar.

As opções existem na versão instalada aqui. Dá para conferir sem conta:

```text ajuda do próprio wrangler
  --format  The format of log entries  [choices: "json", "pretty"]
  --status  Filter by invocation status [choices: "ok", "error", "canceled"]
  --header  Filter by HTTP header
  --method  Filter by HTTP method
  --sampling-rate  Adds a percentage of requests to log sampling rate
  --search  Filter by a text match in console.log messages
  --ip  Filter by the IP address the request originates from. Use "self" to filter for your own IP
  --version-id  Filter by Worker version
```

O `--version-id` ajuda durante uma [publicação gradual](/conceitos/versoes-e-publicacao-gradual-em-workers): você acompanha só a versão nova.

## O caminho novo: `cf`

A linha de comando mais nova da Cloudflare tem o seu próprio tail. Ele funciona de **qualquer pasta**, mas exige que os logs guardados estejam ligados no Worker:

```bash
cf observability tail --worker frete
```

A saída tem um JSON por linha, boa para o `jq`.

## Limites que pegam de surpresa

- Até **10** pessoas ou telas ao mesmo tempo por Worker.
- Com muito tráfego, entra em **amostragem**: parte das linhas não aparece, e vem um aviso. Filtre para perder menos.
- Em conexões WebSocket, as linhas só aparecem **quando a conexão fecha**.

> [!nao] Cuidado com o que aparece na tela
>
> O tail mostra endereços e cabeçalhos de pessoas reais. Não grave a tela, não cole no chat da equipe sem olhar antes.

## Tail Worker: o tail que é um programa

E se, em vez de você, um **outro Worker** recebesse cada evento? É o Tail Worker. Ele tem uma função `tail` no lugar de `fetch`. A loja, primeiro:

```js index.js
export default {
  async fetch(pedido) {
    const { pathname } = new URL(pedido.url);
    if (pathname === "/frete") {
      console.log({ evento: "frete.ok" });
      return new Response("R$ 12,50");
    }
    console.error({ evento: "rota.desconhecida", pathname });
    return new Response("nada aqui", { status: 404 });
  },
};
```

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-15",
  "tail_consumers": [{ "service": "vigia" }]
}
```

E o vigia, que só quer saber de problema:

```js vigia.js
export default {
  async tail(eventos) {
    for (const e of eventos) {
      const status = e.event?.response?.status;
      if (e.outcome === "ok" && status < 400) continue;
      const linhas = e.logs.flatMap((l) => l.message);
      const evento = linhas.find((m) => m?.evento)?.evento;
      console.log(`AVISO ${status} ${new URL(e.event.request.url).pathname} ${evento}`);
      // aqui entraria um fetch para o chat da equipe
    }
  },
};
```

Três pedidos, um deles errado:

```text simulação local com dois Workers
200 /frete
404 /fretee
200 /frete
[vigia] AVISO 404 /fretee rota.desconhecida
```

A loja respondeu normalmente; o vigia rodou **depois**, sem atrasar a cliente. A documentação chama o Tail Worker de opção avançada: para mandar logs a outro serviço, prefira a [exportação por OpenTelemetry](/conceitos/opentelemetry-na-cloudflare).

> [!atencao] Agora ou depois
>
> Tail para olhar o que acontece agora. Logs guardados para investigar o que já passou. Deixe os dois prontos antes de precisar.
