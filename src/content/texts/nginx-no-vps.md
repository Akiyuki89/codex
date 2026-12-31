> [!definicao]
>
> O **Nginx** é um servidor web. No VPS ele faz dois papéis: **entrega arquivos** e **repassa** pedidos para outro programa, o que se chama proxy reverso.

> [!analogia] O recepcionista
>
> Pediram um folheto? Ele tem no balcão e **entrega na hora**. Querem falar com o gerente? Ele **liga para o ramal** e traz a resposta. Se o ramal não atende, a culpa não é dele.

```animacao
recepcionista-do-predio-vps
```

## 1. Instalar

```bash
sudo apt install -y nginx
```

Abra o IP no navegador: aparece a página "Welcome to nginx!".

## 2. O site pronto

O build do front pode ser feito no seu computador. Envie só a pasta:

```bash
cd web
VITE_API_URL=https://api.recados.exemplo.com npm run build
ssh deploy@203.0.113.10 'sudo mkdir -p /srv/recados/web && sudo chown deploy /srv/recados/web'
rsync -av --delete dist/ deploy@203.0.113.10:/srv/recados/web/
```

A barra no fim de `dist/` importa: ela copia o **conteúdo** da pasta.

## 3. A configuração

```nginx /etc/nginx/sites-available/recados
server {
    listen 80;
    server_name recados.exemplo.com;
    root /srv/recados/web;

    location / {
        try_files $uri $uri/ /index.html;
    }
}

server {
    listen 80;
    server_name api.recados.exemplo.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

| Linha | Faz |
| --- | --- |
| `server_name` | Escolhe o bloco pelo nome do pedido |
| `try_files` | Procura o arquivo; se não houver, entrega o `index.html` |
| `proxy_pass` | Repassa para a API |
| `X-Forwarded-For` | Conta à API o IP do visitante de verdade |

## 4. Ligar

```bash
sudo ln -s /etc/nginx/sites-available/recados /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

O `nginx -t` confere o arquivo. O `reload` troca a configuração sem derrubar ninguém.

## Testado

Em um Ubuntu 24.04 de laboratório, `/sobre` respondeu 200 com a página, e a API respondeu 200. Depois parei a API de propósito:

```text
HTTP/1.1 502 Bad Gateway
```

E em `/var/log/nginx/error.log`:

```text
connect() failed (111: Connection refused) while connecting to upstream
```

É assim que se lê um 502: vá olhar o `pm2 ls`, e não o Nginx.

## Compactar

O Ubuntu liga o gzip só para HTML. Para JavaScript e CSS, crie:

```nginx /etc/nginx/conf.d/gzip.conf
gzip_types text/css application/javascript application/json image/svg+xml;
gzip_min_length 1024;
```

No laboratório, o JavaScript do Recados passou de 218.714 para **79.910 bytes** pela rede, com essas duas linhas.

> [!sim] Upload grande dá 413
>
> O limite padrão do Nginx é 1 MB. Ponha `client_max_body_size 10m;` no bloco da API.

> [!nao] Abrir a porta 3000 no firewall para testar
>
> Teste por dentro, com `curl http://127.0.0.1:3000/saude`.

> [!atencao] "403 Forbidden" no front
>
> O Nginx não consegue ler a pasta. Site dentro de `/home/deploy` costuma dar nisso. Use `/srv`.
