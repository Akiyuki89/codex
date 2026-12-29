> [!definicao]
>
> Os comandos do **Composer**, o gerenciador de pacotes do PHP, organizados pelo que você precisa fazer.

> [!analogia] O quadro de avisos da obra
>
> Na entrada da obra há uma placa: o que fazer ao chegar, quem chama em emergência, onde fica o registro da água. O pedreiro experiente quase não lê. No dia em que o cano estoura, é **naquela placa** que todos olham, e ninguém quer procurar em um livro.

```animacao
quadro-de-avisos-da-obra-php
```

## No dia a dia

| Quero | Comando |
| --- | --- |
| começar um projeto | `composer init` |
| criar a partir de um modelo | `composer create-project laravel/laravel loja` |
| baixar o que o projeto pede | `composer install` |
| acrescentar um pacote | `composer require monolog/monolog` |
| acrescentar só para desenvolver | `composer require --dev phpunit/phpunit` |
| tirar um pacote | `composer remove monolog/monolog` |
| rodar uma ferramenta do projeto | `composer exec phpstan`, ou `vendor/bin/phpstan` |
| rodar um script do projeto | `composer test`, ou `composer run test` |

Chegou um projeto que já existe? **`install`**. O `update` procura versões novas e muda o `composer.lock`: é uma decisão, e não rotina de quem acabou de clonar.

## Um projeto pequeno para ver

```json composer.json
{
    "name": "nino/loja",
    "type": "project",
    "license": "proprietary",
    "require": {
        "php": "^8.4",
        "monolog/monolog": "^3.9"
    },
    "autoload": {
        "psr-4": { "Nino\\Loja\\": "src/" }
    },
    "scripts": {
        "test": "@php -r \"echo 'testes ok', PHP_EOL;\""
    },
    "scripts-descriptions": {
        "test": "Roda os testes"
    },
    "config": {
        "sort-packages": true,
        "allow-plugins": {}
    }
}
```

```bash
composer validate --strict --no-check-publish
composer show --direct
composer show --tree monolog/monolog
composer test
```

```text saída
./composer.json is valid
monolog/monolog 3.14.0 Sends your logs to files, sockets, inboxes, database...
monolog/monolog 3.14.0 Sends your logs to files, sockets, inboxes, databases and various web services
|--php >=8.1
`--psr/log ^2.0 || ^3.0
   `--php >=8.0.0
testes ok
```

## Versões permitidas

| Escrevo | Aceita | Quando |
| --- | --- | --- |
| `^3.9` | 3.9 até antes da 4.0 | quase sempre |
| `~3.9.1` | 3.9.1 até antes da 3.10 | só correções |
| `^0.3.2` | 0.3.2 até antes da 0.4 | antes da 1.0, tudo pode quebrar |
| `3.9.*` | qualquer 3.9 | raro |
| `3.9.2` | só essa | para fugir de um defeito, com um comentário |
| `>=3.9` | qualquer uma depois, até a 9 | evite |

## Atualizar com cuidado

```bash
composer outdated --direct          # o que há de novo, só no que eu pedi
composer update monolog/monolog     # um pacote
composer update symfony/* -W        # a família, e o que ela arrasta
composer update --dry-run           # ensaio: mostra e não muda
composer bump                       # sobe os mínimos do composer.json ao que está instalado
```

- [ ] Um pacote por vez, com os testes depois.
- [ ] O `composer.lock` no mesmo commit, e lido na revisão.
- [ ] `composer audit` no pipeline, para falhas conhecidas.

## Por que não instala?

O erro mais comum: dois pacotes querem versões diferentes de um terceiro. Pergunte ao Composer quem segura:

```bash
composer why psr/log
composer why-not psr/log 1.0
composer why-not php 8.2
```

```text saída
monolog/monolog 3.14.0 requires psr/log (^2.0 || ^3.0) 

monolog/monolog 3.14.0 requires psr/log (^2.0 || ^3.0) 

nino/loja 1.0.0 requires php (^8.4) 
```

Leia assim: “quem me trouxe” e “quem me impede”.

| Mensagem | Quase sempre é |
| --- | --- |
| `requires ext-mbstring` | falta a extensão no PHP do terminal |
| `your php version does not satisfy` | o PHP do terminal é outro: `php -v` |
| `lock file is not up to date` | alguém mudou o `composer.json` à mão |
| `Class not found`, com o arquivo lá | nome da pasta diferente do namespace, ou falta `composer dump-autoload` |
| `Allowed memory size exhausted` | `COMPOSER_MEMORY_LIMIT=-1 composer update` |
| `Could not authenticate` | falta a credencial do repositório privado |

:::perigo
`--ignore-platform-reqs` instala mesmo sem a versão ou a extensão certa. O erro não some: muda para o meio do atendimento. Se precisar, ignore **uma** exigência, com `--ignore-platform-req=ext-xdebug`, e só na sua máquina.
:::

## Autoload

```bash
composer dump-autoload              # refaz o mapa das classes
composer dump-autoload -o           # mapa completo, mais rápido
composer dump-autoload -a           # só o mapa: o que não está nele não existe
```

O `-a` quebra quem cria classes em tempo de execução. Teste antes.

## Em produção

```bash
composer install --no-dev --prefer-dist --no-interaction \
    --classmap-authoritative --no-progress
composer check-platform-reqs --no-dev
```

`check-platform-reqs` confere se o PHP **daquele servidor** tem a versão e as extensões. Rode antes de abrir a porta.

## Quando nada funciona

```bash
composer diagnose                   # conexão, versão, configuração
composer clear-cache
composer install -vvv               # conta tudo o que faz
composer self-update
```

Apagar a pasta `vendor` e rodar `install` é seguro. Apagar o **`composer.lock`** não é: na volta, todas as versões podem mudar juntas.

> [!nao] Plugins executam código
>
> Um pacote do tipo *plugin* roda na sua máquina durante a instalação. Por isso o Composer pergunta, e a resposta fica em `allow-plugins`. Não responda “sim” para um nome que você não conhece.

> [!atencao] O que fica
>
> `install` para obedecer, `update` para decidir, `why` para entender. Lock no Git, um pacote por vez, `--no-dev` na loja.
