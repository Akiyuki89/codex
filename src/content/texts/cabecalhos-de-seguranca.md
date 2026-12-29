> [!definicao]
>
> **Cabeçalhos de segurança** são instruções que o servidor manda junto da página para o **navegador** cumprir: só fale comigo por HTTPS, só rode scripts daqui, não me mostre dentro de outro site. São uma segunda barreira, para o dia em que a primeira falhar.

> [!analogia] O bilhete para a babá
>
> Você sai e deixa um **bilhete** na geladeira: “não abra a porta para estranhos”, “só a tia Lu pode buscar”, “nada de vídeos fora desta lista”. A babá é cuidadosa, mas não adivinha a sua regra. Sem bilhete, ela faz o que acha normal. E o bilhete não tranca a porta: ele orienta **quem já está dentro** quando aparece o imprevisto.

```animacao
bilhete-da-baba-cy
```

## O conjunto do portal

```text nginx.conf
add_header Strict-Transport-Security "max-age=300" always;
add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; report-to csp" always;
add_header Reporting-Endpoints 'csp="https://portal.escola.example/csp"' always;
add_header X-Content-Type-Options nosniff always;
add_header Referrer-Policy strict-origin-when-cross-origin always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
add_header Cross-Origin-Opener-Policy same-origin always;
```

| Cabeçalho | Em português |
| --- | --- |
| `Strict-Transport-Security` | Só fale comigo por HTTPS |
| `Content-Security-Policy` | Só carregue coisas destes lugares |
| `X-Content-Type-Options` | Não adivinhe o formato: acredite no `Content-Type` |
| `Referrer-Policy` | Ao sair daqui, não conte o endereço completo |
| `Permissions-Policy` | Esta página não usa câmera, microfone nem localização |
| `Cross-Origin-Opener-Policy` | Não divida a janela com outros sites |

O `always` faz o Nginx incluir o cabeçalho também nas páginas de erro.

## HSTS: suba o prazo aos poucos

Enquanto o prazo durar, o navegador **se recusa** a usar HTTP, e também não deixa ignorar um erro de certificado. É ótimo, e difícil de desfazer. Comece com 5 minutos (`300`), passe a uma semana e só depois a um ano (`31536000`). `includeSubDomains` vale para **todos** os subdomínios: confira se até o mais antigo tem HTTPS.

## CSP: a lista do que pode rodar

**Modelo mental.** Em uma falha de [XSS](/conceitos/codificacoes-url-base64-e-html), entra na página um código que não é seu. O navegador não sabe distinguir. O CSP dá a ele um critério.

Com `default-src 'self'`, até um script escrito dentro do nosso HTML foi barrado:

```text Console
Executing inline script violates the following Content Security Policy directive 'default-src 'self''. (…) The action has been blocked.
```

Se você precisa de scripts no HTML, marque os seus com um **nonce**, um número sorteado **a cada resposta**:

```js
const nonce = randomBytes(16).toString("base64");
// no cabeçalho:  script-src 'nonce-…' 'strict-dynamic'; object-src 'none'; base-uri 'none'
// na página:     <script nonce="…">
```

No teste, a página tinha dois scripts, um com o nonce e outro sem. Só o primeiro rodou.

## Primeiro escute, depois bloqueie

Ligar o CSP direto em um site antigo quebra coisas. O modo **Report-Only** só avisa:

```text nginx.conf
add_header Content-Security-Policy-Report-Only "default-src 'self'; report-uri /csp" always;
```

A página funcionou inteira, e o aviso chegou ao servidor:

```json portal.log
{"evento":"csp","diretiva":"script-src-elem","bloqueado":"inline","pagina":"https://portal.escola.example/so-relata"}
```

O `report-uri` é o jeito antigo, e o `report-to`, o novo. Até todos os navegadores suportarem o novo, use os dois. Depois de ligado, um aviso inesperado pode ser uma extensão do visitante, ou o primeiro sinal de uma invasão.

## Clickjacking: a moldura invisível

**Modelo mental.** Outro site abre o **seu** dentro de uma moldura transparente, por cima de um botão inocente. A pessoa pensa que clica em “ver foto” e clica em “confirmar” no seu site, com a conta dela.

**Impacto.** Qualquer ação de um clique só.

**Como aparece.** Pedidos à sua página com `Sec-Fetch-Dest: iframe` e `Sec-Fetch-Site: cross-site`.

**Como corrigir.** `frame-ancestors 'none'`, ou a lista de quem pode. O fórum tentou emoldurar o portal, e o Chromium recusou:

```text Console
Framing 'https://portal.escola.example/' violates the following Content Security Policy directive: "frame-ancestors 'none'". The request has been blocked.
```

O `X-Frame-Options: DENY` faz o mesmo em navegadores antigos.

## A armadilha do Nginx

Um arquivo do portal tinha a sua própria regra de cache. Ela apagou todas as outras:

```text nginx.conf
location = /apostila.txt { add_header Cache-Control "public, max-age=60"; alias /srv/app/apostila.txt; }
```

Pedimos o arquivo com `curl -I`:

```text resposta
HTTP/2 200
server: nginx
content-type: text/plain
cache-control: public, max-age=60
```

Nada de HSTS nem de CSP. Um `add_header` no nível de dentro **descarta** os herdados. Repita o conjunto com um `include`, ou, do Nginx 1.29.3 em diante, use [`add_header_inherit merge`](https://nginx.org/en/docs/http/ngx_http_headers_module.html).

- [ ] Você testou uma página, um arquivo, uma API e um erro `404`
- [ ] O CSP não tem `'unsafe-inline'` em scripts
- [ ] Alguém lê os relatórios

> [!nao] Copiar o CSP de outro site
>
> Ou ele quebra o seu, ou libera domínios que você nem usa. Comece com `default-src 'self'` em modo de relatório e acrescente só o que aparecer e fizer sentido.

> [!atencao] Um cabeçalho para deixar de usar
>
> O `X-XSS-Protection` ligava um filtro que os navegadores removeram, e que chegou a criar falhas. Se um relatório automático pedir, a resposta moderna é o CSP.
