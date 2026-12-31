> [!definicao]
>
> **Cloudflare Fonts** pega as fontes do **Google Fonts** usadas na sua página e passa a entregá-las pelo **seu próprio domínio**. O navegador deixa de abrir conexões com outros sites só para desenhar letras.

> [!analogia] O pão da outra padaria
>
> O café fica pronto, mas alguém precisa atravessar **duas ruas** para buscar o pão. Se a própria cafeteria tiver o **pão no balcão**, o café da manhã sai inteiro de uma vez.

```animacao
pao-no-balcao-cloudflare
```

## O caminho longo

O código que o Google Fonts manda copiar parece inocente:

```html pagina.html
<!doctype html>
<html lang="pt-BR">
  <head>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lora&display=swap" rel="stylesheet">
  </head>
  <body><h1>Receita de bolo</h1></body>
</html>
```

São dois sites novos. Um entrega a folha de estilo, e o outro, a fonte. Cada um pede procurar o endereço, abrir a conexão e combinar o cadeado, um depois do outro:

**Para desenhar o título**

```fluxo
Ler o HTML
Conectar em fonts.googleapis.com
Baixar o estilo e descobrir o nome do arquivo
Conectar em fonts.gstatic.com
Baixar a fonte
Desenhar o título com a letra certa
```

## O que muda no HTML

Com o recurso ligado, a borda reescreve a página enquanto ela passa: tira os links do Google e põe o estilo direto no HTML, apontando para `/cf-fonts/` no seu domínio.

Este programa imita a troca, para você ver a ideia. O resultado real tem mais detalhes:

```js trocar.mjs
import { readFileSync } from "node:fs";
const html = readFileSync("pagina.html", "utf8");
const familia = html.match(/family=([A-Za-z+]+)/)[1];
const estilo = `<style>@font-face{font-family:${familia};font-display:swap;src:url(/cf-fonts/${familia.toLowerCase()}.woff2) format("woff2")}</style>`;

const nova = html
  .replace(/\s*<link rel="preconnect" href="https:\/\/fonts[^>]*>/g, "")
  .replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, estilo);

const sites = (t) => new Set(t.match(/https:\/\/[a-z.]+/g) ?? []).size;
console.log(nova.split("\n").slice(2, 6).join("\n"));
console.log(`\nsites de terceiros: antes ${sites(html)}, depois ${sites(nova)}`);
```

O resultado:

```text saída
  <head>
    <style>@font-face{font-family:Lora;font-display:swap;src:url(/cf-fonts/lora.woff2) format("woff2")}</style>
  </head>
  <body><h1>Receita de bolo</h1></body>

sites de terceiros: antes 2, depois 0
```

## Dois ganhos

**Velocidade.** Somem duas conexões, e a fonte vem pela mesma estrada da página. O texto aparece com a letra certa mais cedo e pula menos.

**Privacidade.** Quando o navegador pede a fonte ao Google, o Google recebe o **IP** do visitante. Servindo pelo seu domínio, esse pedido não acontece. Vale contar isso a quem cuida da [LGPD](/conceitos/lgpd-na-cloudflare) na sua empresa.

## Ligando

Em **Speed > Settings > Content Optimization**, ligue **Cloudflare Fonts**. Para testar só em uma parte, use uma [Configuration Rule](/conceitos/configuration-rules). Um detalhe da documentação: o filtro dela precisa cobrir também os endereços que começam com `/cf-fonts/`, senão a página muda e a fonte não vem.

```text filtro da regra
starts_with(http.request.uri.path, "/blog/")
or starts_with(http.request.uri.path, "/cf-fonts/")
```

## Quando não funciona

| Situação | O que acontece |
| --- | --- |
| Fonte chamada com `@import` no CSS | Não é trocada |
| Fonte de outro serviço, que não o Google | Não é trocada |
| [APO](/conceitos/wordpress-com-apo) ligado | O recurso não age; o APO já cuida das fontes |
| Página com política CSP que proíbe estilo no HTML | A fonte é bloqueada |
| Página que ele não consegue tratar | Continua com o Google, sem quebrar |

**CSP** é um cabeçalho que lista de onde a página pode carregar coisas. Se você tem um, confira `style-src` e `font-src` antes de ligar.

## A alternativa sem a Cloudflare

Baixar os arquivos `.woff2` e servi-los como parte do site dá o mesmo resultado, com mais controle. O artigo [fontes na web](/conceitos/fontes-web) mostra como, e o Next.js já faz isso sozinho com o [next/font](/conceitos/next-font). O Cloudflare Fonts brilha em site pronto, em que ninguém quer mexer no código.

> [!nao] Seis pesos da mesma fonte
>
> Fino, normal, médio, negrito, itálico e itálico negrito são seis arquivos. Nenhum recurso compensa isso. Dois pesos resolvem quase todo site.

> [!atencao] Mostre o texto antes da fonte
>
> O `display=swap` no endereço do Google desenha o texto com uma letra comum e troca quando a certa chega. Sem ele, o visitante pode encarar um espaço em branco.
