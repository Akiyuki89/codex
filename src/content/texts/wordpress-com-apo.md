> [!definicao]
>
> O **APO**, sigla de *Automatic Platform Optimization*, guarda na borda as **páginas inteiras** de um site WordPress e as **renova sozinho** quando você publica ou edita.

> [!analogia] O jornal na banca
>
> O WordPress é uma redação que **escreve o jornal de novo** para cada leitor. O APO **imprime uma vez** e espalha pelas bancas. Saiu notícia? A redação avisa, e as bancas trocam a pilha na hora.

```animacao
jornal-na-banca-cloudflare
```

## Por que o WordPress precisa disso

Cada visita faz o WordPress acordar o PHP, consultar o banco dezenas de vezes e montar o HTML. Para um leitor comum, o resultado é **sempre o mesmo**. A Cloudflare já guardava as fotos e os estilos, mas não a página, e é a página que faz esperar.

Dá para guardar HTML com uma [Cache Rule](/conceitos/cache-rules), escrita à mão. O APO entrega isso pronto, com as exceções do WordPress já pensadas.

## O que ele guarda e o que deixa passar

A documentação de dezembro de 2026 lista os critérios. Este programa transforma os principais em perguntas, na ordem em que você deveria conferir:

```js apo.mjs
const cookiesQuePulam = ["wp-", "wordpress", "comment_", "woocommerce_", "edd_", "jetpack"];
const marcasAceitas = ["ref", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid", "srsltid"];

function apo({ metodo = "GET", url, cookies = [] }) {
  const u = new URL(url, "https://exemplo.com.br");
  if (!["GET", "HEAD"].includes(metodo)) return "origem: método " + metodo;
  const c = cookies.find((nome) => cookiesQuePulam.some((p) => nome.startsWith(p)));
  if (c) return "origem: cookie " + c;
  const p = [...u.searchParams.keys()].find((k) => !marcasAceitas.includes(k));
  if (p) return `origem: parâmetro ${p}`;
  return "borda";
}

const casos = [
  { url: "/receita-de-bolo" },
  { url: "/receita-de-bolo?utm_source=insta" },
  { url: "/?s=bolo" },
  { url: "/receita-de-bolo", cookies: ["wordpress_logged_in_x"] },
  { url: "/loja", cookies: ["woocommerce_items_in_cart"] },
  { url: "/wp-comments-post.php", metodo: "POST" },
];
for (const c of casos) console.log((c.url + (c.cookies ? " + cookie" : "")).padEnd(36), apo(c));
```

O resultado:

```text saída
/receita-de-bolo                     borda
/receita-de-bolo?utm_source=insta    borda
/?s=bolo                             origem: parâmetro s
/receita-de-bolo + cookie            origem: cookie wordpress_logged_in_x
/loja + cookie                       origem: cookie woocommerce_items_in_cart
/wp-comments-post.php                origem: método POST
```

Repare na segunda linha: as marcas de campanha não estragam o aproveitamento, como acontece na [chave do cache](/conceitos/chave-do-cache) comum. Já a busca, com `?s=`, vai sempre à origem.

## Instalando

**Do zero ao HIT**

```fluxo
Ponha o domínio na Cloudflare, com a nuvem laranja
No plano Free, contrate o APO em Speed, Settings, Content Optimization
No WordPress, instale o plugin oficial da Cloudflare
Entre com um token de API do modelo WordPress
Ligue o APO dentro do plugin
Visite uma página duas vezes, sem estar logado
```

O preço, em dezembro de 2026, é de **US$ 5 por mês** no plano Free. Do **Pro** para cima, já está incluído.

## Conferindo

A documentação sugere este comando, com o seu endereço no lugar do exemplo:

```bash
curl -s -o /dev/null -D - -A "CF" -H "accept: text/html" https://www.exemplo.com.br/ \
  | grep -iE "cf-cache-status|cf-apo-via|cf-edge-cache"
```

O que esperar quando está tudo certo:

| Cabeçalho | Valor | O que prova |
| --- | --- | --- |
| `cf-cache-status` | `HIT` | A página veio da borda |
| `cf-apo-via` | `tcache` ou `cache` | O APO está agindo |
| `cf-edge-cache` | `cache,platform=wordpress` | O plugin está ativo |

Se o último não aparece, o plugin não está falando com a Cloudflare.

## Com outros plugins de cache

Dois sistemas guardando a mesma página dão confusão: você publica, um limpa e o outro devolve a velha. A recomendação é **desligar** WP Rocket, W3 Total Cache e parecidos ao começar, confirmar que o APO funciona e só depois testar religar um deles, com cuidado.

O APO não aceita WordPress no modo **multisite** pelo plugin.

## Vale a pena?

```ramos
APO no meu WordPress?
Como é o site?
Blog, notícias, institucional -> sim, o ganho é grande
Loja com muita gente navegando -> sim, a vitrine fica rápida
Área de membros, quase todos logados -> não, ninguém recebe cópia
Já está no plano Pro -> sim, você já paga por ele
```

> [!nao] Testar logado e achar que não funciona
>
> Você é o administrador, tem o cookie do WordPress e sempre recebe a página da origem, com `DYNAMIC`. Isso está certo. Teste em uma janela anônima ou com o `curl`.

> [!atencao] Servidor barato fica valente
>
> Com as páginas na borda, uma hospedagem modesta aguenta uma notícia que viralizou. O que ainda a derruba é a busca e o painel, que nunca são guardados.
