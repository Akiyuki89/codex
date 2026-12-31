> [!definicao]
>
> Esta receita põe um **servidor alugado** (VPS) atrás da Cloudflare do jeito completo: HTTPS nos dois trechos, cache ligado, porta fechada para estranhos e o IP certo nos registros. No fim, um teste prova cada item.

> [!analogia] A ponte levadiça
>
> Um castelo com muralha e fosso não serve de nada se a porta da cozinha dá direto para o bosque. A receita tem duas metades: **a ponte na frente**, por onde todos entram, e **a porta dos fundos lacrada**. Quem faz só a primeira tem um castelo bonito e aberto.

```animacao
ponte-levadica-cloudflare
```

## Antes de começar

Você precisa de: o domínio já [adicionado na Cloudflare](/conceitos/adicionar-dominio-na-cloudflare), um VPS com Nginx e acesso por SSH que **não dependa** das portas 80 e 443.

## A ordem

**Cinco passos, nesta sequência**

```fluxo
Instale o certificado de origem no Nginx
Modo SSL em Full (strict)
Nuvem laranja no registro do site
Firewall: 80 e 443 só para a Cloudflare
Confira pela frente e pelos fundos
```

Trocar a ordem dá os problemas clássicos. Nuvem antes do certificado dá o [erro 525 ou 526](/conceitos/erros-520-a-526). Firewall antes da nuvem tira o site do ar.

## O Nginx

Um exemplo completo, montado a partir da documentação. O certificado vem do [painel](/conceitos/certificado-de-origem):

```nginx trecho do site
server {
  listen 443 ssl;
  server_name exemplo.com.br;

  ssl_certificate     /etc/ssl/exemplo-origem.pem;
  ssl_certificate_key /etc/ssl/exemplo-origem.key;

  # o visitante de verdade, e só se o pedido veio da Cloudflare
  include /etc/nginx/cloudflare-ips.conf;   # linhas: set_real_ip_from FAIXA;
  real_ip_header CF-Connecting-IP;

  # a senha que uma regra da Cloudflare acrescenta
  if ($http_x_porta != "TROQUE-POR-UM-TEXTO-LONGO") { return 403; }

  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
    root /var/www/loja;
  }
  location / { proxy_pass http://127.0.0.1:8080; }
}

server {
  listen 80 default_server;
  return 444;   # desliga na cara de quem veio pelo IP
}
```

O arquivo de faixas se escreve sozinho, a partir da lista pública:

```text consulta real à lista da Cloudflare, três primeiras linhas
set_real_ip_from 173.245.48.0/20;
set_real_ip_from 103.21.244.0/22;
set_real_ip_from 103.22.200.0/22;
```

## Por que o IP precisa de cuidado

Sem ajuste, o servidor vê o **IP da Cloudflare** em todos os pedidos. O limite por IP do seu programa bloquearia todo mundo junto. O IP certo vem no cabeçalho `CF-Connecting-IP`. Mas cabeçalho qualquer um escreve. Este servidor de teste só acredita quando a senha confere:

```js origem.mjs
import http from "node:http";

const SENHA = "texto-longo-de-mentira";

http.createServer((pedido, resposta) => {
  const pelaFrente = pedido.headers["x-porta"] === SENHA;
  if (!pelaFrente) {
    resposta.writeHead(403);
    return resposta.end("entre pela frente\n");
  }
  resposta.end(`olá, visitante ${pedido.headers["cf-connecting-ip"]}\n`);
}).listen(5011, "127.0.0.1");
```

```text pela frente e pelos fundos, em 127.0.0.1
olá, visitante 203.0.113.77
entre pela frente
código 403
```

O segundo pedido tentou fingir um IP e nem passou da porta.

## No painel

1. **SSL/TLS**: Full (strict).
2. **SSL/TLS, Edge Certificates**: Always Use HTTPS.
3. **Rules, Transform Rules**: acrescentar o cabeçalho `x-porta` nos pedidos à origem.
4. **DNS**: nuvem laranja em `@` e `www`. O registro do e-mail fica cinza.

> [!nao] O IP antigo já vazou
>
> Se o domínio usou este VPS **antes**, o IP está em históricos públicos de DNS. Com o firewall fechado, saber o IP não basta. Se já houve ataque direto, peça um IP novo ao provedor **depois** de tudo pronto.

## Conferir

```bash
# pela frente: tem de responder 200, com cabeçalho cf-ray
curl -sI https://exemplo.com.br | grep -iE '^HTTP|cf-ray|cf-cache-status'

# pelos fundos, de outra rede: tem de falhar
curl -m 5 -k --resolve exemplo.com.br:443:IP_DO_VPS https://exemplo.com.br
```

Se o segundo comando mostrar o site, o passo do firewall não está feito.

## Uma alternativa mais curta

Com o [Tunnel](/conceitos/tunnel-com-nome-e-dominio), o servidor não abre porta nenhuma e dispensa a lista de IPs, a senha e o certificado de origem. Para um VPS novo, comece por ele. Esta receita serve melhor a quem já tem o Nginx funcionando e muitos sites nele.

> [!atencao] Frente aberta, fundos fechados
>
> Certificado, modo strict, nuvem, firewall. E o teste pelos fundos, que quase ninguém faz.
