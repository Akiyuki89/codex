> [!definicao]
>
> A **estrutura de pastas** é o combinado sobre onde cada tipo de arquivo mora. O Laravel procura as coisas nesses lugares. Quem já viu um projeto sabe se achar em qualquer outro.

> [!analogia] A cozinha da avó
>
> Em toda casa da família, os talheres estão na **primeira** gaveta, e os panos na terceira. Você vai à casa de uma tia que nunca visitou e acha o garfo sem perguntar. Um primo resolveu guardar os garfos no banheiro. Funciona. Só ele sabe.

```animacao
gaveta-da-avo-php
```

## O mapa

```arvore
floricultura/
  app/  # o seu código
    Http/Controllers/  # quem atende os pedidos
    Models/  # as tabelas, como classes
    Providers/  # o que liga as peças
  bootstrap/
    app.php  # a montagem: rotas, middleware, erros
    providers.php  # os provedores ligados
  config/  # opções, um arquivo por assunto
  database/
    migrations/  # a história das tabelas
    factories/  # dados de mentira
    seeders/  # dados iniciais
  public/  # o que tem endereço
    index.php
  resources/
    views/  # telas em Blade
    css/  # o Vite monta
    js/
  routes/
    web.php  # páginas
    console.php  # comandos e agenda
  storage/  # arquivos gravados, cache e registro
  tests/
  vendor/  # nunca edite
  .env  # senhas e diferenças do ambiente
```

## Onde ponho...

| Preciso de | Vai em | Comando |
| --- | --- | --- |
| Um endereço | `routes/web.php` | |
| Um controlador | `app/Http/Controllers` | `make:controller` |
| Uma tabela nova | `database/migrations` | `make:migration` |
| O modelo dela | `app/Models` | `make:model` |
| Uma tela | `resources/views` | `make:view` |
| Uma regra do negócio | `app/`, em uma pasta sua | `make:class` |

O nome da pasta é o nome do *namespace*. `app/Loja/Frete.php` contém `App\Loja\Frete`. É a [PSR-4](/conceitos/carregamento-automatico-com-psr-4), que você já conhece.

```bash
php artisan make:class Loja/Frete
php artisan make:model Flor --migration
```

```text saída
   INFO  Class [app/Loja/Frete.php] created successfully.

   INFO  Model [app/Models/Flor.php] created successfully.

   INFO  Migration [database/migrations/(data)_create_flors_table.php] created successfully.
```

## A tabela com nome estranho

Repare no segundo: `create_flors_table`. O Laravel pôs `Flor` no plural **em inglês**. Diga você o nome certo:

```php app/Models/Flor.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Model;

#[Table('flores')]
class Flor extends Model {}
```

Muitas equipes brasileiras escrevem as classes em inglês por causa disso. Neste curso ficam em português, para facilitar a leitura.

## O arquivo da montagem

`bootstrap/app.php` é curto e importante. Ali se diz quais arquivos têm rotas, que filtros valem para todos e o que fazer com os erros:

```php
return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
```

Se um tutorial manda editar `app/Http/Kernel.php` ou `app/Exceptions/Handler.php`, ele é de antes da versão 11. Os dois foram para este arquivo.

## O que não se toca

- `vendor/`: some no próximo `composer install`.
- `bootstrap/cache/` e `storage/framework/`: o Laravel escreve e apaga.
- `public/build/`: sai do Vite.

## E quando o projeto cresce

Com trezentos controladores em uma pasta, ninguém acha nada. O caminho mais comum é agrupar por **assunto**: `app/Pedidos`, `app/Estoque`, cada um com o que é seu. O Laravel aceita: ele acha as classes pelo *namespace*, e não pela pasta.

Não faça isso no primeiro dia. Com vinte arquivos, a estrutura original é a mais clara, e qualquer pessoa nova a conhece.

## O que fica

- [ ] Sei achar a tela a partir do endereço, passando pela rota.
- [ ] Uso os comandos `make:` em vez de copiar um arquivo.
- [ ] As regras do negócio não estão nos controladores.
- [ ] Nada meu está em `vendor/`.

> [!nao] Cadê o `routes/api.php`?
>
> Não vem mais de fábrica. `php artisan install:api` cria o arquivo e instala o Sanctum, para quem vai fazer uma API.

> [!atencao] Lembre assim
>
> Garfo, primeira gaveta. Em qualquer casa da família.
