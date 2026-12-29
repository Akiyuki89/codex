> [!definicao]
>
> Um **provedor de serviços** é uma classe que o Laravel chama ao ligar. Nela se diz como montar peças e se fazem ajustes que valem para a aplicação toda. O próprio Laravel é feito de dezenas deles.

> [!analogia] A reunião antes da feira
>
> Às cinco da manhã, os feirantes se reúnem. **Primeiro**, cada um diz o que traz: “eu, peixe”, “eu, gelo”. Ninguém pede nada ainda. **Só depois** que todos falaram, começa o combinado: “então, peixe, pegue gelo com ele”. Se o peixeiro pedisse gelo antes de o homem do gelo se apresentar, ouviria silêncio.

```animacao
reuniao-antes-da-feira-php
```

## As duas fases

```php app/Providers/AppServiceProvider.php
<?php

namespace App\Providers;

use App\Loja\Relogio;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /** Só anota como criar. Não use outras peças aqui. */
    public function register(): void
    {
        $this->app->singleton(Relogio::class, fn () => new Relogio(config('app.timezone')));
    }

    /** Todos os provedores já se registraram. Agora pode. */
    public function boot(): void
    {
        Model::shouldBeStrict(!$this->app->isProduction());
        DB::prohibitDestructiveCommands($this->app->isProduction());
        Date::use(CarbonImmutable::class);
        Password::defaults(fn () => Password::min(15));
        View::share('loja', 'Floricultura do Nino');
    }
}
```

```php app/Loja/Relogio.php
<?php

namespace App\Loja;

final readonly class Relogio
{
    public function __construct(public string $fuso) {}
}
```

Vale a pena copiar o `boot`. Cada linha evita um tipo de problema:

| Linha | Evita |
| --- | --- |
| `shouldBeStrict` | Em casa, acusa a consulta repetida (N+1) e o campo que não existe |
| `prohibitDestructiveCommands` | Alguém rodar `migrate:fresh` na produção |
| `Date::use(CarbonImmutable)` | A data que muda sem querer |
| `Password::defaults` | Cada formulário com uma regra de senha diferente |

```bash
php artisan migrate:fresh
```

Fingindo que estou na produção:

```text saída
   WARN  This command is prohibited from running in this environment.
```

## E as datas

```text saída
Carbon\CarbonImmutable
UTC
```

## Por que não usar peças no `register`

Os provedores se registram em uma ordem. Se o seu usa o banco no `register`, e o do banco ainda não se apresentou, dá erro. Ou pior: funciona hoje e quebra quando alguém instala um pacote e a ordem muda.

A regra é simples: no `register`, só `bind`, `singleton` e semelhantes.

## Criar outro

```bash
php artisan make:provider LojaServiceProvider
```

O comando cria a classe **e** a põe na lista:

```text saída
   INFO  Provider [app/Providers/LojaServiceProvider.php] created successfully.

<?php

return [
    App\Providers\AppServiceProvider::class,
    App\Providers\LojaServiceProvider::class,
];
```

Crie um quando o `AppServiceProvider` misturar assuntos: um para a loja, outro para o estoque. Antes disso, um só é mais fácil de achar.

## Pacotes se ligam sozinhos

Quando você instala um pacote feito para o Laravel, o provedor dele é descoberto pelo `composer.json` do pacote. Por isso `composer require` e pronto. Para impedir um, há `extra.laravel.dont-discover`.

## Seja leve

Tudo isso roda em **cada** pedido, até no `/up`. Então:

- Nada de consultar o banco no `boot`. Se o banco cair, nem os comandos do `artisan` funcionam, inclusive o que cria as tabelas.
- Nada de buscar algo na internet.
- Precisa de um valor do banco em toda tela? Busque com cache, dentro de uma função que só roda se a tela for mostrada:

```php
View::composer('components.molde', function ($tela): void {
    $tela->with('avisos', Cache::remember('avisos', 300, fn () => Aviso::ativos()->get()));
});
```

## O que fica

- [ ] No `register`, só ligações do contêiner.
- [ ] Os modos rígidos estão ligados fora da produção.
- [ ] Nenhuma consulta no `boot`.
- [ ] `php artisan` funciona com o banco desligado.

> [!nao] Por que rígido só fora da produção?
>
> Em casa, um erro chamativo faz você corrigir. Na rua, uma consulta a mais é melhor que uma página quebrada. Na produção, registre a ocorrência em vez de lançar.

> [!atencao] Lembre assim
>
> Primeiro cada um diz o que traz. Só depois se pede gelo.
