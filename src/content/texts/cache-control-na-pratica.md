> [!definicao]
>
> **Cache-Control** é um cabeçalho da resposta em que a origem diz **quem pode guardar** o conteúdo e **por quanto tempo**. A Cloudflare e o navegador leem o mesmo cabeçalho.

> [!analogia] A etiqueta do pote
>
> Na geladeira da república, cada pote tem etiqueta: "**de todos, até sexta**", "**só do Beto**", "**não guarde, coma já**", "**cheire antes de comer**". Sem etiqueta, cada um decide do seu jeito, e dá confusão.

```animacao
etiqueta-do-pote-cloudflare
```

## As palavras que importam

| Diretiva | Em português |
| --- | --- |
| `public` | Qualquer um no caminho pode guardar |
| `private` | Só o navegador da pessoa; a Cloudflare não |
| `max-age=3600` | A cópia vale por 3.600 segundos, uma hora |
| `s-maxage=86400` | Tempo só para caches compartilhados, como a Cloudflare |
| `no-cache` | Pode guardar, mas pergunte à origem antes de usar |
| `no-store` | Não guarde em lugar nenhum |
| `must-revalidate` | Depois de vencer, não use sem conferir |
| `immutable` | Este conteúdo nunca muda neste endereço |

O nome `no-cache` engana todo mundo. Ele **não** proíbe guardar; quem proíbe é o `no-store`.

## Um servidor bem etiquetado

Cada tipo de conteúdo pede uma etiqueta diferente:

```js servidor.js
import http from "node:http";

const etiquetas = [
  [/^\/conta/,                   "private, no-store"], // sempre a primeira
  [/^\/fotos\/.*\.[a-f0-9]{8}\./, "public, max-age=31536000, immutable"], // hash no nome
  [/\.(css|js|png)$/,            "public, max-age=3600"],
  [/.*/,                         "no-cache"],
];

http.createServer((pedido, resposta) => {
  const [, valor] = etiquetas.find(([padrao]) => padrao.test(pedido.url));
  const etag = '"v1"';
  resposta.setHeader("Cache-Control", valor);
  resposta.setHeader("ETag", etag);
  if (pedido.headers["if-none-match"] === etag) return resposta.writeHead(304).end();
  resposta.end("conteudo\n");
}).listen(4542, "127.0.0.1");
```

Com o proxy de brinquedo na frente, que imita as regras da documentação, o segundo pedido de cada endereço deu isto:

```text segundo pedido
/fotos/bolo.9f3ac21b.png   HIT          public, max-age=31536000, immutable
/tema.css                  HIT          public, max-age=3600
/conta/pedidos.png         BYPASS       private, no-store
/robots.txt                REVALIDATED  no-cache
```

O arquivo de `/conta` termina em `.png` e mesmo assim não ficou guardado: a etiqueta da origem ganhou da extensão. Por isso a linha da conta vem **primeiro** na lista do servidor. Se ela ficasse depois da linha dos `.png`, a imagem sairia como `public`.

## Conferir sem baixar de novo

Quando a cópia vence, não é preciso jogar tudo fora. O **ETag** é uma impressão digital da versão. Quem tem a cópia pergunta "ainda é a `v1`?". Se for, a resposta é **304**, sem conteúdo:

```text pergunta com a etiqueta certa
HTTP/1.1 304 Not Modified
Cache-Control: public, max-age=3600
ETag: "v1"
```

Um vídeo de 300 MB que não mudou custa uma resposta de poucos bytes. Na Cloudflare, esse caso aparece como `REVALIDATED`.

## Receita de bolso

| Conteúdo | Cache-Control |
| --- | --- |
| Arquivo com hash no nome (`app.9f3ac21b.js`) | `public, max-age=31536000, immutable` |
| Imagem ou estilo de nome fixo | `public, max-age=3600` |
| Página igual para todos | `public, max-age=0, s-maxage=300` |
| Página de quem fez login | `private, no-store` |
| API que muda sempre | `no-store` |

O **hash** é um pedaço de texto calculado a partir do conteúdo. Mudou o arquivo, mudou o nome, e a cópia velha deixa de atrapalhar. As ferramentas de build, como o Vite, já fazem isso.

## Como a Cloudflare lê

Nos planos Free, Pro e Business, ela segue o cabeçalho à risca. A documentação chama isso de **Origin Cache Control**; só no Enterprise dá para desligar. Três detalhes:

- Se vierem `max-age` e `Expires`, vale o `max-age`.
- `no-cache` e `max-age=0` fazem a borda guardar e **conferir a cada pedido**.
- O número precisa ser inteiro. `max-age=2.5` é ignorado.

Uma [Cache Rule](/conceitos/cache-rules) pode passar por cima de tudo isso.

> [!nao] max-age de um ano em nome fixo
>
> Se `logo.png` sair com um ano de prazo, quem já visitou só vê o logo novo daqui a um ano. Você limpa a Cloudflare, mas **não** limpa o navegador das pessoas. Prazo longo só com hash no nome.

> [!atencao] Quer só na borda
>
> O cabeçalho `Cloudflare-CDN-Cache-Control` vale apenas para a Cloudflare e nem chega ao visitante. Ele está em [tempo na borda e tempo no navegador](/conceitos/tempo-na-borda-e-no-navegador).
