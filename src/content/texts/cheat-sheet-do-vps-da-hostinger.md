> [!definicao]
>
> Uma **cola** para montar e cuidar de um VPS com Ubuntu. Preços de dezembro de 2026.

## A ordem

**Do zero ao ar**

```fluxo
Chave SSH, compra e Ubuntu LTS
Usuário deploy, senha desligada, atualizações sozinhas
Firewall no painel e na máquina
Registros A para o IP
Node, PM2 e Nginx; ou Docker Compose
HTTPS
Backup, e o ensaio da volta
```

## Comandos

| Preciso | Comando |
| --- | --- |
| Entrar | `ssh deploy@IP` |
| Atualizar | `sudo apt update && sudo apt upgrade` |
| Ver portas | `sudo ss -ltnp` |
| Ver disco | `df -h` |
| Ver memória | `free -m` |
| Testar o Nginx | `sudo nginx -t` |
| Recarregar o Nginx | `sudo systemctl reload nginx` |
| Log do Nginx | `sudo tail -f /var/log/nginx/error.log` |
| Ver a API | `pm2 ls` e `pm2 logs` |
| Trocar a versão | `pm2 reload recados-api` |
| Subir o Compose | `docker compose up -d --build` |
| Log do Compose | `docker compose logs -f` |
| Ensaiar o certificado | `sudo certbot renew --dry-run` |

## Nginx mínimo

```nginx
server {
    listen 80;
    server_name exemplo.com;
    root /srv/site;
    location / { try_files $uri $uri/ /index.html; }
    location /api/ { proxy_pass http://127.0.0.1:3000/; }
}
```

A barra no fim do `proxy_pass` tira o `/api` do caminho.

## Planos

| Plano | Máquina | Entrada | Renovação |
| --- | --- | --- | --- |
| KVM 1 | 1 vCPU, 4 GB, 50 GB | R$ 29,99 | R$ 59,99 |
| KVM 2 | 2 vCPU, 8 GB, 100 GB | R$ 42,99 | R$ 77,99 |

## Todo mês

- `sudo apt update && sudo apt upgrade`, e reiniciar se ele pedir.
- `df -h`.
- Restaurar um backup em um banco de ensaio.
- Conferir quem está em `~/.ssh/authorized_keys`.

> [!atencao] Tudo aqui serve em outro VPS
>
> Muda o painel e o firewall de fora. O que roda dentro da máquina é o mesmo Ubuntu.
