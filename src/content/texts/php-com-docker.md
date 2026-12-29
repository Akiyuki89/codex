> [!definicao]
>
> Com o **Docker**, o PHP roda em um **contêiner**: uma caixa isolada que já vem com tudo dentro. Você não instala PHP no computador. Pede a caixa, usa e joga fora.

> [!analogia] O quiosque pronto
>
> Em vez de reformar a loja para cada feira, o Seu Nino aluga um **quiosque montado**: balcão, água e luz. Chega, põe as flores e vende. Acabou a feira, devolve. Na semana seguinte, pede outro igual, em outra cidade. A imagem é o modelo do quiosque. O contêiner é o quiosque daquele dia.

```animacao
quiosque-pronto-php
```

## Um comando

Com o [Docker instalado](https://docs.docker.com/get-started/get-docker/):

```bash
docker run --rm php:8.6-cli php -r 'echo "Olá do contêiner\n";'
```

```text saída
Olá do contêiner
```

Na primeira vez, ele baixa a imagem, e demora um pouco.

| Parte | Quer dizer |
| --- | --- |
| `docker run` | Crie um contêiner e execute |
| `--rm` | Apague-o ao terminar |
| `php:8.6-cli` | O modelo: PHP 8.6, para o terminal |
| O resto | O comando que roda lá dentro |

## Usar os seus arquivos

O contêiner não vê o seu computador. É preciso **emprestar** a pasta:

```bash
docker run --rm -v "$PWD":/app -w /app php:8.6-cli php ola.php
```

`-v` liga a pasta atual (`$PWD`) à pasta `/app` do contêiner, e `-w` começa nela. No PowerShell, troque por `${PWD}`.

## Sem digitar tudo isso

Escreva uma vez, em um arquivo chamado `compose.yaml`:

```yaml compose.yaml
services:
  php:
    image: php:8.6-cli
    working_dir: /app
    volumes:
      - .:/app
    ports:
      - "8000:8000"
    command: php -S 0.0.0.0:8000
```

E então:

```bash
docker compose up
```

Abra `http://localhost:8000`. O `ports` liga a porta 8000 do contêiner à sua. O `php -S` é o [servidor embutido](/conceitos/servidor-embutido-do-php).

Guarde esse arquivo com o projeto. Quem entrar no time dá **um** comando e tem o mesmo PHP que você.

## Qual imagem

| Nome termina em | Para |
| --- | --- |
| `-cli` | Terminal, tarefas, aprender |
| `-fpm` | Site de verdade, atrás de um Nginx |
| `-apache` | PHP e Apache juntos |
| `-alpine` | A mesma, menor. Algumas extensões dão mais trabalho |

## Extensões

A imagem traz um comando para as que fazem parte do PHP. Crie um `Dockerfile`:

```dockerfile Dockerfile
FROM php:8.6-cli
RUN apt-get update && apt-get install -y libicu-dev libonig-dev \
 && docker-php-ext-install intl mbstring bcmath pdo_mysql
```

E, no `compose.yaml`, troque `image: php:8.6-cli` por `build: .`. As linhas do `apt-get` instalam o que `intl` e `mbstring` precisam para serem montadas. Aliás, a imagem oficial do 8.6 **não traz** a `mbstring`, que cuida dos acentos: ponha-a sempre.

- [ ] Rodei um arquivo meu dentro do contêiner
- [ ] O `compose.yaml` está junto do projeto

> [!nao] Os arquivos ficam de outro dono
>
> No Linux, o que o contêiner cria pode pertencer ao `root`. Acrescente `--user "$(id -u):$(id -g)"`, e eles nascem seus.

> [!atencao] `php:latest`
>
> “A mais nova” muda sozinha. Um dia o projeto para, e ninguém mexeu em nada. Escreva o número.
