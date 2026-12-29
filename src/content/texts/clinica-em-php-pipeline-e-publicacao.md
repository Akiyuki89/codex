> [!definicao]
>
> O **pipeline** é a esteira que confere e empacota cada mudança. A **imagem** é o pacote: o sistema com o PHP certo dentro. **Publicar** é trocar o que está no ar por esse pacote, de preferência sem ninguém perceber.

> [!analogia] A troca da guarda
>
> O soldado novo chega, **para ao lado** do antigo, confere o posto e só então o outro sai. Nunca há um segundo de portão vazio. Se o novo chega sem o uniforme, volta para o quartel, e o antigo continua ali. O turista fotografa e nem repara que mudou.

```animacao
troca-da-guarda-php
```

## A esteira

```yaml .github/workflows/clinica.yml
name: clinica
on:
  push: { branches: [main] }
  pull_request:

permissions:
  contents: read

concurrency:
  group: clinica-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  conferir:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    services:
      postgres:
        image: postgres:17-alpine
        env: { POSTGRES_USER: lia, POSTGRES_PASSWORD: laboratorio, POSTGRES_DB: clinica_teste }
        ports: ["5432:5432"]
        options: --health-cmd "pg_isready -U lia" --health-interval 2s --health-retries 20
      redis:
        image: redis:8-alpine
        ports: ["6379:6379"]
    steps:
      - uses: actions/checkout@v7
      - uses: shivammathur/setup-php@v2
        with: { php-version: "8.6", extensions: "pdo_pgsql, redis, apcu, pcntl", coverage: none }
      - run: composer install --no-interaction --prefer-dist
      - run: cp .env.exemplo .env && php artisan key:generate
      - run: composer audit
      - run: composer lint
      - run: composer camadas
      - run: composer tipos
      - run: composer test

  publicar:
    needs: conferir
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    environment: producao
    permissions: { contents: read, packages: write }
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with: { registry: ghcr.io, username: "${{ github.actor }}", password: "${{ secrets.GITHUB_TOKEN }}" }
      - uses: docker/build-push-action@v7
        with:
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

A ordem é por preço: estilo e camadas levam segundos, e os testes vêm por último. O PostgreSQL da esteira é da **mesma versão** da clínica.

A etapa de publicar guarda a imagem com o código do envio na etiqueta. Nunca `latest`: “qual versão está no ar?” precisa ter resposta.

:::nota
Este arquivo foi conferido com o `actionlint`, que lê o formato. Ele não rodou no GitHub.
:::

## A imagem

```dockerfile Dockerfile
# 1. as bibliotecas, sem as de desenvolvimento
FROM composer:2 AS bibliotecas
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist --ignore-platform-reqs
COPY . .
RUN composer dump-autoload --no-dev --classmap-authoritative --no-scripts

# 2. a imagem que vai para a rua
FROM php:8.6-fpm-alpine
COPY --from=ghcr.io/php/pie:bin /pie /usr/local/bin/pie
RUN apk add --no-cache libpq \
 && apk add --no-cache --virtual .montar $PHPIZE_DEPS postgresql-dev bison libtool unzip git \
 && docker-php-ext-install -j2 pdo_pgsql pcntl \
 && pie install --no-interaction phpredis/phpredis \
 && pie install --no-interaction apcu/apcu \
 && apk del .montar && rm -rf /root/.pie /root/.config/pie /usr/local/bin/pie
COPY publicar/pool.conf /usr/local/etc/php-fpm.d/zz-clinica.conf
COPY publicar/clinica.ini /usr/local/etc/php/conf.d/zz-clinica.ini
WORKDIR /app
COPY --from=bibliotecas --chown=root:root /app /app
RUN rm -f bootstrap/cache/*.php && php artisan package:discover -q \
 && php artisan route:cache -q && php artisan event:cache -q \
 && chown -R www-data storage bootstrap/cache
USER www-data
ENTRYPOINT ["/app/publicar/ligar.sh"]
CMD ["php-fpm"]
```

- **Duas etapas**: o Composer monta a pasta `vendor`, e só o resultado segue viagem. Ficou com 228 MB.
- **PIE** é o instalador de extensões que tomou o lugar do `pecl`, que já não vem na imagem do PHP 8.6.
- **Sem segredos**: o `.dockerignore` barra o `.env`. A senha chega pelo ambiente, ao ligar.
- **`USER www-data`**, e os arquivos pertencem ao `root`. Quem invadir o PHP não consegue mudar o código.

Rotas e eventos já vão em cache. A **configuração**, não: ela depende das variáveis de cada lugar, e por isso é guardada ao ligar:

```bash publicar/ligar.sh
#!/bin/sh
# a configuração vem do ambiente, e por isso só pode ser guardada aqui, ao ligar
set -e
php artisan config:cache -q
exec "$@"
```

O `exec` faz o PHP tomar o lugar do script. Sem ele, o sinal de desligar pararia no script, e o PHP seria morto no meio de um pedido.

## Uma imagem, vários trabalhos

```yaml compose.yaml
x-clinica: &clinica
  image: clinica:${VERSAO:-local}
  env_file: publicar/ambiente.env
  depends_on:
    banco: { condition: service_healthy }
    redis: { condition: service_healthy }
  read_only: true
  tmpfs: [/tmp, "/app/bootstrap/cache:uid=82", "/app/storage/framework:uid=82"]
  restart: unless-stopped
  mem_limit: 512m

x-depois: &depois-de-migrar
  depends_on:
    migrar: { condition: service_completed_successfully }

services:
  migrar:
    <<: *clinica
    command: php artisan migrate --force --isolated
    restart: "no"

  php:
    <<: [*depois-de-migrar, *clinica]
    build: .

  web:
    image: nginx:1.27-alpine
    volumes:
      - ./publicar/nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - ./publicar/nginx-php.conf:/etc/nginx/clinica-php.conf:ro
    ports: ["127.0.0.1:18471:8080"]      # a 8081 fica de fora
    depends_on: [php]

  carteiro:
    <<: [*depois-de-migrar, *clinica]
    command: php artisan avisos:levar

  fila:
    <<: [*depois-de-migrar, *clinica]
    command: php artisan queue:work --max-time=3600 --sleep=1
    stop_grace_period: 20s
    deploy: { replicas: 2 }

  banco:
    image: postgres:17-alpine
    environment: { POSTGRES_USER: lia, POSTGRES_PASSWORD: laboratorio, POSTGRES_DB: clinica }
    volumes: [dados:/var/lib/postgresql/data]
    healthcheck: { test: pg_isready -U lia, interval: 1s, retries: 30 }

  redis:
    image: redis:8-alpine
    command: redis-server --appendonly yes
    healthcheck: { test: redis-cli ping, interval: 1s, retries: 30 }

volumes:
  dados:
```

O mesmo pacote liga o site, a fila, o carteiro e a migração. Só muda o comando. `read_only` tranca o disco: o sistema só escreve em pastas de memória.

**`service_completed_successfully`** faz todos esperarem a migração terminar. Na primeira tentativa não havia essa linha: o carteiro ligou antes, procurou a tabela `avisos` e caiu.

## Trocar sem parar

Pusemos um programa pedindo a agenda sem descanso e trocamos o contêiner do PHP, de três jeitos:

| Jeito | O que o paciente viu |
| --- | --- |
| recriar o contêiner | erro 502, e **não voltou mais** |
| o mesmo, com o Nginx perguntando de novo o endereço | erros por 0,1 segundo |
| ligar o novo ao lado, e depois desligar o velho | nenhum erro |

No primeiro caso, o PHP estava ótimo. O contêiner novo ganhou **outro endereço**, e o Nginx continuou batendo no antigo. Ele pergunta uma vez, ao ligar, e guarda a resposta. As linhas `resolver` e `resolve`, no `upstream`, fazem com que pergunte de novo:

```nginx publicar/nginx.conf
# pergunta de novo o endereço do php: ele muda a cada publicação
upstream clinica {
    zone clinica 64k;
    resolver 127.0.0.11 valid=2s;
    server php:9000 resolve;
}
```

E a troca, em um script:

```bash publicar/trocar.sh
#!/bin/sh
# troca o php sem parar: liga os novos ao lado, espera, e só então desliga os antigos
set -eu
antigos=$(docker compose ps -q php)
quantos=$(echo "$antigos" | wc -l)

docker compose run --rm migrar
docker compose up -d --no-deps --no-recreate --scale php=$((quantos * 2)) php
sleep 5                                       # o Nginx descobre os novos em até 2 segundos
docker stop $antigos && docker rm $antigos

docker compose up -d --no-deps carteiro fila  # estes podem piscar: ninguém espera por eles
```

O PHP-FPM termina o que está fazendo antes de sair, e por isso ninguém fica no meio do caminho.

## Banco: primeiro abre, depois fecha

Durante a troca, o código velho e o novo usam o **mesmo banco**. Uma migração que apaga uma coluna quebra o velho na hora. Faça em duas publicações: na primeira, acrescente. Na segunda, quando ninguém mais usar, remova.

E a volta? A imagem anterior continua guardada. Voltar é o mesmo script com a etiqueta de ontem. O banco não volta junto, e é mais um motivo para só acrescentar.

- [ ] Uma mudança errada para na esteira, antes da imagem.
- [ ] Sei dizer, pela etiqueta, o que está no ar.
- [ ] Troquei a versão com gente usando, e contei zero erros.
- [ ] Voltei para a versão de ontem uma vez, para treinar.

> [!nao] E o Kubernetes?
>
> Ele faz esta troca lado a lado sozinho, e muito mais. Para uma clínica em um servidor, um arquivo de compose e um script de dez linhas dão conta, e qualquer pessoa da equipe entende.

> [!atencao] O que fica
>
> Conferir barato primeiro, empacotar uma vez, ligar na ordem e trocar lado a lado. O paciente não pode saber que hoje foi dia de publicar.
