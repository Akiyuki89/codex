> [!definicao]
>
> O Worker **não roda em Node.js**: ele usa o motor da própria Cloudflare. Como milhares de pacotes do npm esperam o Node, a Cloudflare **refez as peças mais usadas** dele: `crypto`, `buffer`, `path`, `stream`. Quase tudo funciona. O que exige um computador de verdade, não.

> [!analogia] O adaptador de tomada
>
> A tomada do hotel em outro país tem furos diferentes. Com o **adaptador**, o carregador do celular funciona igual. O chuveiro elétrico não funciona com adaptador nenhum: ele precisa de uma instalação que o hotel não tem.

```animacao
adaptador-de-tomada-cloudflare
```

## O que funciona e o que não

```js index.js
import { createHash, randomBytes } from "node:crypto";
import { Buffer } from "node:buffer";
import path from "node:path";
import fs from "node:fs";
import { EventEmitter } from "node:events";

export default {
  async fetch() {
    const r = {};
    r.hash = createHash("sha256").update("cuscuz").digest("hex").slice(0, 16);
    r.aleatorio = randomBytes(8).length + " bytes";
    r.base64 = Buffer.from("olá").toString("base64");
    r.caminho = path.join("fotos", "..", "docs", "a.pdf");

    const avisos = new EventEmitter();
    avisos.on("oi", (n) => (r.evento = `recebi ${n}`));
    avisos.emit("oi", 7);

    fs.writeFileSync("/tmp/nota.txt", "rascunho");
    r.discoDeMentira = fs.readFileSync("/tmp/nota.txt", "utf8");

    try {
      const { execSync } = await import("node:child_process");
      execSync("ls");
    } catch (e) { r.abrirPrograma = "não: " + e.message.split("\n")[0]; }
    return Response.json(r);
  },
};
```

```json wrangler.jsonc
{ "name": "tomadas", "main": "index.js", "compatibility_date": "2026-12-01" }
```

```text peça por peça
{
  hash: 'cdc13e78103051b3',
  aleatorio: '8 bytes',
  base64: 'b2zDoQ==',
  caminho: 'docs/a.pdf',
  evento: 'recebi 7',
  discoDeMentira: 'rascunho',
  abrirPrograma: 'não: The child_process.execSync method is not implemented'
}
```

O arquivo em `/tmp` existe **só naquele pedido**, na memória. Ele serve para bibliotecas que insistem em escrever num arquivo temporário, e não para guardar coisas.

## Ligar a compatibilidade

Pela documentação de dezembro de 2026, depende da data do seu [`wrangler.jsonc`](/conceitos/wrangler-jsonc):

| Data de compatibilidade | Faça |
| --- | --- |
| `2026-08-04` ou depois | **Nada**, já vem ligada |
| De `2024-09-23` a `2026-08-03` | `"compatibility_flags": ["nodejs_compat"]` |
| Antes disso | Atualize a data |

## Quem está na lista

| Situação | Módulos |
| --- | --- |
| Completos | `assert`, `buffer`, `crypto`, `events`, `path`, `stream`, `url`, `util`, `zlib`, `net`, `http`, `https` |
| Em parte | `dns`, `os`, `tls`, `perf_hooks` |
| Só o nome existe | `child_process`, `cluster` e parecidos: importam, e dão erro ao usar |

Prefira as peças da **web** quando houver as duas: `crypto.randomUUID()`, `fetch`, `URL`, `TextEncoder`. Elas funcionam no navegador, no Node e no Worker, sem nenhum ajuste.

## Escolher um pacote

**Antes de instalar**

```fluxo
Procure o nome do pacote com "cloudflare workers"
Instale e rode wrangler deploy --dry-run
Leia os avisos e o tamanho final
Rode a parte que usa o pacote no wrangler dev
Só então escreva o resto em volta dele
```

```ramos
O pacote não funciona
Leia a mensagem
Fala em child_process ou em arquivo .node -> precisa de um computador; procure outro ou use Containers
Fala em módulo não encontrado -> confira a data de compatibilidade
Passou do tempo de processamento -> o pacote é pesado demais para aquele pedido
Demora para começar -> ele faz trabalho ao ser importado; importe só onde usa
```

Exemplos que costumam trazer problema: processamento de imagem com programas nativos (`sharp`), navegadores automáticos (`puppeteer` comum) e bibliotecas que leem arquivos do projeto pelo caminho. Para os dois primeiros existem o [Cloudflare Images](/conceitos/cloudflare-images) e o [Browser Run](/conceitos/browser-run).

## Falar com bancos

O pacote `pg` (Postgres) e o `mysql2` funcionam, porque `net` e `tls` existem. Só que cada pedido abriria uma conexão nova, o que é lento e esgota o banco. Use o [Hyperdrive](/conceitos/hyperdrive) no meio.

> [!nao] `NODE_ENV` é trocado na montagem
>
> O Wrangler substitui `process.env.NODE_ENV` pelo texto certo ao montar o pacote. Algumas bibliotecas encolhem bastante com isso, porque a parte de desenvolvimento é jogada fora.

> [!atencao] Importou, não quer dizer que funciona
>
> Um módulo da linha "só o nome existe" passa na montagem e **quebra na hora do uso**, talvez semanas depois, num caminho raro. Teste a função que usa o pacote, e não apenas a página inicial.
