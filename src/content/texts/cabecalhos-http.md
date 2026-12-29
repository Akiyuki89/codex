> [!definicao]
>
> Um **cabeçalho** HTTP é uma linha com nome e valor, como `Content-Type: text/html`. Ele vem antes do conteúdo e explica como tratá-lo: que formato é, por quanto tempo vale, quem pediu.

> [!analogia] A etiqueta da marmita
>
> Na geladeira do trabalho, cada marmita tem uma etiqueta: “**frango**”, “**vence sexta**”, “**é da Júlia**”. A etiqueta ajuda todo mundo a não abrir o pote errado. Mas ela foi escrita à mão por quem guardou. Nada impede alguém de escrever “é da Júlia” no próprio pote. Serve para **organizar**, e não para **provar**.

```animacao
etiqueta-da-marmita-cy
```

## No pedido: o que o cliente declara

| Cabeçalho | Diz | Pode confiar? |
| --- | --- | --- |
| `Host` | Com qual site quero falar | Só se estiver na sua lista |
| `User-Agent` | Que programa eu sou | Não |
| `Referer` | De que página eu vim | Não, e pode faltar |
| `Cookie` | Os [cookies](/conceitos/cookies-e-sessoes) deste site | Só depois de conferir a sessão |
| `Authorization` | A minha credencial | Só depois de validar |
| `X-Forwarded-For` | O IP de quem pediu ao [proxy](/conceitos/proxy-proxy-reverso-e-waf) | Só se o **seu** proxy escreveu |
| `Origin`, `Sec-Fetch-Site` | De que site partiu | Vindo de um navegador, sim: a página não consegue mudar |

A última linha é especial. Quem preenche é o navegador, e o JavaScript da página não altera. Isso protege **a pessoa que usa o navegador** de outros sites. Um programa fora do navegador escreve o que quiser.

## Na resposta: o que o servidor instrui

| Cabeçalho | Instrução |
| --- | --- |
| `Content-Type` | Trate como este formato |
| `Cache-Control` | Pode guardar? Por quanto tempo? |
| `Set-Cookie` | Guarde isto e me devolva depois |
| `Location` | Vá para lá |
| `Strict-Transport-Security` e companhia | [Cabeçalhos de segurança](/conceitos/cabecalhos-de-seguranca) |

## Três descuidos comuns

### O nome do site veio do pedido

O programa usa o `Host` para montar o link de “redefinir a senha”. Se alguém pede a redefinição com outro `Host`, o e-mail sai com o endereço errado. Fixe o endereço do site na configuração, e recuse nomes desconhecidos no Nginx.

### A página pessoal ficou guardada

Um cache no caminho guarda o boletim da Ana e entrega ao próximo que pedir. Resposta com dado de alguém leva `Cache-Control: no-store`.

### O servidor conta a versão

Quem está de fora descobre a versão exata sem esforço, e procura falhas dela.

---

No Nginx, o primeiro e o terceiro se resolvem assim:

```text nginx.conf
server_tokens off;

server {
  listen 443 ssl default_server;
  server_name _;
  ssl_certificate /srv/tls/outro.pem;
  ssl_certificate_key /srv/tls/outro.key;
  return 421;
}
```

Com um `Host` que não é nosso, a resposta foi `421`, “este pedido não é para mim”. E o cabeçalho `Server`, antes e depois:

```text
server: nginx/1.28.3
server: nginx
```

Esconder a versão diminui o barulho dos robôs. O que protege é [atualizar](/conceitos/atualizacoes-e-correcoes).

## A falha: texto do usuário dentro do cabeçalho

**Modelo mental.** Cada cabeçalho ocupa uma linha. Se um texto do usuário entra em um cabeçalho com uma **quebra de linha** junto, o que vem depois vira **outro cabeçalho**. É como escrever uma linha extra no recado de outra pessoa.

**Impacto.** Cookies plantados, respostas adulteradas e, com um cache no caminho, a resposta errada servida a muita gente.

**Como aparece.** `%0d` e `%0a`, que são a quebra de linha codificada, nos endereços do log.

**Como corrigir.** Use as funções da plataforma. O Node, por exemplo, recusa sozinho:

```text
ERR_INVALID_CHAR Invalid character in header content ["Location"]
```

> [!nao] Liberar acesso pelo User-Agent ou pelo Referer
>
> “Só o nosso aplicativo usa esse nome” dura até alguém ler um pedido. Para saber quem é, use [autenticação](/conceitos/autenticacao-e-autorizacao).

> [!atencao] Cabeçalho também vai para o log
>
> Se você registrar todos os cabeçalhos para investigar um defeito, vai guardar `Cookie` e `Authorization` junto. Quem ler esse log pode entrar como qualquer usuário. Mascare os dois antes de gravar.
