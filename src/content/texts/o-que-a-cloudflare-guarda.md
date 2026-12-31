> [!definicao]
>
> Sem você configurar nada, a Cloudflare guarda arquivos **estáticos**, reconhecidos pela **extensão** no endereço: `.jpg`, `.css`, `.js`, `.pdf` e outras. Páginas **HTML** e respostas **JSON** passam direto, sem cópia.

> [!analogia] A despensa e a geladeira
>
> Quem arruma a cozinha pela primeira vez põe arroz, feijão e lata na **despensa** sem perguntar. Já o prato pronto, com o nome de alguém no bilhete, ela **não guarda em lugar nenhum**: pode ser de outra pessoa.

```animacao
despensa-sem-perguntar-cloudflare
```

## A lista

A documentação traz a lista completa. Agrupada, em dezembro de 2026:

| Tipo | Exemplos de extensão |
| --- | --- |
| Imagem | `jpg` `png` `gif` `webp` `avif` `svg` `ico` |
| Página | `css` `js` `woff2` `ttf` |
| Documento | `pdf` `docx` `xlsx` `pptx` `csv` |
| Áudio e vídeo | `mp3` `mp4` `webm` `ogg` |
| Download | `zip` `gz` `7z` `exe` `dmg` `apk` `iso` |

O `robots.txt` também entra, por exceção. Repare no que **falta**: `html`, `json`, `xml`, `txt` e qualquer endereço sem extensão, como `/produtos`.

## Vendo a decisão

O teste usa um **proxy de brinquedo**, um programa pequeno que imita as regras escritas na documentação. Ele roda nesta máquina e não é a Cloudflare. O código de uma versão curta está em [cf-cache-status](/conceitos/cf-cache-status). Atrás dele fica esta origem:

```js origem.js
import http from "node:http";

http.createServer((q, r) => {
  if (q.url === "/tema.css") r.setHeader("Set-Cookie", "visita=1");
  r.end("conteudo de " + q.url);
}).listen(4522, "127.0.0.1");
```

Cada endereço foi pedido duas vezes. Aqui está o que o segundo pedido recebeu:

```text segundo pedido
/logo.png          HIT
/robots.txt        HIT
/index.html        DYNAMIC
/produtos          DYNAMIC
/api/precos.json   DYNAMIC
/tema.css          BYPASS
```

- **HIT**: veio da cópia.
- **DYNAMIC**: não está na lista; nem procurou.
- **BYPASS**: estava na lista, mas a resposta impediu.

## O caso do Set-Cookie

O `tema.css` tem a extensão certa e mesmo assim não foi guardado. O motivo é o cabeçalho **Set-Cookie**: ele entrega um cookie, e cookie costuma ser **de uma pessoa**. Se a borda guardasse a resposta, todos receberiam o mesmo.

Isso acontece muito com programas que abrem sessão em toda resposta, até em arquivo de estilo. O conserto é fazer o servidor parar de mandar cookie em arquivo estático.

## Por quanto tempo

Quem decide é o cabeçalho [Cache-Control](/conceitos/cache-control-na-pratica) da sua origem. Se ele não vier, valem estes tempos:

| Resposta da origem | Tempo na borda |
| --- | --- |
| 200, 206 e 301 | 2 horas |
| 302 e 303 | 20 minutos |
| 404 e 410 | 3 minutos |
| Outras | Não guarda |

O tempo é um **máximo**. Um arquivo que ninguém pede pode sair antes, para dar lugar a outro.

## O tamanho máximo

Em dezembro de 2026, um arquivo guardado pode ter até **512 MB** nos planos Free, Pro e Business, e 5 GB no Enterprise. Acima disso ele é entregue, mas sempre vindo da origem.

## E o HTML?

Ele fica de fora por segurança: a página pode ter o nome do cliente, o carrinho, o saldo. Se as suas páginas são iguais para todos, você pode mandar guardar. Isso é feito com uma [Cache Rule](/conceitos/cache-rules) e merece os cuidados de [guardar páginas HTML](/conceitos/guardar-html-no-cache).

> [!nao] Confiar no Content-Type
>
> A Cloudflare olha a extensão do **endereço**. Uma imagem servida em `/foto?id=7` não entra, mesmo com o tipo `image/png` certo.

> [!atencao] Colisão no primeiro acesso
>
> Se cem pessoas pedem o mesmo arquivo novo ao mesmo tempo na mesma cidade, a Cloudflare manda **um** pedido à origem e faz os outros esperarem a resposta. O nome disso na documentação é *request collapsing*.
