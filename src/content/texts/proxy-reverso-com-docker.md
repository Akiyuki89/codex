```animacao
proxy-na-frente
```

## Com Caddy

```text Caddyfile
api.exemplo.com {
  reverse_proxy api:3000
}

exemplo.com {
  reverse_proxy web:3000
}
```

```yaml compose.yaml
services:
  proxy:
    image: caddy:2-alpine
    restart: unless-stopped
    ports: ["80:80", "443:443", "443:443/udp"]
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy-dados:/data

  api:
    image: minha-api
  web:
    image: meu-site

volumes:
  caddy-dados:
```

O Caddy pede e renova o certificado HTTPS sozinho. Basta o domínio apontar para o servidor.

> [!nao] Esquecer o volume `/data`
>
> É onde ficam os certificados. Sem ele, cada deploy pede novos, e o Let's Encrypt limita quantos você pode pedir por semana.

## Qual escolher

| | Caddy | Nginx | Traefik |
| --- | --- | --- | --- |
| **HTTPS automático** | Sim, sem configurar | Com ajuda do Certbot | Sim |
| **Configuração** | Muito curta | Longa e conhecida | Labels nos containers |
| **Descobre containers novos** | Não | Não | **Sim** |
| **Bom para** | A maioria | Quem já domina | Muitos serviços, que mudam muito |

> [!atencao] Traefik e o `docker.sock`
>
> Para descobrir containers, ele lê o socket do Docker, e quem lê o socket tem poder demais. Coloque um *socket proxy* no meio, que só deixe passar consultas. Veja [O docker.sock](/conceitos/docker-sock).

> [!sim] Diga à aplicação que há um proxy
>
> Para ela, todo acesso vem do IP do proxy. No Express, `app.set("trust proxy", 1)`. Assim, `req.ip` volta a ser o do visitante.
