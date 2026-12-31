> [!definicao]
>
> Para usar o MongoDB no PHP, são duas peças: a **extensão** (`ext-mongodb`), que fala com o banco, e a **biblioteca** (`mongodb/mongodb`), que dá os métodos confortáveis.

> [!analogia] Tomada e aparelho
>
> A extensão é a **tomada na parede**: precisa de instalação, uma vez. A biblioteca é o aparelho que você pluga. Comprar o aparelho e não ter tomada é o erro de quase todo mundo no primeiro dia.

```animacao
tomada-e-aparelho-mongodb
```

## Instalar

```bash instalar
pie install mongodb/mongodb-extension
composer require mongodb/mongodb
```

O **PIE** é o instalador de extensões do PHP. Em contêiner, isso vai no `Dockerfile`.

## Usar

```php livros.php
<?php

require 'vendor/autoload.php';

$cliente = new MongoDB\Client(getenv('MONGODB_URI'), [], [
    'typeMap' => ['root' => 'array', 'document' => 'array', 'array' => 'array'],
]);
$banco = ltrim(parse_url(getenv('MONGODB_URI'), PHP_URL_PATH), '/');
$livros = $cliente->getCollection($banco, 'livros');

$livros->insertMany([
    ['titulo' => 'O Mar', 'paginas' => 180, 'temas' => ['mar', 'amor']],
    ['titulo' => 'A Ilha', 'paginas' => 320, 'temas' => ['mar']],
]);

foreach ($livros->find(['temas' => 'mar'], ['projection' => ['_id' => 0, 'titulo' => 1], 'sort' => ['titulo' => 1]]) as $livro) {
    echo $livro['titulo'], PHP_EOL;
}

$r = $livros->updateOne(['titulo' => 'O Mar'], ['$inc' => ['paginas' => 5]]);
echo 'mudou: ', $r->getModifiedCount(), PHP_EOL;

$faixa = ['$gte' => 100, '$lt' => 200];
echo 'curtos: ', $livros->countDocuments(['paginas' => $faixa]), PHP_EOL;
```

```bash
php livros.php
```

```text saída
A Ilha
O Mar
mudou: 1
curtos: 1
```

Use **aspas simples** em `'$inc'`. Com aspas duplas, o PHP procura uma variável chamada `$inc`.

O `typeMap` faz as fichas chegarem como arrays comuns, em vez de objetos do driver.

## No Laravel

```bash instalar
composer require mongodb/laravel-mongodb
```

Em `config/database.php`:

```php trecho
'mongodb' => [
    'driver' => 'mongodb',
    'dsn' => env('MONGODB_URI'),
    'database' => env('MONGODB_DATABASE', 'loja'),
],
```

O modelo troca a classe de base:

```php app/Models/Livro.php
<?php

namespace App\Models;

use MongoDB\Laravel\Eloquent\Model;

class Livro extends Model
{
    protected $connection = 'mongodb';
    protected $fillable = ['titulo', 'paginas', 'temas'];
}
```

E o resto é o Eloquent de sempre: `Livro::where('temas', 'mar')->orderBy('titulo')->get()`. Também funcionam `$livro->push('temas', 'sal')` e fichas de dentro com `embedsMany`. (Esta parte vem da documentação do pacote, versão 5. O programa de cima foi executado.)

## Conexões no PHP

No PHP-FPM, cada pedido começa do zero, mas a **extensão guarda as conexões** entre pedidos do mesmo processo. Você não precisa fazer nada. Só mantenha o endereço e as opções sempre iguais: mudou, abre outra.

> [!nao] "Class MongoDB\Driver\Manager not found"
>
> Falta a extensão, ou ela está instalada em **outro** PHP. O terminal e o servidor web podem usar versões diferentes. Confira com `php -m | grep mongodb` e em uma página com `phpinfo()`.

> [!atencao] Misturar com SQL
>
> Um projeto Laravel pode ter usuários no PostgreSQL e o catálogo no MongoDB. O pacote tem o *trait* `HybridRelations`, para ligar modelos dos dois.
