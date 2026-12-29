> [!definicao]
>
> Uma **imagem** é um pacote com o sistema, o PHP e o seu código, pronto para rodar em qualquer servidor com Docker. **Construção em etapas**, *multi-stage build*, usa uma imagem para preparar e outra, menor, para entregar.

> [!analogia] A mala e a oficina
>
> Para costurar a roupa da viagem você usou máquina, tesoura, linhas e moldes. Na mala vai **a roupa**. Ninguém embarca com a máquina de costura, embora sem ela não houvesse roupa. Imagem gorda é viajar com a oficina inteira.

```animacao
mala-e-oficina-php
```

## A primeira tentativa

Funciona, e é a que quase todo mundo escreve no começo:

```dockerfile Dockerfile.direto
FROM php:8.6-cli
RUN apt-get update && apt-get install -y git unzip libonig-dev
RUN docker-php-ext-install mbstring
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY . /app
WORKDIR /app
RUN composer install
CMD ["php", "-S", "0.0.0.0:8080", "-t", "public"]
```

Quatro problemas: leva Git, compilador e Composer; instala as ferramentas de teste; roda como **administrador**; e usa o servidor embutido, feito para desenvolvimento.

## Em duas etapas

```dockerfile Dockerfile
# 1. prepara as dependências
FROM composer:2 AS pacotes
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist \
    --ignore-platform-req=php
COPY src ./src
RUN composer dump-autoload --no-dev --classmap-authoritative \
    --ignore-platform-req=php

# 2. a imagem que vai para o servidor
FROM php:8.6-fpm-alpine
RUN docker-php-ext-install -j2 pcntl
COPY config/php.ini $PHP_INI_DIR/conf.d/loja.ini
WORKDIR /app
COPY --from=pacotes /app/vendor ./vendor
COPY src ./src
COPY public ./public
COPY trabalhador.php ./
USER www-data
```

- **`AS pacotes`** dá nome à primeira etapa. Ela é descartada no fim.
- **`--no-dev`** deixa PHPUnit e PHPStan de fora.
- **`--ignore-platform-req=php`** é necessário porque a imagem do Composer usava o PHP 8.5, e o projeto pede 8.6. A conferência de verdade é feita no pipeline, com o PHP certo.
- **`COPY --from=pacotes`** traz só a pasta `vendor` pronta.
- **`alpine`** é um Linux bem pequeno.
- **`USER www-data`**: se alguém invadir o programa, não será administrador dentro do contêiner.

O tamanho das duas, com o mesmo código:

```text saída
direta    1.13GB
enxuta    149MB
```

Menor quer dizer publicar mais rápido e ter **menos programas com falhas** para corrigir. Um invasor que chega a um contêiner sem `git`, sem `gcc` e sem `composer` tem menos com o que trabalhar.

## A ordem das linhas

O Docker guarda cada linha pronta e refaz a partir da primeira que mudou. Por isso o `composer.json` é copiado **antes** do código. Mudei um arquivo de `src` e construí de novo:

```text saída
pronta   pacotes 3/6  COPY composer.json composer.lock ./
pronta   pacotes 2/6  WORKDIR /app
pronta   pacotes 4/6  RUN composer install --no-dev --no-scripts --no-autoloader --prefe
pronta   final   2/8  RUN docker-php-ext-install -j2 pcntl
pronta   final   3/8  COPY config/php.ini /usr/local/etc/php/conf.d/loja.ini
pronta   final   4/8  WORKDIR /app
pronta   final   5/8  COPY --from=pacotes /app/vendor ./vendor
```

As partes demoradas, baixar pacotes e compilar a extensão, foram reaproveitadas. A construção levou poucos segundos.

## O que não entra

O arquivo `.dockerignore` lista o que o `COPY` deve pular:

```text
.git
.env
vendor
tests
Dockerfile*
compose*.yaml
```

:::perigo
O `.env` com senhas **não pode** ir para dentro da imagem. Quem baixa a imagem lê todos os arquivos, inclusive os apagados em uma linha posterior, porque cada linha fica guardada. Senhas chegam quando o contêiner liga, por variável ou cofre.
:::

## O `php.ini`

A imagem oficial vem **sem** nenhum `php.ini` ativo. Ponha o seu:

```ini config/php.ini
expose_php = Off
display_errors = Off
log_errors = On
memory_limit = 128M

opcache.enable = 1
opcache.memory_consumption = 128
opcache.max_accelerated_files = 20000
opcache.validate_timestamps = 0
```

A última linha é segura aqui: o código dentro da imagem **nunca muda**. Versão nova é imagem nova.

## Extensões

`docker-php-ext-install` compila as que vêm com o PHP, como `pdo_pgsql`, `intl` e `pcntl`. Para as de fora, como `redis`, a imagem do 8.6 usa o PIE. O `mbstring` também precisa ser instalado: ele não vem mais ligado na imagem 8.6.

Algumas pedem bibliotecas do sistema para compilar. No Alpine, instale-as com `apk add --virtual` e remova no mesmo `RUN`, senão elas ficam na imagem.

## Antes de publicar

- [ ] Etapa final sem Composer, Git e testes.
- [ ] Usuário comum.
- [ ] `.dockerignore` com `.env`.
- [ ] Versão fixa da base: `8.6`, e não `latest`.
- [ ] Reconstruir toda semana, para receber correções da base.
- [ ] Uma ferramenta como o Trivy procurando falhas conhecidas.

> [!nao] Alpine tem uma diferença
>
> Ele usa outra biblioteca básica do sistema, a *musl*. Quase todo projeto PHP roda igual. Se uma extensão der problema ou lentidão estranha, use a base `php:8.6-fpm`, em Debian: fica maior e mais compatível.

> [!atencao] O que fica
>
> Uma etapa monta, outra viaja. Dependências antes do código, usuário comum, e nenhum segredo dentro.
