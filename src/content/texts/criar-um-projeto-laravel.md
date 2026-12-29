> [!definicao]
>
> Criar um projeto Laravel é copiar um **esqueleto** oficial, baixar as dependências, gerar a chave da aplicação e preparar o banco. Um comando faz os quatro.

> [!analogia] O apartamento da planta
>
> Você assina e recebe as chaves de um apartamento **vazio e pronto**: luz ligada, água correndo, porta com fechadura **só sua**. Ainda não é a sua casa. Falta a mobília. Mas ninguém começa assentando tijolo.

```animacao
apartamento-da-planta-php
```

## Com o Composer

Se você já tem PHP e Composer, é o caminho mais direto:

```bash
composer create-project laravel/laravel floricultura
cd floricultura
php artisan serve
```

Abra `http://localhost:8000`.

## Com o instalador

O comando `laravel` faz algumas perguntas: qual kit de telas, qual ferramenta de testes, qual banco.

```bash
composer global require laravel/installer
laravel new floricultura
```

Não tem PHP? No macOS e no Windows há o **Herd**, um programa que instala tudo e dá a cada pasta um endereço `.test`. Com Docker, há o **Sail**, que acompanha o Laravel.

## O que o comando fez

**Os quatro passos**

```fluxo
Copiou | O esqueleto, com as pastas e o .env
Baixou | O Laravel e as dependências, em vendor/
Trancou | Uma chave sorteada, a APP_KEY
Preparou | Um arquivo SQLite, com as primeiras tabelas
```

```bash
php artisan migrate:status
```

```text saída
  Migration name .......................................... Batch / Status
  0001_01_01_000000_create_users_table ........................... [1] Ran
  0001_01_01_000001_create_cache_table ........................... [1] Ran
  0001_01_01_000002_create_jobs_table ............................ [1] Ran
```

Já há pessoas, sessões, cache e filas. Tudo em um arquivo, `database/database.sqlite`. Dá para começar sem instalar banco nenhum.

## Ele se apresenta

```bash
php artisan about
```

```text saída
  Environment ............................................................
  Application Name .................................. Floricultura do Nino
  Laravel Version ................................................ 13.49.0
  PHP Version ...................................................... 8.6.1
  Composer Version ................................................ 2.11.4
  Environment ...................................................... local
  Debug Mode ..................................................... ENABLED
  URL ..................................................... localhost:8000
  Maintenance Mode ................................................... OFF
  Timezone ........................................................... UTC
  Locale .............................................................. en

  Drivers ................................................................
  Broadcasting ....................................................... log
  Cache ......................................................... database
  Database ........................................................ sqlite
  Logs .................................................... stack / single
  Mail ............................................................... log
  Queue ......................................................... database
  Session ....................................................... database
```

É o primeiro comando a rodar quando algo parece estranho. Mostra versões, ambiente e o que está sendo usado para banco, fila e e-mail.

## A primeira página sua

```php routes/web.php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => 'Floricultura do Nino');
```

Rodando com `php routes/web.php`:

```text saída
Floricultura do Nino
saúde: 200
```

O endereço `/up` veio de brinde. Ele responde 200 se a aplicação consegue ligar. Serve para o servidor perguntar “está viva?”.

## Trabalhar

```bash
composer run dev
```

Liga de uma vez o servidor, o processador de filas, o registro e a ferramenta que monta CSS e JavaScript. Para isso, é preciso ter o Node.

## Baixando um projeto que já existe

O Git **não** traz `vendor/` nem `.env`. A ordem é:

```bash
git clone https://git.example.com/nino/floricultura.git && cd floricultura
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
```

## Quando não abre

| Aparece | É |
| --- | --- |
| `vendor/autoload.php: No such file` | Faltou `composer install` |
| `No application encryption key` | Faltou `php artisan key:generate` |
| `no such table` | Faltou `php artisan migrate` |
| Página em branco ou 500 | Leia `storage/logs/laravel.log` |
| `Permission denied` em `storage` | O PHP não consegue escrever ali |
| `Vite manifest not found` | Faltou `npm install` e `npm run build` |

## O que fica

- [ ] O projeto abre e `php artisan about` responde.
- [ ] O `.env` está no `.gitignore`. Já vem assim.
- [ ] Fiz o primeiro `git commit` antes de mexer em qualquer coisa.
- [ ] Sei usar o mesmo banco da produção, quando o projeto deixar de ser brincadeira.

> [!nao] A `APP_KEY` pode mudar?
>
> Ela criptografa os cookies e tudo que passar por `Crypt`. Trocar desconecta todo mundo e torna ilegível o que foi criptografado. Gere uma por ambiente, guarde bem e não a troque à toa.

> [!atencao] Lembre assim
>
> Apartamento vazio, com luz, água e fechadura. A mobília é com você.
