> [!definicao]
>
> O **HTMLRewriter** altera uma página **enquanto ela atravessa** o Worker. Você diz "em todo link, faça isto", e ele aplica durante a passagem. O servidor de origem não muda, e a página não fica inteira na memória.

> [!analogia] A costureira na esteira
>
> As calças passam na esteira, uma atrás da outra. A costureira **não para a esteira**: quando vê uma sem botão, prega o botão e deixa seguir. Ela não precisa de uma sala para guardar todas as calças do dia.

```animacao
esteira-de-calcas-cloudflare
```

## O site antigo e o Worker na frente

O servidor abaixo faz o papel de um site velho, que ninguém quer mexer:

```js antigo.mjs
import http from "node:http";
http.createServer((q, r) => {
  r.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  r.end(`<html><head><title>Loja</title></head><body>
<h1>Promoção de Natal</h1>
<p id="saudacao">Olá!</p>
<img src="http://fotos.exemplo.com.br/a.jpg">
<a href="http://loja.exemplo.com.br/x">comprar</a>
<div class="rodape-velho">Feito em 2009</div>
</body></html>`);
}).listen(5311, "127.0.0.1");
```

```js index.js
export default {
  async fetch(request) {
    const nome = new URL(request.url).searchParams.get("nome") ?? "visitante";
    const pagina = await fetch("http://127.0.0.1:5311/");

    return new HTMLRewriter()
      .on("title", { element: (e) => e.append(" | Novo endereço") })
      .on("#saudacao", { element: (e) => e.setInnerContent(`Olá, ${nome}!`) })   // escapa o texto
      .on("a[href], img[src]", {
        element(e) {
          const atributo = e.tagName === "a" ? "href" : "src";
          e.setAttribute(atributo, e.getAttribute(atributo).replace("http://", "https://"));
        },
      })
      .on("img", { element: (e) => e.setAttribute("loading", "lazy") })
      .on(".rodape-velho", { element: (e) => e.remove() })
      .on("body", { element: (e) => e.prepend('<div class="aviso">Frete grátis hoje</div>', { html: true }) })
      .transform(pagina);
  },
};
```

```text a mesma página, depois da esteira
<html><head><title>Loja | Novo endereço</title></head><body><div class="aviso">Frete grátis hoje</div>
<h1>Promoção de Natal</h1>
<p id="saudacao">Olá, Ana&lt;script&gt;!</p>
<img src="https://fotos.exemplo.com.br/a.jpg" loading="lazy">
<a href="https://loja.exemplo.com.br/x">comprar</a>

</body></html>
```

Links em HTTPS, imagens que só carregam ao aparecer, rodapé retirado, aviso no topo. O `<script>` que veio no nome virou texto inofensivo, porque **`setInnerContent` escapa** o que recebe. Só o `{ html: true }` insere HTML de verdade, e ele ficou restrito a um texto nosso.

## Escolher os elementos

| Seletor | Pega |
| --- | --- |
| `a` | Todos os links |
| `a[href]` | Links que têm endereço |
| `.aviso` | A classe |
| `#menu` | O identificador |
| `div > p` | Parágrafos filhos diretos |
| `*` | Tudo |

## O que fazer com cada um

| Método | Efeito |
| --- | --- |
| `getAttribute` e `setAttribute` | Ler e trocar atributos |
| `before`, `after`, `prepend`, `append` | Pôr algo antes, depois ou dentro |
| `setInnerContent` | Trocar o conteúdo |
| `replace` | Trocar o elemento todo |
| `remove` | Tirar o elemento e o conteúdo |
| `removeAndKeepContent` | Tirar só a etiqueta |

## O texto chega aos pedaços

A página vem pela rede em partes, e uma frase pode ser cortada no meio. Quem procura "Promoção" num pedaço só pode não achar:

```js trecho
let texto = "";
const trocar = {
  text(pedaco) {
    texto += pedaco.text;
    if (pedaco.lastInTextNode) { pedaco.replace(texto.replace("Natal", "Verão")); texto = ""; }
    else pedaco.remove();
  },
};
```

Junte até `lastInTextNode` e só então troque.

```ramos
HTMLRewriter é a ferramenta certa?
Pense no que você controla
Eu mantenho o site -> mude o próprio site
O site é de um sistema fechado -> sim
Só preciso mudar um cabeçalho -> use Transform Rules
Quero trocar um script ou inserir um aviso em milhares de páginas -> sim
Preciso reorganizar a página inteira -> não, faça uma página nova
```

## Usos do dia a dia

- Inserir um aviso de manutenção em todas as páginas.
- Pôr o widget do [Turnstile](/conceitos/turnstile) num formulário antigo.
- Colocar o `nonce` da política de segurança em cada script.
- Trocar endereços durante uma mudança de domínio.

> [!nao] Guarde o resultado
>
> A alteração gasta processamento em cada pedido. Se a página é igual para todos, responda com `Cache-Control` e deixe o [cache](/conceitos/cache-dentro-do-worker) entregar as próximas.

> [!atencao] Uma mudança no site de lá quebra a sua
>
> O seletor `.rodape-velho` depende de o outro site continuar usando essa classe. Se ela mudar, nada dá erro: a troca só **para de acontecer**. Escreva um teste que confere o resultado e rode todo dia.
