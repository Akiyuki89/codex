> [!definicao]
>
> Um **proxy reverso** recebe as requisições da internet e as repassa para a aplicação, que fica escondida atrás dele.

```fluxo
Navegador: https na porta 443
nginx: cuida do TLS, da compressão e dos arquivos estáticos
Sua API: http em 127.0.0.1:3000
```

Com isso, a aplicação não precisa abrir a porta 443, nem ser root, nem cuidar de certificado.

## A configuração

```nginx /etc/nginx/sites-available/api
upstream minha_api {
    server 127.0.0.1:3000;
    keepalive 32;
}

server {
    listen 80;
    listen [::]:80;            # IPv6: localhost costuma cair aqui
    server_name api.exemplo.com;

    client_max_body_size 10m;

    location / {
        proxy_pass http://minha_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
    }
}
```

| Linha | Para que serve |
| --- | --- |
| `upstream` | As instâncias da aplicação. Com mais de uma, ele reparte o tráfego |
| `Host` | Sem ele, a aplicação não sabe qual domínio foi pedido |
| `X-Forwarded-For` | O IP real do visitante. Sem ele, todos parecem vir de `127.0.0.1` |
| `client_max_body_size` | O padrão é 1 MB. Acima disso, o upload recebe o erro 413 |

```bash
sudo ln -s /etc/nginx/sites-available/api /etc/nginx/sites-enabled/
sudo nginx -t                    # sempre valide
sudo systemctl reload nginx      # aplica sem derrubar conexões
```

## HTTPS gratuito

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.exemplo.com
sudo certbot renew --dry-run     # a renovação automática funciona?
```

O **certbot** pede o certificado ao Let's Encrypt, altera a configuração e agenda a renovação. O domínio já precisa apontar para o servidor, com a porta 80 aberta.

## WebSocket

Dentro do `location`, troque a linha do `Connection` por estas duas:

```nginx
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

## Lendo os erros

- **502:** o nginx não conseguiu falar com a aplicação. Ela está no ar? A porta é essa?
- **504:** ela demorou mais que o `proxy_read_timeout`.
- **413:** o envio passou do tamanho permitido.

O motivo exato está em `/var/log/nginx/error.log`.

> [!atencao] Confie só no seu proxy
>
> Qualquer cliente pode enviar um `X-Forwarded-For` falso. Na aplicação, aceite esse cabeçalho só quando ele vem do proxy. No Express, use `app.set("trust proxy", "loopback")`.
