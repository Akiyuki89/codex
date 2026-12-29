> [!definicao]
>
> O **ciclo da requisição** é a sequência de passos entre o pedido chegar e a resposta sair. Saber a ordem ajuda a achar **onde** pôr uma coisa e **onde** ela quebrou.

> [!analogia] O avião na pista
>
> O passageiro acha que o voo começa quando o avião anda. Antes disso: liga-se a energia, sobem os comissários, confere-se cada porta. Só então ele taxia, passa pela torre e decola para **um** destino. Na chegada, desembarca todo mundo pelo mesmo corredor. E no Laravel comum há um detalhe curioso: depois de cada voo, o avião é **desmontado**. O próximo começa do zero.

```animacao
aviao-na-pista-php
```

## As paradas

**Um pedido a /flores**

```fluxo
Porta | public/index.php carrega o Composer
Montagem | bootstrap/app.php cria a aplicação
Preparo | Lê o .env, a configuração, liga o tratamento de erros
Provedores | Todos se registram; depois, todos dão a partida
Filtros | Middleware: sessão, CSRF, login
Rota | Acha quem atende e chama o controlador
Volta | A resposta passa pelos filtros, ao contrário, e sai
```

## Ver a ordem

Pus um recado em cada parada:

```php app/Providers/AppServiceProvider.php
<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        error_log('1. provedor: register');
    }

    public function boot(): void
    {
        error_log('2. provedor: boot');
    }
}
```

```php app/Http/Middleware/Marcar.php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Marcar
{
    public function handle(Request $request, Closure $next): Response
    {
        error_log('3. middleware: na ida');
        $resposta = $next($request);
        error_log('5. middleware: na volta');

        return $resposta;
    }

    public function terminate(Request $request, Response $response): void
    {
        error_log('6. depois de a resposta sair');
    }
}
```

```php routes/web.php
<?php

use App\Http\Middleware\Marcar;
use Illuminate\Support\Facades\Route;

Route::get('/flores', function () {
    error_log('4. rota');

    return 'rosas';
})->middleware(Marcar::class);
```

```text saída
1. provedor: register
2. provedor: boot
3. middleware: na ida
4. rota
5. middleware: na volta
6. depois de a resposta sair
```

O último número é o mais curioso. A pessoa **já recebeu** a página, e o programa ainda está trabalhando. É um lugar para tarefas curtas, como anotar quanto demorou. As longas vão para a fila.

## O que isso explica

- **“Ponho isto no `register` ou no `boot`?”** No `register`, os outros provedores podem ainda não existir. Só anote como criar as peças. No `boot`, todos já estão lá.
- **“Meu middleware não roda.”** A rota não o tem, ou outro antes dele já respondeu.
- **“Mudei o `.env` e nada.”** Se a configuração está em cache, o `.env` nem é lido.
- **“Guardei em uma variável estática e sumiu.”** O avião foi desmontado.

## Desmontar sempre?

No PHP comum (PHP-FPM), sim. Cada pedido monta tudo de novo, em poucos milésimos, e nada vaza de um para outro. É um dos motivos de o PHP ser tão tranquilo de operar.

O **Octane** muda isso: a aplicação fica na memória e atende muitos pedidos. Fica mais rápido. E a variável estática que sumia agora **fica**, inclusive com dados da pessoa anterior.

## Deixar a partida mais curta

Na produção, guarde pronto o que não muda:

```bash
php artisan optimize
```

Ele grava em cache a configuração, as rotas, os eventos e as telas. Rode **a cada publicação**. Em casa, não: você mudaria um arquivo e nada aconteceria.

## O que fica

- [ ] Sei apontar em que parada um erro aconteceu.
- [ ] No `register`, só registro.
- [ ] Trabalho demorado não fica na volta do pedido.
- [ ] `optimize` está no roteiro de publicação.

> [!nao] E os comandos do `artisan`?
>
> Usam a mesma montagem e os mesmos provedores. Mudam a porta (o arquivo `artisan`) e o destino: um comando no lugar de uma rota. Não há middleware nem sessão.

> [!atencao] Lembre assim
>
> Energia, portas, torre, voo, desembarque. E desmonta.
