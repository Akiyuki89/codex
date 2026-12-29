> [!definicao]
>
> O PHP-FPM não fala com navegadores: precisa de um servidor web na frente. Em contêineres, cada um fica no seu, e o **Docker Compose** liga todos a partir de um arquivo só.

> [!analogia] Balcão e cozinha
>
> O balconista fala com o público e entrega o que está pronto na vitrine. O que é feito na hora ele **grita para a cozinha pelo nome**: “Bete, um misto!”. Se a Bete mudou de fogão, continua sendo a Bete. E o balconista não precisa das panelas dela.

```animacao
balcao-e-cozinha-php
```

## O arquivo

```yaml compose.yaml
services:
  web:
    build:
      context: .
      dockerfile: Dockerfile.web
    ports:
      - "127.0.0.1:8080:8080"
    depends_on:
      php:
        condition: service_healthy

  php:
    build: .
    environment:
      VERSAO: "1"
    healthcheck:
      test: ["CMD-SHELL", "php -r 'exit(@fsockopen(\"127.0.0.1\", 9000) ? 0 : 1);'"]
      interval: 2s
      retries: 10

  fila:
    build: .
    command: ["php", "trabalhador.php"]
    stop_grace_period: 30s
    restart: unless-stopped
```

Três serviços, e dois deles usam a **mesma imagem**: o `php` atende o site, e a `fila` roda outro comando.

- **`ports`** abre a porta 8080 só para o seu computador, por causa do `127.0.0.1`. Sem ele, qualquer um na rede alcança.
- **`healthcheck`** testa de tempos em tempos se o FPM aceita conexão.
- **`service_healthy`** faz o Nginx esperar por esse teste.

## O lado do Nginx

```dockerfile Dockerfile.web
FROM nginx:1.27-alpine
COPY site.conf /etc/nginx/conf.d/default.conf
COPY public /app/public
```

```nginx site.conf
server {
    listen 8080;
    root /app/public;

    location / {
        try_files $uri /index.php?$query_string;
    }

    location = /index.php {
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME /app/public/index.php;
        fastcgi_pass php:9000;
    }

    location ~ \.php$ { return 404; }
}
```

**`php:9000`** é o nome do serviço no Compose. O Docker sabe em que endereço ele está.

**`SCRIPT_FILENAME`** é o caminho do arquivo **dentro do contêiner do PHP**, e não no do Nginx. É por isso que os dois usam o mesmo `/app`.

O Nginx leva apenas a pasta `public`, com CSS e imagens. O código em `src` nunca chega a ele.

## Ligar e conferir

```bash
docker compose up -d --build
docker compose ps
```

```text saída
SERVICE   STATE     PORTS
fila      running   9000/tcp
php       running   9000/tcp
web       running   127.0.0.1:8080->8080/tcp
```

O `9000/tcp` do PHP aparece sem endereço à esquerda: só os outros contêineres chegam nele. É assim que deve ser. O FPM **não tem senha**, e quem alcança a porta executa código.

Três pedidos:

```text saída
/                 200  Floricultura do Nino, versão 1, atendida por f0bda7c21156
/saude            200  ok
/trabalhador.php  404  <html>
```

O nome no fim da primeira linha é o do contêiner. O terceiro mostra que `trabalhador.php` existe no projeto e não pode ser aberto pelo navegador.

## O erro 502

Quer dizer que o Nginx não conseguiu conversar com o PHP. As três causas de sempre:

| Causa | Como descobrir |
| --- | --- |
| O PHP não está de pé | `docker compose ps` e `docker compose logs php` |
| Nome ou porta errados | `fastcgi_pass` igual ao nome do serviço e à porta 9000 |
| O contêiner do PHP foi recriado e mudou de endereço | reinicie o Nginx, que guardou o antigo |

“File not found.” é outra história: a conversa funcionou, e o `SCRIPT_FILENAME` aponta para um caminho que não existe no contêiner do PHP.

## Desenvolver

Reconstruir a imagem a cada linha alterada seria lento. Um segundo arquivo, só para o seu computador, usa a pasta do projeto no lugar da cópia:

```yaml
# compose.override.yaml: o Compose lê sozinho
services:
  php:
    volumes:
      - .:/app
    environment:
      PHP_INI_SCAN_DIR: ":/app/config/local"
```

A pasta `config/local` traz um `.ini` com `opcache.validate_timestamps = 1`, para as mudanças aparecerem. Em produção, esse arquivo não existe.

## Tudo em um contêiner só?

Dá para pôr Nginx e FPM juntos, com um terceiro programa cuidando dos dois. Fica mais difícil saber qual deles caiu, e os logs se misturam. Se o que você quer é uma peça só, o [FrankenPHP](/conceitos/frankenphp) faz isso por natureza.

> [!nao] Banco no Compose é para desenvolver
>
> No seu computador, um serviço `postgres` com um volume é ótimo. Em produção, prefira um banco cuidado à parte, com cópia de segurança. Perder um contêiner do site não custa nada. Perder o do banco custa a empresa.

> [!atencao] O que fica
>
> Cada programa no seu contêiner, chamados pelo nome. O caminho do script vale no lado do PHP, e a porta 9000 nunca fica aberta para fora.
