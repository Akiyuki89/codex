> [!definicao]
>
> No PHP comum, cada visita liga a aplicação do zero e a joga fora no fim. O **Octane** deixa a aplicação montada na memória, dentro de um servidor que não desliga, e a usa em todas as visitas.

> [!analogia] O food truck
>
> Todo dia, o cozinheiro monta a barraca, faz **um** lanche, desmonta tudo e vai para casa. Para o próximo cliente, monta de novo. É assim que o PHP funciona, e tem uma vantagem: a chapa está sempre limpa. O Octane é a barraca que **fica montada**. Muito mais rápido. E agora alguém precisa limpar a chapa entre um lanche e outro, ou o seguinte vai com gosto de alho.

```animacao
food-truck-montado-php
```

## O ganho

Sem instalar nada, dá para ver a diferença. Este arquivo atende trezentas visitas de cada jeito:

```php medir.php
<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

require __DIR__ . '/vendor/autoload.php';

function montar(): Kernel
{
    return (require __DIR__ . '/bootstrap/app.php')->make(Kernel::class);
}

function atender(Kernel $kernel): void
{
    $request = Request::create('/');
    $kernel->terminate($request, $kernel->handle($request));
}

atender(montar());                               // aquece

$t = hrtime(true);
for ($i = 0; $i < 300; $i++) {
    atender(montar());
}
$comum = hrtime(true) - $t;

$kernel = montar();
$t = hrtime(true);
for ($i = 0; $i < 300; $i++) {
    atender($kernel);
}
$montado = hrtime(true) - $t;

printf("montando a cada visita: %.2f ms\n", $comum / 300 / 1e6);
printf("já montado:             %.2f ms\n", $montado / 300 / 1e6);
```

Rodando com `php medir.php`:

```text saída
montando a cada visita: 2.65 ms
já montado:             0.56 ms
```

É uma simulação dentro de um só processo, com uma rota que não faz nada: mostra o custo da **montagem**, e não o do seu site. Se a sua página gasta 200 ms esperando o banco, o Octane poupa os mesmos poucos milissegundos, e ninguém nota.

## A chapa suja

```php sobra.php
<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

require __DIR__ . '/vendor/autoload.php';

final class Carrinho
{
    public static array $itens = [];
}

$kernel = (require __DIR__ . '/bootstrap/app.php')->make(Kernel::class);
$kernel->bootstrap();
app()->booted(fn () => Route::get('/por/{flor}', function (string $flor): string {
    Carrinho::$itens[] = $flor;

    return implode(', ', Carrinho::$itens);
}));

echo 'Marta: ', $kernel->handle(Request::create('/por/rosa'))->getContent(), "\n";
echo 'João:  ', $kernel->handle(Request::create('/por/cravo'))->getContent(), "\n";
```

```text saída
Marta: rosa
João:  rosa, cravo
```

O João recebeu a rosa da Marta. No PHP comum isso é impossível: a propriedade `static` morre com a visita. Aqui, ela vive **dias**.

O que sobra entre visitas:

- Propriedades `static` e variáveis globais.
- Serviços `singleton` que guardam algo da pessoa. Use `scoped`, que é refeito a cada visita.
- `Request`, usuário ou configuração recebidos no construtor de um `singleton`: ficam os da **primeira** visita.
- Listas que só crescem. É assim que a memória vaza.

O Octane limpa o que é do Laravel. O **seu** código e o dos pacotes são com você.

## Instalar

```bash
composer require laravel/octane
php artisan octane:install --server=frankenphp
php artisan octane:start --workers=4 --max-requests=500
```

| Servidor | |
| --- | --- |
| FrankenPHP | Um programa só, com HTTPS incluído. O padrão |
| RoadRunner | Feito em Go, maduro |
| Swoole | O mais rápido em alguns casos. Extensão própria e tarefas simultâneas |

`--max-requests` renova o processo a cada quinhentas visitas. É um remédio para vazamentos pequenos, e não uma cura.

## Ao publicar

O código está na memória. Trocar os arquivos não muda nada até `php artisan octane:reload`, que troca os processos sem derrubar ninguém. Em casa, `--watch` faz isso a cada mudança.

## Antes de ligar

A ordem que costuma dar mais resultado por hora de trabalho:

1. `php artisan optimize` e OPcache ligado.
2. Consertar consultas repetidas e sem índice.
3. Mandar o demorado para a fila.
4. Guardar em cache.
5. Octane.

Muita gente para no 3, com a loja voando.

## O que fica

- [ ] Medi, e a montagem é parte importante do tempo.
- [ ] Procurei `static` e `singleton` no projeto.
- [ ] A memória dos processos é acompanhada.
- [ ] Os testes passam repetidos no mesmo processo.

> [!nao] Dá para fazer consultas ao mesmo tempo?
>
> Com Swoole, `Octane::concurrently` faz isso. O Laravel também tem `Concurrency::run`, que usa processos separados e funciona em qualquer servidor, com um custo para criá-los.

> [!atencao] Lembre assim
>
> Barraca montada atende mais rápido. Só limpe a chapa entre um e outro.
