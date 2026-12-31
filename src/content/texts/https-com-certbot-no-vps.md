> [!definicao]
>
> O **Certbot** é um programa que pede certificados à **Let's Encrypt**, uma autoridade gratuita, e configura o Nginx para usá-los.

> [!analogia] O cartório que visita
>
> O cartório só reconhece que a casa é sua se for **até o endereço** e encontrar um papel que ele pediu. Se o endereço está errado, ou o portão trancado, ele volta sem carimbar.

```animacao
cartorio-que-visita-vps
```

## Antes

```bash
dig +short recados.exemplo.com
curl -I http://recados.exemplo.com
```

O primeiro mostra o IP do VPS. O segundo responde alguma coisa do Nginx. Sem isso, o Certbot vai falhar.

## Instalar e emitir

```bash
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/local/bin/certbot
sudo certbot --nginx -d recados.exemplo.com -d api.recados.exemplo.com
```

Ele pede um e-mail e o aceite dos termos. No fim, os dois nomes atendem em `https`, e o `http` redireciona.

## A renovação

```bash
sudo certbot renew --dry-run
systemctl list-timers | grep certbot
```

A primeira linha **ensaia** a renovação. A segunda mostra o despertador que roda sozinho.

## O que ele mudou no Nginx

```nginx
listen 443 ssl;
ssl_certificate /etc/letsencrypt/live/recados.exemplo.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/recados.exemplo.com/privkey.pem;
```

Não copie esses arquivos para outro lugar. A renovação troca os originais, e a cópia vence.

## Quando falha

| Mensagem | Causa |
| --- | --- |
| `Timeout during connect` | Porta 80 fechada, no ufw ou no painel |
| `NXDOMAIN` | O nome não existe no DNS |
| `unauthorized` ou `404` | O DNS aponta para outra máquina, ou há um `AAAA` antigo |
| `too many certificates` | Muitas tentativas: use `--dry-run` até acertar |

## Conferir de fora

```bash
curl -I https://recados.exemplo.com
openssl s_client -connect recados.exemplo.com:443 -servername recados.exemplo.com </dev/null 2>/dev/null | openssl x509 -noout -dates
```

A segunda linha mostra até quando o certificado vale.

> [!sim] Já usa Docker? Veja o Caddy
>
> No [caminho com Compose](/conceitos/front-api-e-banco-com-compose-no-vps), o Caddy cuida do certificado sem Certbot.

> [!nao] Fechar a porta 80 depois de ligar o HTTPS
>
> A renovação passa por ela, e o redirecionamento também.

> [!atencao] Atualize os endereços
>
> Depois do HTTPS, `WEB_URL` e `VITE_API_URL` precisam começar com `https://`. O front exige novo build.
