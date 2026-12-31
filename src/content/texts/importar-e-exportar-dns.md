> [!definicao]
>
> Um **arquivo de zona** é um texto com todos os registros do domínio, um por linha, em um formato antigo e universal chamado **BIND**. A Cloudflare lê e escreve esse formato.

> [!analogia] O caderno de receitas da avó
>
> Se as receitas só existem **na cabeça dela**, mudar de casa é um risco. Passadas para o caderno, vão em qualquer mala, e dá para conferir se faltou alguma.

```animacao
caderno-de-receitas-cloudflare
```

## A cara do arquivo

```text exemplo.zona
exemplo.com.br.        300  IN  A      192.0.2.10
www.exemplo.com.br.    300  IN  CNAME  exemplo.com.br.
exemplo.com.br.        300  IN  MX     10 mx.correio.example.
exemplo.com.br.        300  IN  TXT    "v=spf1 include:correio.example -all"
```

Nome, tempo de vida, `IN`, tipo e conteúdo.

## O ponto que derruba

Olhe o fim dos nomes: `exemplo.com.br.`, com um **ponto**. Ele quer dizer "acabou aqui".

Sem o ponto, alguns programas entendem que o nome continua e grudam o domínio de novo: `exemplo.com.br.exemplo.com.br`. A documentação pede o ponto em `CNAME`, `MX`, `NS`, `SRV` e `PTR`.

Um pequeno conferente, que lê o arquivo e reclama:

```js conferir.js
import { readFileSync } from "node:fs";

readFileSync("exemplo.zona", "utf8").trim().split("\n").forEach((linha, i) => {
  const [nome, , , tipo, ...resto] = linha.split(/\s+/);
  const destino = resto.at(-1);
  if (["CNAME", "MX", "NS", "SRV", "PTR"].includes(tipo) && !destino.endsWith("."))
    console.log(`linha ${i + 1}: ${nome} ${tipo} → falta o ponto depois de "${destino}"`);
});
```

De propósito, tirei o ponto do `CNAME` antes de rodar:

```bash
node conferir.js
```

```text saída
linha 2: www.exemplo.com.br. CNAME → falta o ponto depois de "exemplo.com.br"
```

## No painel

**Exportar**

```fluxo
Abra DNS, Records
Selecione Import and Export
Selecione Export
Guarde o arquivo com a data no nome
```

**Importar**

```fluxo
Abra DNS, Records
Selecione Import and Export
Escolha o arquivo
Desmarque Proxy imported DNS records se quiser tudo no cinza
Confira a lista
```

Desmarcar é a escolha prudente em uma [mudança com o site no ar](/conceitos/entrar-na-cloudflare-sem-derrubar).

## Pela API

Os mesmos dois botões, para um robô usar. Estes comandos vêm da documentação e pedem o seu [token](/conceitos/tokens-de-api-da-cloudflare):

```bash
curl "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/dns_records/export" \
  --header "Authorization: Bearer $CLOUDFLARE_API_TOKEN" > zona.txt

curl "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/dns_records/import" \
  --header "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --form "file=@zona.txt" --form "proxied=false"
```

O arquivo pode ter até 256 KiB, e a API aceita três importações por minuto.

## Comparar o antes e o depois

Exportou do provedor antigo e do novo? Ordene os dois e peça a diferença:

```bash
diff <(sort antigo.txt) <(sort novo.txt)
```

```diff só no arquivo antigo
3d2
< loja1900.exemplo.com.br. CNAME loja.plataforma.example.
```

O sinal `<` marca o que ficou para trás: a `loja1900`, aquela que a busca automática não adivinhou.

> [!sim] Um arquivo por mês
>
> Guarde a exportação em um repositório Git. O histórico conta quem mudou o quê, mesmo antes de você usar [Terraform](/conceitos/terraform-com-cloudflare).

> [!nao] Importar em cima do que já existe sem olhar
>
> Importar soma registros. Se havia um `A` antigo no mesmo nome, ficam dois, e metade das visitas vai para o servidor errado.

> [!atencao] O arquivo leva comentários junto
>
> A Cloudflare escreve os comentários e etiquetas depois de um `;`, no fim da linha. Outros provedores ignoram esse trecho. Na volta para a Cloudflare, eles são lidos de novo.
