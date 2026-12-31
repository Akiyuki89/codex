> [!definicao]
>
> Para criar um Worker você precisa de **dois arquivos**: um com o código e outro com a configuração. O comando `wrangler dev` roda os dois **no seu computador**, sem publicar e **sem conta**.

> [!analogia] O bolo de caneca
>
> Antes de encarar o bolo de três andares, a pessoa faz um **de caneca**: dois minutos, uma colher e já dá para provar. Deu certo, ela entende o forno e parte para o grande.

```animacao
bolo-de-caneca-cloudflare
```

## O que instalar antes

Só o **[Node.js](/conceitos/introducao-ao-nodejs)**, numa versão recente. Confira no terminal:

```text no terminal
node --version
```

## O jeito com assistente

```text no terminal
npm create cloudflare@latest -- meu-primeiro-worker
```

Ele faz perguntas. Escolha *Hello World example*, *Worker only* e *JavaScript*, e responda **não** quando perguntar se quer publicar. A pasta sai pronta:

```arvore
meu-primeiro-worker
  src
    index.js (o código)
  wrangler.jsonc (a configuração)
  package.json (os comandos do projeto)
  node_modules (o que foi instalado)
```

## O jeito manual, para entender

Vamos escrever os dois arquivos à mão. O **código** é uma página que cumprimenta e conta a hora:

```js index.js
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const nome = url.searchParams.get("nome") ?? "visitante";

    if (url.pathname === "/") {
      return new Response(`<h1>Olá, ${limpar(nome)}!</h1>\n`, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
    if (url.pathname === "/api/dobro") {
      const n = Number(url.searchParams.get("n"));
      if (!Number.isFinite(n)) return Response.json({ erro: "mande ?n=número" }, { status: 400 });
      return Response.json({ n, dobro: n * 2 });
    }
    return new Response("Página não encontrada\n", { status: 404 });
  },
};

const limpar = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
```

A **configuração** diz o nome, onde está o código e a data de compatibilidade:

```json wrangler.jsonc
{
  "name": "meu-primeiro-worker",
  "main": "index.js",
  "compatibility_date": "2026-12-01"
}
```

## Rodar e provar

```text no terminal
npx wrangler dev
```

Ele mostra um endereço, em geral `http://localhost:8787`. Abra no navegador ou chame pelo terminal. Aqui estão quatro pedidos à nossa cópia local:

```text a página, o nome, a conta e o erro
<h1>Olá, visitante!</h1>
<h1>Olá, Bia &lt;b&gt;!</h1>
{"n":21,"dobro":42}
{"erro":"mande ?n=número"} (400)
```

Veja o segundo pedido. A pessoa mandou `<b>` no nome, e a função `limpar` transformou em texto. Sem isso, qualquer um poderia enfiar código na sua página ([XSS](/conceitos/cross-site-scripting-xss)).

## Mude e veja mudar

Com o `wrangler dev` aberto, troque "Olá" por "Oi" e salve. Ele percebe e **recarrega sozinho**. Para parar, aperte `x` ou `Ctrl + C`.

**O ciclo do dia a dia**

```fluxo
Mude o código e salve
Atualize a página
Leia o erro no terminal, se houver
Repita até ficar bom
Publique com npx wrangler deploy
```

O último passo pede conta e está em [publicar um Worker](/conceitos/publicar-worker).

## Se algo não funcionar

```ramos
O que apareceu?
Leia a primeira linha do erro
Address already in use -> outro programa usa a porta; rode com --port 8788
Unexpected fields found -> há um nome errado no wrangler.jsonc
Could not resolve -> o caminho em "main" não existe
A página não muda -> confira se você salvou o arquivo certo
```

> [!nao] Existe um comando mais novo
>
> Em dezembro de 2026, a documentação recomenda o `cf` para projetos **novos**: `cf init meu-worker`. O Wrangler continua mantido e é o que a maioria dos projetos e tutoriais usa. A comparação está em [Wrangler](/conceitos/wrangler).

> [!atencao] Publicado é público
>
> O endereço `workers.dev` funciona para qualquer pessoa no mundo, sem senha. Não publique testes com dados de verdade, e não conte com "ninguém sabe o link": robôs acham endereços novos em minutos.
