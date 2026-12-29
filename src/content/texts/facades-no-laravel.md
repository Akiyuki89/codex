> [!definicao]
>
> Uma **facade** é uma classe com nome curto que repassa cada chamada a um objeto guardado no contêiner. `Cache::get('x')` quer dizer “pegue o objeto do cache e chame `get` nele”.

> [!analogia] O telefone vermelho da recepção
>
> No balcão do hotel há um telefone sem teclado, escrito **TÁXI**. Você tira do gancho, e alguém atende. Não sabe o número, nem qual empresa é. Parece que o táxi mora ali dentro. Não mora: há uma ligação. Se o hotel trocar de empresa, o telefone continua igual.

```animacao
telefone-vermelho-php
```

## Por dentro

Uma facade inteira tem este tamanho:

```php
class Cache extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return 'cache';
    }
}
```

Não há nenhum método `get`. Quando você o chama, o PHP não acha e aciona o `__callStatic`, um [método mágico](/conceitos/metodos-magicos-em-php). Ele pede ao contêiner a peça chamada `cache` e repassa.

```php prova.php
<?php

require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\Cache;

Cache::put('flor', 'rosa', 60);

echo get_class(Cache::getFacadeRoot()), "\n";
echo Cache::get('flor'), "\n";                 // pela facade
echo app('cache')->get('flor'), "\n";          // pelo contêiner
echo cache('flor'), "\n";                      // pela função de ajuda
var_dump(Cache::getFacadeRoot() === app('cache'));
```

Rodando com `php prova.php`:

```text saída
Illuminate\Cache\CacheManager
rosa
rosa
rosa
bool(true)
```

As três formas chegam ao **mesmo** objeto.

## Facade, construtor ou função?

```php
Cache::get('flor');                                        // facade
cache('flor');                                             // função

public function __construct(private Repository $cache) {}  // construtor
```

| Onde | Prefira |
| --- | --- |
| Rotas, comandos, testes, provedores | Facade. Curta e clara |
| Controladores | Tanto faz; combine com a equipe |
| Classes com a **regra do negócio** | Construtor |

O motivo da última linha: com facades, uma classe pode usar banco, e-mail, fila e cache sem que nada apareça no construtor. Cinco dependências escondidas parecem **zero**. No construtor, elas ficam à vista, e incomodam na hora certa.

## Nos testes, elas brilham

Muitas têm um modo de mentira, pronto:

```php app/Mail/PedidoConfirmado.php
<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;

class PedidoConfirmado extends Mailable
{
    public function __construct(public int $numero) {}

    public function build(): self
    {
        return $this->subject("Pedido {$this->numero}")->html('Obrigado!');
    }
}
```

```php tests/Feature/AvisoTest.php
<?php

namespace Tests\Feature;

use App\Mail\PedidoConfirmado;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AvisoTest extends TestCase
{
    public function test_nenhum_email_sai_de_verdade(): void
    {
        Mail::fake();

        Mail::to('marta@example.com')->send(new PedidoConfirmado(1042));

        Mail::assertSent(PedidoConfirmado::class, fn ($m) => $m->numero === 1042 && $m->hasTo('marta@example.com'));
    }

    public function test_o_correio_responde_o_que_eu_mandar(): void
    {
        Http::fake(['cep.example.com/*' => Http::response(['cidade' => 'Santos'])]);

        $this->assertSame('Santos', Http::get('https://cep.example.com/11060002')->json('cidade'));
    }

    public function test_o_disco_e_de_mentira(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('rosa.webp', 'x');

        Storage::disk('public')->assertExists('rosa.webp');
    }
}
```

```text saída
...                                                                 3 / 3 (100%)

Aviso (Tests\Feature\Aviso)
 ✔ Nenhum email sai de verdade
 ✔ O correio responde o que eu mandar
 ✔ O disco e de mentira

OK (3 tests, 3 assertions)
```

`Queue::fake()`, `Event::fake()` e `Notification::fake()` seguem a mesma ideia.

:::nota
Ponha `Http::preventStrayRequests()` no preparo dos testes. Qualquer chamada à internet que você esqueceu de imitar vira erro, em vez de sair de verdade.
:::

## O que as pessoas confundem

- **“É estático, então é ruim.”** Um método estático de verdade não pode ser trocado. A facade pode: é um objeto, vindo do contêiner.
- **“O editor não completa.”** Muitas já trazem a lista em comentários. Para o resto, o pacote `barryvdh/laravel-ide-helper` ajuda.
- **`use Cache;`** sem o caminho todo ainda funciona, por um apelido. Escreva `Illuminate\Support\Facades\Cache`, que é claro.

## O que fica

- [ ] Sei achar a classe real: `getFacadeRoot()`, ou a tabela da documentação.
- [ ] As minhas regras de negócio não têm `use ...\Facades\...`.
- [ ] Nos testes, `fake()` antes da ação e `assert` depois.
- [ ] `preventStrayRequests()` está ligado.

> [!nao] Dá para criar as minhas?
>
> Dá, em três linhas. Raramente compensa: pedir a classe pelo tipo é igualmente curto e mais claro.

> [!atencao] Lembre assim
>
> Tirou do gancho, alguém atende. O táxi não mora no telefone.
