> [!definicao]
>
> Toda regra da Cloudflare tem a mesma forma: **se** esta condição, **então** esta ação. Aqui estão as condições mais pedidas, prontas para copiar no modo **Edit expression**.

## A ordem

**Quem age primeiro**

```fluxo
Redirect Rules
URL Rewrite
Configuration e Origin Rules
WAF e limite de pedidos
Bulk Redirects
Cabeçalhos do pedido
Cache Rules
Snippets
```

Por isso um endereço redirecionado **nunca chega** ao WAF, e uma regra que olha o caminho pode ver o caminho **já reescrito**.

## Os campos

| Campo | Exemplo de valor |
| --- | --- |
| `http.host` | `loja.exemplo.com.br` |
| `http.request.uri.path` | `/fotos/bolo.jpg` |
| `http.request.uri.path.extension` | `jpg` |
| `http.request.uri.query` | `tam=300` |
| `http.request.method` | `POST` |
| `http.user_agent` | `Mozilla/5.0 ...` |
| `http.cookie` | todos os cookies, num texto |
| `http.referer` | de qual página a pessoa veio |
| `ip.src` | `203.0.113.77` |
| `ip.src.country` | `BR` |
| `ip.src.asnum` | o número da operadora |
| `ssl` | verdadeiro se veio por HTTPS |
| `cf.client.bot` | verdadeiro para robô bom conhecido |

## Os operadores

| Escreve | Quer dizer |
| --- | --- |
| `eq`, `ne` | igual, diferente |
| `lt`, `le`, `gt`, `ge` | menor, menor ou igual, maior, maior ou igual |
| `contains` | tem este pedaço |
| `in {"a" "b"}` | está na lista, sem vírgula |
| `in $lista` | está numa [lista da conta](/conceitos/listas-de-ip-na-cloudflare) |
| `wildcard "/fotos/*"` | combina com o molde, sem ligar para maiúscula |
| `strict wildcard` | o mesmo, ligando para maiúscula |
| `starts_with()`, `ends_with()` | começa com, termina com |
| `lower()` | passa tudo para minúscula antes de comparar |
| `and`, `or`, `not` | e, ou, não |

## Prontas: segurança

```text copie a que precisar
# arquivos que ninguém deveria pedir
ends_with(http.request.uri.path, "/.env") or http.request.uri.path contains "/.git/"

# admin só do escritório
starts_with(http.request.uri.path, "/admin") and not ip.src in $escritorio

# login de fora do Brasil (ação: Managed Challenge)
http.request.uri.path eq "/entrar" and not ip.src.country in {"BR"}

# métodos que o site não usa
not http.request.method in {"GET" "HEAD" "POST" "OPTIONS"}

# xmlrpc do WordPress
http.request.uri.path eq "/xmlrpc.php"
```

## Prontas: cache

```text condições de Cache Rules
# guardar páginas públicas
http.request.method eq "GET" and starts_with(http.request.uri.path, "/blog/")

# nunca guardar quem está logado (deixe por último)
http.cookie contains "sessao="
```

## Prontas: redirecionar

| Quero | Request URL | Target URL |
| --- | --- | --- |
| Tirar o `www` | `https://www.exemplo.com.br/*` | `https://exemplo.com.br/${1}` |
| Seção que mudou | `https://exemplo.com.br/blog/*` | `https://exemplo.com.br/noticias/${1}` |
| Domínio antigo | `http*://antigo.exemplo.com.br/*` | `https://exemplo.com.br/${2}` |

No terceiro, o primeiro `*` é o `s` de `https`. Por isso o caminho é `${2}`.

## O que cada regra faz

| Quero | Tipo de regra |
| --- | --- |
| Mandar para outro endereço | [Redirect Rules](/conceitos/redirecionamentos-na-cloudflare) |
| Muitos pares, um a um | [Bulk Redirects](/conceitos/redirecionar-em-massa) |
| Mudar o caminho em segredo | [URL Rewrite](/conceitos/reescrever-enderecos-na-cloudflare) |
| Pôr ou tirar cabeçalho | [Transform Rules](/conceitos/mudar-cabecalhos-na-cloudflare) |
| Trocar a porta da origem | [Origin Rules](/conceitos/origin-rules) |
| Uma exceção de configuração | [Configuration Rules](/conceitos/configuration-rules) |
| Guardar ou não | [Cache Rules](/conceitos/cache-rules) |
| Barrar ou desafiar | [Regras do WAF](/conceitos/regras-proprias-do-waf) |
| Um pouco de JavaScript | [Snippets](/conceitos/snippets-da-cloudflare) |

## Quantas cabem, em dezembro de 2026

| Tipo | Free | Pro | Business | Enterprise |
| --- | --- | --- | --- | --- |
| Redirect, Rewrite, Cache, Origin, Configuration | 10 | 25 | 50 | 300 |
| Regras próprias do WAF | 5 | 20 | 100 | 1.000 |
| Limite de pedidos | 1 | 2 | 5 | 100 |
| Snippets | 0 | 25 | 50 | 300 |

Uma regra com três condições unidas por `or` conta **uma vez**. É assim que se vive bem no Free.

> [!nao] O parêntese que faltou
>
> `a or b and c` é lido como `a or (b and c)`. Se a ideia era "a ou b, e também c", escreva `(a or b) and c`. Uma regra de bloqueio com esse erro pode barrar o site inteiro.

> [!atencao] Teste antes de salvar
>
> O **Rules simulator**, que antes se chamava Trace, mostra por quais regras um endereço passaria. Estava em beta em dezembro de 2026. E dê nome a cada regra com o motivo: "bloqueia xmlrpc, robôs em março" vale mais que "regra 7".
