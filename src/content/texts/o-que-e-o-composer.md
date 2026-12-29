> [!definicao]
>
> O **Composer** é o gerenciador de pacotes do PHP. Um **pacote** é um conjunto de código pronto, com nome e versão. Você diz qual quer, e ele baixa esse pacote e tudo de que ele depende.

> [!analogia] A lista do atacadista
>
> O Nino não planta terra adubada, nem fabrica fita. Ele manda a **lista** ao atacadista: “fita vermelha, vaso número 3”. Chega a caixa com o pedido, e também a **cola** que a fita exige e que ele nem lembrou de pedir. Montar buquê é o trabalho dele. Fabricar fita, não.

```animacao
lista-do-atacadista-php
```

## O problema

Você precisa registrar erros em arquivo, mandar e-mail e ler planilha. Dá para escrever tudo. Também dá para usar o que milhares de pessoas já testaram.

Antes do Composer, baixava-se um arquivo compactado de um site, copiava-se para dentro do projeto e esquecia-se dele. Dois anos depois, ninguém sabia a versão.

## Instalar

O site `getcomposer.org` tem o instalador para Windows, macOS e Linux. No PHP em Docker, copie da imagem oficial:

```dockerfile
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
```

Confira:

```text saída
Composer version 2.11.4 2026-12-09 16:36:26
```

## O primeiro pacote

Dentro da pasta do projeto:

```bash
composer require monolog/monolog
```

O nome tem duas partes: **quem fez** (`monolog`) e **o que é** (`monolog`). O endereço onde ele procura se chama **Packagist**, o catálogo público do PHP.

```text saída
  - Locking monolog/monolog (3.14.0)
  - Locking psr/log (3.0.2)
  - Installing psr/log (3.0.2): Extracting archive
  - Installing monolog/monolog (3.14.0): Extracting archive
Generating autoload files
No security vulnerability advisories found.
```

Pedi **um** pacote e vieram **dois**. O Monolog usa o `psr/log`, e o Composer foi buscar. Isso se chama **dependência**: aquilo de que um código precisa para funcionar.

## O que mudou na pasta

```arvore
floricultura/
├── composer.json  # o que você pediu
├── composer.lock  # as versões exatas que vieram
└── vendor/  # o código baixado
    ├── autoload.php  # a chave que abre tudo
    ├── monolog/
    └── psr/
```

## Usar

```php registro.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Monolog\Handler\StreamHandler;
use Monolog\Logger;

$registro = new Logger('loja');
$registro->pushHandler(new StreamHandler('php://stdout'));

$registro->info('Pedido 1042 criado');
```

Rodando com `php registro.php`:

```text saída
[2026-12-29T09:12:40+00:00] loja.INFO: Pedido 1042 criado [] []
```

Uma linha basta: `require 'vendor/autoload.php'`. Daí em diante, cada classe é carregada sozinha, na hora em que for usada. O `use` diz o nome completo dela. Os próximos artigos explicam os dois.

## Os comandos do dia a dia

| Comando | Faz |
| --- | --- |
| `composer require x/y` | Adiciona um pacote |
| `composer remove x/y` | Tira |
| `composer install` | Instala o que já está anotado |
| `composer update` | Procura versões mais novas |
| `composer show` | Lista o que está instalado |
| `composer why x/y` | Diz quem pediu aquele pacote |

O último responde à pergunta “de onde saiu isto?”:

```text saída
monolog/monolog 3.14.0 requires psr/log (^2.0 || ^3.0) 
```

## Só para desenvolver

Ferramenta de teste não precisa ir para o servidor. Peça com `--dev`:

```bash
composer require --dev phpunit/phpunit
```

No servidor, `composer install --no-dev` deixa essas de fora.

:::perigo
Instalar um pacote é trazer código de outra pessoa para dentro do seu programa, com **os mesmos poderes** que o seu. Confira o nome letra por letra, veja se o projeto está vivo e prefira os conhecidos. Há quem publique nomes parecidos de propósito.
:::

## O que fica

- [ ] `vendor/` está no `.gitignore`.
- [ ] `composer.json` e `composer.lock` vão para o Git.
- [ ] Ferramenta de desenvolvimento entra com `--dev`.
- [ ] Não edito nada dentro de `vendor`: some na próxima instalação.

> [!nao] Preciso de um pacote para isso?
>
> Cada dependência é mais um código para atualizar. Para somar dois números, escreva. Para ler planilha do Excel, use o pacote.

> [!atencao] Lembre assim
>
> Mande a lista e receba a caixa. Seu trabalho é o buquê, e não a fita.
