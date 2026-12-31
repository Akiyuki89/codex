> [!definicao]
>
> **`_redirects`** é uma lista de endereços antigos e novos. **`_headers`** é uma lista de cabeçalhos para acrescentar em cada resposta. Os dois são arquivos de texto, **sem extensão**, dentro da pasta do site. A Cloudflare lê e obedece, mas não os entrega ao visitante.

> [!analogia] A escola que trocou as salas
>
> Na porta da sala velha há um aviso: "3º B agora é no segundo andar". Isso é o `_redirects`. Já nas caixas de material há etiquetas: "frágil", "não empilhar", "vale até dezembro". Isso é o `_headers`. O aviso manda a pessoa **para outro lugar**. A etiqueta diz **como tratar** o que ela recebeu.

```animacao
aviso-e-etiqueta-cloudflare
```

## Um site com endereços antigos

```json wrangler.jsonc
{
  "name": "receitas",
  "compatibility_date": "2026-12-01",
  "assets": { "directory": "./publico", "not_found_handling": "404-page" }
}
```

```text publico/_redirects
# antigo              novo                         código
/receita-bolo         /blog/bolo-de-fuba           301
/natal                /blog/bolo-de-fuba           302
/noticias/*           /blog/:splat                 301
/r/:ano/:nome         /blog/:nome                  301
/loja                 https://loja.exemplo.com.br  301
/faq                  /ajuda                       200
```

```text o que cada endereço antigo devolve
/receita-bolo            301 -> /blog/bolo-de-fuba 
/natal                   302 -> /blog/bolo-de-fuba 
/noticias/bolo-de-fuba   301 -> /blog/bolo-de-fuba 
/r/2019/bolo-de-fuba     301 -> /blog/bolo-de-fuba 
/loja                    301 https://loja.exemplo.com.br/ 
/faq                     200  Ajuda
```

- **`*`** pega qualquer coisa, e `:splat` repete o que foi pego.
- **`:nome`** pega **um pedaço** entre barras.
- **301** é para sempre. **302** é por enquanto, e é o que vale se você não escrever nada.
- **200** não muda o endereço: entrega outra página no lugar. Só funciona com páginas do mesmo site.

## Etiquetas nas respostas

```text publico/_headers
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin

/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

```text cabeçalhos da página e do JavaScript
/
Cache-Control: public, max-age=0, must-revalidate
referrer-policy: strict-origin-when-cross-origin
x-content-type-options: nosniff
x-frame-options: DENY

/assets/app-a1b2c3.js
Cache-Control: public, max-age=31536000, immutable
referrer-policy: strict-origin-when-cross-origin
x-content-type-options: nosniff
x-frame-options: DENY
```

A página continua sendo conferida a cada visita. O JavaScript, que tem **um código no nome**, fica guardado por um ano. Quando ele mudar, o nome muda junto.

Os três primeiros são [cabeçalhos de segurança](/conceitos/cabecalhos-de-seguranca). O mais forte deles, a [Content-Security-Policy](/conceitos/content-security-policy), também cabe aqui.

## A armadilha das regras que se somam

Um arquivo pode combinar com **duas** regras. A Cloudflare não escolhe uma: ela **junta** os valores com vírgula. Suponha que alguém acrescente uma exceção:

```text no fim do _headers
/assets/app-a1b2c3.js
  Cache-Control: public, max-age=60
```

```text o que o navegador recebe
Cache-Control: public, max-age=31536000, immutable, public, max-age=60
```

Dois prazos na mesma linha. Ninguém avisa, e o resultado fica por conta do navegador. Para **trocar** em vez de somar, retire o valor antigo com `!` antes:

```text no fim do _headers, corrigido
/assets/app-a1b2c3.js
  ! Cache-Control
  Cache-Control: public, max-age=60
```

```text agora sim
Cache-Control: public, max-age=60
```

Deixe o espaço depois do `!`. Sem ele, a documentação diz que o deploy é recusado.

## Onde esses arquivos não mandam

| Situação | Vale? |
| --- | --- |
| Arquivo entregue direto | Sim |
| Resposta feita pelo seu código no Worker | **Não**: escreva o cabeçalho no código |
| Redirecionar por país, cookie ou `?id=` | Não |
| Redirecionar outro domínio | Não: use [regras de redirecionamento](/conceitos/redirecionamentos-na-cloudflare) |

Quando um endereço combina com os dois arquivos, o **redirecionamento ganha**.

## Limites de dezembro de 2026

| | Limite |
| --- | --- |
| Redirecionamentos fixos | 2.000 |
| Redirecionamentos com `*` ou `:nome` | 100 |
| Regras no `_headers` | 100 |
| Tamanho de uma linha | 1.000 letras no `_redirects`, 2.000 no `_headers` |

Passou disso? Use o [redirecionamento em massa](/conceitos/redirecionar-em-massa), que fica no painel.

> [!nao] A ordem importa num e não no outro
>
> No `_redirects`, vale **a primeira linha** que combina: ponha as fixas antes das que têm `*`. No `_headers`, a ordem do arquivo não conta. As regras rodam em ordem alfabética do caminho.

> [!atencao] Cuidado com o 301
>
> O navegador **guarda** o 301 por muito tempo. Se você mandar `/promocao` para o lugar errado, quem já visitou continua indo para lá depois do conserto. Teste com 302 e troque para 301 quando tiver certeza.
