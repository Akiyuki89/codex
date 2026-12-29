> [!definicao]
>
> Uma operação é **idempotente** quando repeti-la tem o mesmo efeito de fazê-la uma vez. Ler é sempre assim. **Criar** não é: dois envios, dois pedidos. A chave de idempotência conserta isso.

> [!analogia] O botão do elevador
>
> Apertar uma vez chama o elevador. Apertar **dez vezes**, com impaciência, chama o mesmo elevador, uma vez. A luz já estava acesa. Imagine se cada aperto mandasse um elevador: era assim que o seu “Comprar” funcionava.

```animacao
botao-do-elevador-php
```

## O problema

A Marta toca em “Comprar” no metrô. O pedido **chega**, é gravado, e a resposta se perde no túnel. O aplicativo só sabe que não houve resposta. Se tentar de novo, dois buquês e duas cobranças. Se não tentar, talvez nenhum.

O aplicativo não tem como saber. Quem pode resolver é o servidor.

## A chave

O aplicativo inventa um código ao **abrir** a tela de compra e manda o mesmo em todas as tentativas daquela compra:

```text
Idempotency-Key: 0193f2a1-7c3e-7b1a-9c55-2f6d1b8e4a10
```

```php database/migrations/2026_01_02_000000_criar_chaves.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chaves_de_idempotencia', function (Blueprint $table) {
            $table->id();
            $table->string('dono', 64);
            $table->string('chave', 100);
            $table->char('conteudo', 64);
            $table->unsignedSmallInteger('codigo')->nullable();
            $table->text('resposta')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->unique(['dono', 'chave']);
        });
    }
};
```

```php app/Http/Middleware/Idempotente.php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response as Resposta;

final class Idempotente
{
    public function handle(Request $request, Closure $next): Resposta
    {
        $chave = $request->header('Idempotency-Key');
        abort_if($chave === null || strlen($chave) > 100, 400, 'Mande o cabeçalho Idempotency-Key.');

        $quem = ['dono' => (string) ($request->user()?->id ?? $request->ip()), 'chave' => $chave];
        $conteudo = hash('sha256', $request->path() . $request->getContent());
        $tabela = DB::table('chaves_de_idempotencia');

        // O índice único decide: só um consegue inserir
        if ($tabela->insertOrIgnore([...$quem, 'conteudo' => $conteudo]) === 0) {
            $antes = DB::table('chaves_de_idempotencia')->where($quem)->first();

            abort_if($antes->conteudo !== $conteudo, 422, 'Esta chave já foi usada com outro conteúdo.');
            abort_if($antes->codigo === null, 409, 'O primeiro pedido ainda está em andamento.');

            return new Response($antes->resposta, $antes->codigo, [
                'Content-Type' => 'application/json',
                'Idempotent-Replayed' => 'true',
            ]);
        }

        $resposta = $next($request);
        $registro = DB::table('chaves_de_idempotencia')->where($quem);

        $resposta->isServerError()
            ? $registro->delete()          // falhou do nosso lado: pode tentar de novo
            : $registro->update(['codigo' => $resposta->getStatusCode(), 'resposta' => $resposta->getContent()]);

        return $resposta;
    }
}
```

```php routes/api.php
<?php

use App\Http\Middleware\Idempotente;
use App\Models\Pedido;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/pedidos', function (Request $request): JsonResponse {
    $dados = $request->validate(['cliente_id' => 'required|exists:clientes,id', 'total_centavos' => 'required|integer|min:1']);

    return response()->json(['id' => Pedido::create($dados)->id], 201);
})->middleware(Idempotente::class);
```

```bash saída
primeira:
{"id":1} 201
de novo, sem sinal:
{"id":1} 201  (repetida)
mesma chave, outro valor:
{
    "message": "Esta chave já foi usada com outro conteúdo."
} 422

1 pedido no banco
```

A segunda chamada recebeu **a mesma resposta**, sem criar nada. Para o aplicativo, foi como se a primeira tivesse funcionado.

## As duas juntas

E se as duas chegarem no **mesmo instante**? Se você apenas perguntasse “já existe?” e depois gravasse, as duas ouviriam “não”. Por isso o `insertOrIgnore` com o índice único: o banco deixa **uma** entrar. A outra encontra a chave sem resposta ainda e recebe **409**, “espere e tente”.

## As decisões

- **Um dono por chave.** Senão, alguém com a mesma chave receberia a resposta da Marta.
- **Erro do servidor não se guarda.** Ele pode dar certo na próxima.
- **Erro de validação se guarda.** Repetir dará no mesmo.
- **Prazo.** Apague as chaves com mais de um dia. Ninguém tenta de novo depois disso.

:::nota
Se o servidor cair **no meio**, a chave fica sem resposta, e todos recebem 409. Trate como abandonada depois de alguns minutos e confira se o pedido existe. Melhor ainda: grave o pedido e a chave na mesma transação.
:::

## Sem cabeçalho

Às vezes o próprio negócio dá a chave. Um pagamento tem o número da cobrança. Um índice único em `cobranca_id` já impede dois registros. Use sempre que houver, mesmo tendo o cabeçalho: é a última barreira.

E desligar o botão depois do clique? Ajuda, e não resolve: quem repete, quase sempre, é a **rede**.

## O outro lado

Quando **você** chama o serviço do cartão, mande a chave. Todos os grandes aceitam. E use a mesma em cada nova tentativa. Gerar outra a cada tentativa é o erro mais comum, e o mais caro.

## O que fica

- [ ] Tudo que cria ou cobra aceita uma chave.
- [ ] Um índice único garante, e não um `if`.
- [ ] O mesmo cuidado existe nas filas.
- [ ] Há um teste que envia duas vezes.

> [!nao] `PUT` e `DELETE` precisam?
>
> Por definição, já deveriam ser idempotentes: gravar o mesmo valor duas vezes, ou apagar o que já foi apagado. O problema é o `POST`.

> [!atencao] Lembre assim
>
> Pode apertar dez vezes. Vem um elevador só.
