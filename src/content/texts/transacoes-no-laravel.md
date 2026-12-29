> [!definicao]
>
> Uma **transação** junta várias gravações em uma só: ou todas valem, ou nenhuma. No Laravel, é uma função que você entrega ao `DB::transaction`.

> [!analogia] A troca no parquinho
>
> Duas crianças trocam brinquedos: “no **já**, os dois soltam”. Se uma não soltar, as duas ficam com o que tinham. O adulto em volta não grita “ficou lindo!” **antes** do já. Senão, uma delas ouve a festa e ainda está com o brinquedo antigo na mão.

```animacao
troca-no-parquinho-php
```

## Tudo ou nada

```php app/Loja/FazerPedido.php
<?php

namespace App\Loja;

use App\Models\Cliente;
use App\Models\Flor;
use App\Models\Pedido;
use Illuminate\Support\Facades\DB;

final class SemEstoque extends \DomainException {}

final class FazerPedido
{
    /** @param array<int, int> $itens número da flor => quantidade */
    public function __invoke(Cliente $cliente, array $itens): Pedido
    {
        return DB::transaction(function () use ($cliente, $itens): Pedido {
            $pedido = $cliente->pedidos()->create();
            $total = 0;
            ksort($itens);

            foreach ($itens as $florId => $quantidade) {
                $baixou = Flor::whereKey($florId)
                    ->where('estoque', '>=', $quantidade)
                    ->decrement('estoque', $quantidade);

                if ($baixou === 0) {
                    throw new SemEstoque("Falta estoque da flor $florId");
                }

                $preco = Flor::whereKey($florId)->value('centavos');
                $pedido->itens()->create(['flor_id' => $florId, 'quantidade' => $quantidade, 'centavos' => $preco]);
                $total += $preco * $quantidade;
            }

            $pedido->update(['total_centavos' => $total]);

            return $pedido;
        });
    }
}
```

```php prova.php
<?php

use App\Loja\FazerPedido;
use App\Models\Cliente;
use App\Models\Flor;
use App\Models\Item;
use App\Models\Pedido;

$marta = Cliente::create(['nome' => 'Marta', 'email' => 'marta@example.com']);
$rosa = Flor::create(['nome' => 'rosa', 'centavos' => 550, 'estoque' => 20]);
$lirio = Flor::create(['nome' => 'lírio', 'centavos' => 1200, 'estoque' => 2]);
$fazer = new FazerPedido();

echo $fazer($marta, [$rosa->id => 12])->total_centavos, "\n";

try {
    $fazer($marta, [$rosa->id => 5, $lirio->id => 3]);
} catch (DomainException $e) {
    echo $e->getMessage(), "\n";
}

echo Pedido::count(), ' pedido, ', Item::count(), ' item, ', $rosa->fresh()->estoque, " rosas\n";
```

Rodando com `php prova.php`:

```text saída
6600
Falta estoque da flor 2
1 pedido, 1 item, 8 rosas
```

No segundo pedido, as 5 rosas **chegaram a ser baixadas**. O lírio faltou, a exceção saiu da função, e tudo voltou: nem pedido, nem item, e as rosas continuam 8.

## A baixa com condição

```php
$flor = Flor::find(1);               // lê: 1 em estoque
if ($flor->estoque >= 1) {           // duas pessoas passam aqui juntas
    $flor->decrement('estoque');     // e o estoque fica -1
}
```

A transação sozinha **não** resolve isso. Por isso o `where('estoque', '>=', …)->decrement(…)`: o banco confere e baixa no **mesmo** passo e diz quantas linhas mudou. Zero? Alguém chegou antes.

Se a regra precisa ler, pensar e só depois gravar, segure a linha:

```php
$flor = Flor::whereKey($id)->lockForUpdate()->first();   // os outros esperam
```

O `ksort` está ali para todos pedirem as linhas na mesma ordem. Em ordens diferentes, dois pedidos podem ficar um esperando o outro.

## A exceção engolida

```php
DB::transaction(function (): void {
    $pedido->save();
    try {
        $this->baixarEstoque();
    } catch (Exception $e) {
        report($e);          // e a função termina normalmente
    }
});                          // confirma: pedido salvo, estoque não
```

O `transaction` só desfaz se a exceção **sair**. Capture do lado de fora.

## O e-mail apressado

Dentro da transação, você manda um trabalho para a fila: “avise a Marta sobre o pedido 1042”. O processador da fila é rápido, procura o 1042 e **não acha**, porque ainda não foi confirmado. Ou pior: a transação é desfeita, e a Marta recebe o aviso de um pedido que não existe.

```php depois.php
<?php

use Illuminate\Support\Facades\DB;

function tentar(bool $falha): void
{
    try {
        DB::transaction(function () use ($falha): void {
            DB::afterCommit(fn () => print("  e-mail enviado\n"));
            echo "  gravando\n";
            $falha && throw new RuntimeException();
        });
    } catch (RuntimeException) {
        echo "  desfeito, sem e-mail\n";
    }
}

echo "deu certo:\n";
tentar(false);
echo "deu errado:\n";
tentar(true);
```

Rodando com `php depois.php`:

```text saída
deu certo:
  gravando
  e-mail enviado
deu errado:
  gravando
  desfeito, sem e-mail
```

Nas filas e nos ouvintes há o mesmo recurso: `->afterCommit()`, ou `'after_commit' => true` em `config/queue.php`. Ligue o segundo e esqueça o assunto.

## Curta

Enquanto a transação está aberta, outras pessoas esperam. Nada de chamar o cartão, a internet ou gerar PDF lá dentro.

E, se o banco avisar que duas transações se travaram, tente de novo: `DB::transaction($fn, attempts: 3)`. A função precisa poder rodar mais de uma vez.

## O que fica

- [ ] Duas gravações que dependem uma da outra estão em uma transação.
- [ ] Nenhum `catch` engole erro lá dentro.
- [ ] A baixa de estoque é com condição.
- [ ] `after_commit` está ligado nas filas.

> [!nao] Nos testes
>
> `RefreshDatabase` já põe cada teste dentro de uma transação. O Laravel cuida para que o `afterCommit` funcione mesmo assim.

> [!atencao] Lembre assim
>
> No já, os dois soltam. E ninguém comemora antes.
