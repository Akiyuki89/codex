> [!definicao]
>
> **Compressão** é enviar o arquivo **menor** e deixar o navegador **abrir** do outro lado. A Cloudflare faz isso com HTML, CSS, JavaScript, JSON e outros textos, sem você pedir.

> [!analogia] O saco a vácuo
>
> Um edredom ocupa a mala inteira. No **saco a vácuo**, vira uma folha. Chegando lá, você abre e ele volta ao normal. Já uma **garrafa** não encolhe por mais que se tire o ar: ela não tem ar para tirar.

```animacao
edredom-a-vacuo-cloudflare
```

## A conversa

O navegador avisa o que sabe abrir, no cabeçalho `Accept-Encoding`. O servidor escolhe um e avisa qual usou, em `Content-Encoding`. Aqui, no `robots.txt` do site da Cloudflare:

```text o mesmo arquivo, pedido de três jeitos
identity 1099 bytes
gzip     544 bytes, com gzip
br       545 bytes, com br
```

`identity` quer dizer "sem comprimir". Os dois formatos cortaram quase a metade. Em um arquivo pequeno como este, eles empatam.

## Os três formatos

| Nome | No cabeçalho | Na Cloudflare |
| --- | --- | --- |
| **Gzip** | `gzip` | Ligado, entendido por todos |
| **Brotli** | `br` | Ligado, o preferido |
| **Zstandard** | `zstd` | Só com uma regra |

Quanto cada um encolhe depende do conteúdo. Este teste usa uma página repetitiva, como são as listas de produtos, e dados sorteados, que se comportam como uma foto:

```js encolher.mjs
import { brotliCompressSync, constants, gzipSync, zstdCompressSync } from "node:zlib";
import { createHash } from "node:crypto";

const pagina = Buffer.from(Array.from({ length: 800 }, (_, i) =>
  `<li class="produto"><a href="/produtos/${i}">Produto ${i}</a><span>R$ ${(i * 37) % 900},90</span></li>`).join("\n"));
const foto = Buffer.concat(Array.from({ length: 2500 }, (_, i) => createHash("sha256").update(String(i)).digest()));

const br = (b) => brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } });
for (const [nome, b] of [["página", pagina], ["foto", foto]]) {
  const parte = (f) => String(Math.round(f(b).length / b.length * 100)).padStart(4) + "%";
  console.log(nome.padEnd(7), "gzip", parte(gzipSync), " brotli", parte(br), " zstd", parte(zstdCompressSync));
}
```

```text tamanho final, em relação ao original
página  gzip    9%  brotli    4%  zstd    4%
foto    gzip  100%  brotli  100%  zstd  100%
```

A página some quase toda. A "foto" não encolhe nada, e é por isso que ninguém comprime JPEG, vídeo ou ZIP: eles já foram comprimidos ao nascer.

## O que a Cloudflare comprime sozinha

- **Tipos de texto**: HTML, CSS, JavaScript, JSON, XML, SVG e algumas fontes.
- Respostas **200**, **403** e **404**. As outras seguem como vieram.
- A partir de **48 bytes** no Gzip e **50** no Brotli e no Zstandard.

Se a origem já manda comprimido e nada precisa ser alterado no meio, ela repassa. Entre a borda e a origem, a conversa é em Gzip ou Brotli. Vale ligar a compressão também no seu servidor: menos dado na segunda viagem.

## Compression Rules

As regras existem em todos os planos (10, 25, 50 e 300). Em **Rules > Overview > Create rule > Compression Rule**, as opções são:

| Opção | Efeito |
| --- | --- |
| Enable Zstandard | Prefere Zstandard; se não der, Brotli, Gzip ou nada |
| Enable Brotli and Gzip | O padrão |
| Disable compression | Não comprime |
| Custom | Você escolhe a ordem |

O Zstandard aparece como **beta** no painel em dezembro de 2026. Ele costuma comprimir mais depressa, com tamanho parecido. Para usá-lo em páginas:

```json regra.json
{
  "rules": [
    {
      "description": "Zstandard nas páginas",
      "expression": "http.response.content_type.media_type eq \"text/html\"",
      "action": "compress_response",
      "action_parameters": {
        "algorithms": [{ "name": "zstd" }, { "name": "brotli" }, { "name": "gzip" }, { "name": "auto" }]
      }
    }
  ]
}
```

A lista é uma **ordem de preferência**: vale o primeiro que o navegador souber abrir. O `auto` no final é a rede de segurança. A fase é `http_response_compression`.

## Quando desligar

- **Resposta em tempo real**, como eventos ou texto gerado aos poucos. A compressão pode segurar pedaços para juntar mais.
- **Quando você precisa do `Content-Length`**. Ao comprimir, a Cloudflare pode tirar esse cabeçalho, e uma barra de progresso de download perde a conta.

Nos dois casos há um jeito sem regra: a origem manda `Cache-Control: no-transform`, que proíbe qualquer intermediário de mexer no conteúdo.

> [!nao] Achar que a compressão resolve imagem pesada
>
> Uma foto de 4 MB continua com 4 MB. Para imagem, o caminho é tamanho certo e formato moderno, como em [transformar imagens pela URL](/conceitos/transformar-imagens-pela-url).

> [!atencao] Meça o que viaja
>
> No navegador, a aba Rede mostra dois números: o transferido e o tamanho real. Se os dois forem iguais em um arquivo de texto, ele está indo sem compressão.
