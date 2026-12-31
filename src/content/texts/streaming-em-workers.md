> [!definicao]
>
> **Streaming** é mandar a resposta **em pedaços**, conforme ficam prontos. A pessoa vê o começo na hora. E o Worker não precisa guardar tudo na memória: cada pedaço entra, passa e sai.

> [!analogia] A água da torneira
>
> Ninguém espera a caixa d'água inteira chegar num caminhão para beber um copo. A água **vem pelo cano aos poucos**, e o cano é fino. Pelo mesmo cano passa uma piscina, se você deixar aberto.

```animacao
agua-no-cano-cloudflare
```

## Uma resposta que vai saindo

```js index.js
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);

    if (pathname === "/receita") {
      const passos = ["bata os ovos", "junte a farinha", "leve ao forno"];
      const { readable, writable } = new TransformStream();
      const saida = writable.getWriter(), texto = new TextEncoder();
      (async () => {
        for (const p of passos) { await saida.write(texto.encode(p + "\n")); await dormir(300); }
        await saida.close();
      })().catch((e) => saida.abort(e));
      return new Response(readable, { headers: { "content-type": "text/plain; charset=utf-8" } });
    }

    if (pathname === "/gritar") {                        // muda o que passa, sem guardar
      const maiusculas = new TransformStream({
        transform(pedaco, controle) { controle.enqueue(pedaco.toUpperCase()); },
      });
      return new Response(
        request.body.pipeThrough(new TextDecoderStream()).pipeThrough(maiusculas).pipeThrough(new TextEncoderStream()),
      );
    }
    return new Response("?", { status: 404 });
  },
};
```

```text a hora em que cada linha chegou
~0 ms: bata os ovos
~300 ms: junte a farinha
~600 ms: leve ao forno
BOM DIA, VIZINHO
```

Cada linha chegou **quando ficou pronta**. Sem streaming, a pessoa olharia uma tela vazia até a última.

## Passar adiante é o melhor

O uso mais comum não precisa de nada disso. Devolver o `body` de outra resposta já é streaming:

```js trecho
const arquivo = await fetch("https://arquivos.exemplo.com.br/video.mp4");
return new Response(arquivo.body, arquivo);
```

| Escreva | Memória usada para 1 GB |
| --- | --- |
| `new Response(r.body)` | Quase nada |
| `new Response(await r.arrayBuffer())` | 1 GB: **estoura** os 128 MB |
| `new Response(await r.text())` | Mais ainda |

Vale também para receber: `env.FOTOS.put(nome, request.body)` guarda no [R2](/conceitos/enviar-e-baixar-no-r2) sem carregar o arquivo.

## Avisos do servidor para a tela

O formato **Server-Sent Events** é um texto com regras curtas, e o navegador já sabe ler:

```text o que o Worker escreve
data: {"progresso": 40}

data: {"progresso": 80}
```

Use `content-type: text/event-stream`, comece cada aviso com `data:` e termine com **uma linha em branco**. Na página, `new EventSource("/avisos")` recebe e reconecta sozinho. É assim que os textos de IA aparecem palavra por palavra.

```ramos
Streaming, WebSocket ou resposta comum?
Pense em quem fala e em quanto
A resposta sai em milésimos -> comum
Um texto de IA ou um relatório demorado -> streaming
Só o servidor manda avisos -> Server-Sent Events
Os dois lados falam o tempo todo -> WebSocket
Um arquivo grande -> passe o body adiante
```

## Cuidados

- O código de resposta e os cabeçalhos vão **antes** do primeiro pedaço. Se algo der errado no meio, já não dá para dizer 500. Mande um aviso de erro dentro do próprio conteúdo.
- Um pedaço pode **cortar um caractere** ao meio. O `TextDecoderStream` cuida disso; um `TextDecoder` por pedaço, não.
- Se a pessoa fecha a página, o Worker pode ser interrompido. O que precisa terminar vai para o [`waitUntil`](/conceitos/waituntil).

> [!nao] O tempo aberto não custa
>
> Uma resposta que leva dois minutos para sair gasta pouco processamento, porque quase tudo é espera. Pela documentação de dezembro de 2026, não há limite de duração enquanto a pessoa está conectada.

> [!atencao] Alguém no caminho pode juntar tudo
>
> Um servidor intermediário, um antivírus ou uma compressão mal configurada às vezes **segura os pedaços** e entrega de uma vez. Se funciona no computador e não no ar, teste com `curl -N` direto no Worker e vá acrescentando as camadas.
