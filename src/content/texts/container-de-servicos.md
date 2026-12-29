> [!definicao]
>
> O **contêiner de serviços** é o objeto do Laravel que sabe **criar** os outros. Você diz “preciso de um `Frete`”, e ele descobre do que o `Frete` precisa, cria tudo na ordem certa e entrega.

> [!analogia] A enfermeira da cirurgia
>
> A cirurgiã estende a mão e diz: “bisturi”. Não vai ao armário, não sabe em que gaveta está nem quem o esterilizou. A enfermeira sabe. Se o hospital trocar a **marca** do bisturi, muda a gaveta, e a cirurgiã continua dizendo a mesma palavra. No treino, com boneco, a enfermeira entrega um de plástico.

```animacao
enfermeira-da-cirurgia-php
```

## Sem você fazer nada

```php app/Loja/Loja.php
<?php

namespace App\Loja;

final class Tabela
{
    public function porKm(): int
    {
        return 150;
    }
}

final class Frete
{
    public function __construct(private Tabela $tabela) {}

    public function calcular(int $km): int
    {
        return 800 + $km * $this->tabela->porKm();
    }
}

final class Caixa
{
    public function __construct(private Frete $frete) {}

    public function fechar(int $centavos, int $km): int
    {
        return $centavos + $this->frete->calcular($km);
    }
}
```

```php routes/web.php
<?php

use App\Loja\Caixa;
use Illuminate\Support\Facades\Route;

Route::get('/fechar', fn (Caixa $caixa) => $caixa->fechar(6600, 4));
```

Rodando com `php routes/web.php`:

```text saída
8000
```

Eu pedi um `Caixa`. O contêiner leu o construtor, viu que ele precisa de um `Frete`, que precisa de uma `Tabela`. Criou os três, de dentro para fora. Não registrei nada.

Como ele sabe? Com a [reflexão](/conceitos/reflexao-em-php), que lê os tipos do seu código. Por isso o tipo no parâmetro é essencial.

## Quando é preciso dizer

Uma **interface** não pode ser criada. Alguém tem de dizer qual classe usar:

```php app/Loja/Cartao.php
<?php

namespace App\Loja;

interface Cartao
{
    public function cobrar(int $centavos): string;
}
```

```php app/Loja/CartaoPelaRede.php
<?php

namespace App\Loja;

final class CartaoPelaRede implements Cartao
{
    public function __construct(private string $chave) {}

    public function cobrar(int $centavos): string
    {
        return "cobrei $centavos com a chave que termina em " . substr($this->chave, -3);
    }
}
```

```php app/Providers/AppServiceProvider.php
<?php

namespace App\Providers;

use App\Loja\Cartao;
use App\Loja\CartaoPelaRede;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(Cartao::class, fn (Application $app) => new CartaoPelaRede(
            chave: config('services.cartao.chave', 'chave-de-teste-123'),
        ));
    }
}
```

```php routes/web.php
<?php

use App\Loja\Caixa;
use App\Loja\Cartao;
use Illuminate\Support\Facades\Route;

Route::get('/fechar', fn (Caixa $caixa, Cartao $cartao) => $cartao->cobrar($caixa->fechar(6600, 4)));
```

Rodando com `php routes/web.php`:

```text saída
cobrei 8000 com a chave que termina em 123
```

O texto `$chave` também precisou de ajuda: “um texto” o contêiner não tem como adivinhar.

## Uma ou várias

| | Entrega |
| --- | --- |
| `bind` | Uma peça **nova** a cada pedido |
| `singleton` | Sempre a **mesma** |
| `scoped` | A mesma durante uma requisição ou tarefa da fila |

No PHP comum, `singleton` e `scoped` dão no mesmo, porque tudo acaba no fim do pedido. No **Octane** e na **fila**, não: o `singleton` sobrevive. Nunca guarde nele quem é a pessoa logada.

## Pelo próprio código

Em vez do provedor, dá para anotar na interface:

```php
#[Bind(CartaoPelaRede::class)]
#[Singleton]
interface Cartao { /* … */ }
```

E pedir um valor da configuração direto no construtor:

```php
public function __construct(#[Config('services.cartao.chave')] private string $chave) {}
```

É cômodo. Em troca, a sua classe passa a conhecer o Laravel. Em classes de regra do negócio, prefira o provedor.

## No teste

```php tests/Feature/FecharTest.php
<?php

namespace Tests\Feature;

use App\Loja\Cartao;
use Tests\TestCase;

class FecharTest extends TestCase
{
    public function test_cobra_o_total_com_frete(): void
    {
        $falso = new class implements Cartao {
            public ?int $cobrado = null;

            public function cobrar(int $centavos): string
            {
                $this->cobrado = $centavos;

                return 'ok';
            }
        };
        $this->instance(Cartao::class, $falso);

        $this->get('/fechar')->assertSee('ok');
        $this->assertSame(8000, $falso->cobrado);
    }
}
```

```text saída
.                                                                   1 / 1 (100%)

Fechar (Tests\Feature\Fechar)
 ✔ Cobra o total com frete

OK (1 test, 2 assertions)
```

É o bisturi de plástico. Nem a rota nem o `Caixa` souberam.

## Não vá ao armário

```php
$cartao = app(Cartao::class);   // no meio de uma classe sua
```

Funciona, e **esconde** a dependência. Quem lê o construtor não a vê. Peça no construtor, e deixe `app()` para onde não há construtor.

## O que fica

- [ ] Peço por tipo, no construtor ou no parâmetro da rota.
- [ ] Interface no que é de fora: cartão, SMS, correio.
- [ ] Nada de `new` para peças que têm dependências.
- [ ] `singleton` sem dados da pessoa.

> [!nao] Erro “Target [App\...] is not instantiable”
>
> Você pediu uma interface e ninguém disse qual classe usar. Falta a ligação no provedor, ou o provedor não está em `bootstrap/providers.php`.

> [!atencao] Lembre assim
>
> Estenda a mão e diga “bisturi”. A gaveta não é problema seu.
