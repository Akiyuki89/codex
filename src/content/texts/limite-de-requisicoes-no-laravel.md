> [!definicao]
>
> Um **limite de requisições** conta quantas vezes cada um chamou a sua API em um período. Passou do combinado, a resposta é **429**, “chamadas demais”, até a contagem recomeçar.

> [!analogia] O bebedouro da escola
>
> Um copo por vez, e quem acabou de beber vai para o **fim da fila**. Não é castigo. É para que o menino que quer encher um balde não deixe a turma inteira com sede. E a regra vale por **criança**, e não por sala: se fosse por sala, um guloso gastaria a água de trinta.

```animacao
bebedouro-da-escola-php
```

## O jeito curto

```php
Route::get('/flores', ListarFlores::class)->middleware('throttle:60,1');   // 60 em 1 minuto
```

## Com nome e com regra

Uma regra de verdade depende de quem chama. Ela fica no provedor:

```php app/Providers/AppServiceProvider.php
<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        RateLimiter::for('api', fn (Request $request): Limit => $request->user()
            ? Limit::perMinute(120)->by($request->user()->id)
            : Limit::perMinute(3)->by($request->ip()));

        RateLimiter::for('entrar', fn (Request $request): array => [
            Limit::perMinute(5)->by($request->string('email')->lower() . '|' . $request->ip()),
            Limit::perMinute(50)->by($request->ip()),
        ]);
    }
}
```

```php routes/api.php
<?php

use Illuminate\Support\Facades\Route;

Route::middleware('throttle:api')->group(function (): void {
    Route::get('/flores', fn (): array => ['rosa', 'lírio']);
});
```

```bash saída
chamada 1
HTTP/1.1 200 OK
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 2
chamada 2
HTTP/1.1 200 OK
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 1
chamada 3
HTTP/1.1 200 OK
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 0
chamada 4
HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 3
X-RateLimit-Remaining: 0
Retry-After: 59
```

A quarta foi barrada. O `Retry-After` diz em quantos segundos tentar de novo, e um bom aplicativo **obedece**. Os outros dois cabeçalhos avisam antes, para ninguém ser pego de surpresa.

## Por quem contar

O `by()` é a decisão mais importante:

| Conte por | Cuidado |
| --- | --- |
| Usuário | O melhor, quando há login |
| IP | Um escritório inteiro sai pelo **mesmo** IP |
| E-mail e IP | Bom para a tela de entrar |

Na regra `entrar`, há duas contagens. A primeira segura quem insiste em uma conta. A segunda segura quem tenta a mesma senha em **muitas** contas.

:::perigo
Atrás de um balanceador ou da Cloudflare, o IP que chega é o **deles**. Todo mundo vira uma pessoa só, e o limite barra a loja inteira. Configure `trustProxies` no `bootstrap/app.php`, só com os endereços do seu proxy.
:::

## O que é caro pesa mais

Uma lista de flores custa pouco. Um relatório em PDF custa segundos de processador. Um SMS custa dinheiro. Cada um tem o seu:

```php
RateLimiter::for('relatorios', fn (Request $r) => Limit::perHour(10)->by($r->user()->id));
```

Dá também para contar só o que **falhou**, com `->after(fn ($resposta) => $resposta->status() === 404)`. É bom contra quem fica adivinhando endereços.

## Fora das rotas

O mesmo contador serve para qualquer coisa:

```php conta.php
<?php

use Illuminate\Support\Facades\RateLimiter;

for ($i = 1; $i <= 3; $i++) {
    $foi = RateLimiter::attempt('codigo:marta', maxAttempts: 2, callback: fn (): bool => true, decaySeconds: 600);
    echo $foi ? "código enviado\n" : 'espere ' . ceil(RateLimiter::availableIn('codigo:marta') / 60) . " minutos\n";
}
```

Rodando com `php conta.php`:

```text saída
código enviado
código enviado
espere 10 minutos
```

## Onde fica a contagem

No cache da aplicação. Com dois servidores e cache em arquivo, cada um conta sozinho, e o limite real dobra. Use Redis ou o banco, que são de todos.

## O limite do limite

Isso protege contra abuso e defeito. **Não** protege contra um ataque enorme e distribuído: a requisição já chegou ao PHP. Para isso existe a camada da frente, o proxy ou a CDN.

## O que fica

- [ ] Toda rota pública tem limite.
- [ ] Contagem por usuário quando há login.
- [ ] O aplicativo respeita o `Retry-After`.
- [ ] O IP que o Laravel vê é o da pessoa.

> [!nao] Que número escolher?
>
> Meça o uso normal e ponha umas cinco vezes mais. O limite existe para o absurdo. Quem compra flores nunca deveria ver um 429.

> [!atencao] Lembre assim
>
> Um copo por vez, por criança. E ninguém fica com sede.
