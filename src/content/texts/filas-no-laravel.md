> [!definicao]
>
> Uma **fila** é uma lista de tarefas para fazer depois. Um **job** é uma dessas tarefas: uma classe com os dados e o que fazer. Um processo separado, o **trabalhador**, vai tirando e executando.

> [!analogia] A comanda da cozinha
>
> O garçom não fica no fogão esperando o prato. Ele prende a **comanda** no varal e volta para o salão. A cozinha pega a próxima quando pode. Queimou? O cozinheiro faz de novo, sem chamar o cliente. E, se três vezes der errado, a comanda vai para um **prego separado**, para alguém olhar.

```animacao
comanda-da-cozinha-php
```

## O job

```bash
php artisan make:job EmitirNota
```

```php app/Jobs/EmitirNota.php
<?php

namespace App\Jobs;

use App\Models\Pedido;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\Attributes\Backoff;
use Illuminate\Queue\Attributes\Timeout;
use Illuminate\Queue\Attributes\Tries;
use Illuminate\Support\Facades\Cache;
use RuntimeException;
use Throwable;

#[Tries(3)]
#[Backoff([1, 2])]
#[Timeout(30)]
class EmitirNota implements ShouldQueue
{
    use Queueable;

    public function __construct(public Pedido $pedido) {}

    public function handle(): void
    {
        if (Cache::has("nota:{$this->pedido->id}")) {
            return;                                    // já foi emitida
        }

        if ($this->attempts() < 3) {
            echo "    tentativa {$this->attempts()}: a prefeitura não respondeu\n";
            throw new RuntimeException('Prefeitura fora do ar');
        }

        Cache::forever("nota:{$this->pedido->id}", true);
        echo "    tentativa {$this->attempts()}: nota do pedido {$this->pedido->id} emitida\n";
    }

    public function failed(?Throwable $erro): void
    {
        // Avise alguém: as tentativas acabaram
    }
}
```

Para o exemplo, ele falha de propósito nas duas primeiras. `Backoff([1, 2])` são os segundos de espera. Na vida real, algo como `[60, 300, 900]`.

## Pôr na fila e processar

```php comprar.php
<?php

use App\Jobs\EmitirNota;
use App\Models\Pedido;
use Illuminate\Support\Facades\DB;

$pedido = Pedido::factory()->create();
EmitirNota::dispatch($pedido);

echo 'Obrigado! Na fila: ', DB::table('jobs')->count(), "\n";
```

```bash saída
$ php comprar.php
Obrigado! Na fila: 1

$ php artisan queue:work
  App\Jobs\EmitirNota  .... RUNNING
    tentativa 1: a prefeitura não respondeu
  App\Jobs\EmitirNota  .... FAIL
  App\Jobs\EmitirNota  .... RUNNING
    tentativa 2: a prefeitura não respondeu
  App\Jobs\EmitirNota  .... FAIL
  App\Jobs\EmitirNota  .... RUNNING
    tentativa 3: nota do pedido 1 emitida
  App\Jobs\EmitirNota  .... DONE
```

A página respondeu na hora. O trabalhador falhou duas vezes, esperou e conseguiu.

## Onde fica a fila

| Conexão | |
| --- | --- |
| `sync` | Roda **na hora**, sem fila. Nos testes |
| `database` | Uma tabela. O padrão, e aguenta bem uma loja |
| `redis` | Mais rápida. Necessária para o [Horizon](/conceitos/horizon) |
| `sqs` | Da Amazon, sem servidor para cuidar |

Mudar é trocar uma linha no `.env`.

## O modelo dentro do job

O job guarda só o **número** do pedido, e busca de novo na hora de rodar. Por isso ele vê o estado **atual**, e não o de quando foi criado. E, se o pedido foi apagado nesse meio-tempo, o job falha. `#[DeleteWhenMissingModels]` o descarta em silêncio.

## Pode rodar duas vezes

O trabalhador emitiu a nota e **caiu** antes de avisar que terminou. Outro pega o mesmo job. A fila promete “pelo menos uma vez”, e nunca “exatamente uma”.

Por isso o começo do `handle` pergunta se já foi feito. Sem isso, a Marta recebe duas notas. Em um pagamento, mande a mesma [chave de idempotência](/conceitos/idempotencia-em-api-php) em todas as tentativas.

:::perigo
O `retry_after`, em `config/queue.php`, precisa ser **maior** que o `Timeout` do job. Se o job demora 90 segundos e a fila devolve aos 60, dois trabalhadores fazem a mesma coisa ao mesmo tempo.
:::

## Os que falharam

Esgotadas as tentativas, ele vai para a tabela `failed_jobs`:

```bash
php artisan queue:failed          # ver a lista
php artisan queue:retry all       # tentar todos de novo
php artisan queue:prune-failed --hours=168
```

Ninguém abre essa tabela por vontade própria. Faça o `failed()` avisar, ou um alerta quando ela crescer.

## Na produção

O `queue:work` precisa ficar vivo. Quem cuida é o Supervisor ou o systemd:

```ini
[program:nino-fila]
command=php /var/www/loja/artisan queue:work --max-time=3600 --max-jobs=1000
numprocs=2
autostart=true
autorestart=true
stopwaitsecs=60
user=www-data
```

`--max-time` faz o processo se renovar de hora em hora, contra vazamento de memória.

O trabalhador carrega o código **uma vez**. Depois de publicar uma versão nova, ele continua com a velha. `php artisan queue:restart` (ou `reload`) manda terminar o job atual e sair, e o Supervisor sobe outro.

## Combinações

```php
EmitirNota::dispatch($pedido)->delay(now()->addMinutes(10))->onQueue('notas');

Bus::chain([new Cobrar($p), new BaixarEstoque($p), new EmitirNota($p)])->dispatch();   // em ordem

Bus::batch($cartoes)->then(fn () => ...)->dispatch();     // muitos, e avise no fim
```

Separe filas por **pressa**: `queue:work --queue=urgente,normal`. O código de entrada da Dora não pode esperar atrás de dez mil e-mails de promoção.

## O que fica

- [ ] Nada que chame outro sistema roda na página.
- [ ] Todo job aguenta rodar duas vezes.
- [ ] Alguém é avisado quando um falha de vez.
- [ ] A publicação reinicia os trabalhadores.

> [!nao] O job não rodou
>
> Quase sempre: não há `queue:work` no ar, ou ele olha outra fila. Em casa, `composer run dev` já sobe um.

> [!atencao] Lembre assim
>
> Comanda no varal, garçom no salão. E um prego para o que não deu certo.
