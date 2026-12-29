> [!definicao]
>
> Na **exclusão lógica**, apagar uma linha só preenche a coluna `deleted_at` com a data. A linha continua no banco, e o Laravel finge que ela não existe.

> [!analogia] A lixeira do escritório
>
> O papel vai para o cesto, e não para a rua. Até sexta, dá para enfiar a mão e pegar de volta. É um alívio. Mas quem **nunca** esvazia o cesto acaba com ele maior que a mesa. E jogar no cesto um documento que a cliente mandou **destruir** não é destruir.

```animacao
lixeira-do-escritorio-php
```

## Ligar

```php database/migrations/2026_01_02_000000_lixeira_de_clientes.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('clientes', fn (Blueprint $table) => $table->softDeletes());
    }
};
```

```php app/Models/Cliente.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['nome', 'email'])]
class Cliente extends Model
{
    use HasFactory, SoftDeletes;
}
```

```php prova.php
<?php

use App\Models\Cliente;

$marta = Cliente::create(['nome' => 'Marta', 'email' => 'marta@example.com']);
$marta->delete();

echo 'normal:        ', Cliente::count(), "\n";
echo 'com a lixeira: ', Cliente::withTrashed()->count(), "\n";

Cliente::onlyTrashed()->firstWhere('email', 'marta@example.com')->restore();
echo 'de volta:      ', Cliente::count(), "\n";

$marta->fresh()->forceDelete();
echo 'de verdade:    ', Cliente::withTrashed()->count(), "\n";
```

Rodando com `php prova.php`:

```text saída
normal:        0
com a lixeira: 1
de volta:      1
de verdade:    0
  SQL: select count(*) as "aggregate" from "clientes" where "clientes"."deleted_at" is null
```

A última linha explica tudo: há um `deleted_at is null` em **toda** consulta. É um [escopo global](/conceitos/escopos-casts-e-acessores-no-eloquent).

## Os sustos

**O e-mail que não pode ser usado de novo.** A Marta apagou a conta e quer voltar:

```php repetido.php
<?php

use App\Models\Cliente;

Cliente::create(['nome' => 'Marta', 'email' => 'marta@example.com'])->delete();

try {
    Cliente::create(['nome' => 'Marta', 'email' => 'marta@example.com']);
} catch (Illuminate\Database\UniqueConstraintViolationException) {
    echo "o e-mail já existe\n";
}
```

Rodando com `php repetido.php`:

```text saída
o e-mail já existe
```

Para o banco, ela ainda está lá. No PostgreSQL, a saída é um índice único só dos vivos: `create unique index … where deleted_at is null`.

**O `cascadeOnDelete` não dispara.** Para o banco, nada foi apagado. Os pedidos dela continuam aparecendo.

**A relação volta vazia.** `$pedido->cliente` é `null`, e a tela dos pedidos antigos quebra. Use `->withTrashed()` na relação.

**O SQL direto não sabe.** Um relatório com `DB::table('clientes')` conta os apagados.

## Quando vale

| Caso | |
| --- | --- |
| Alguém apaga sem querer, e é comum querer voltar | Vale |
| Flor que saiu de linha | Melhor um `status` ou `fora_de_linha_em` |
| Pedido cancelado | É um **estado** do pedido, e não uma exclusão |
| “Por via das dúvidas”, em todas as tabelas | Não |

Pergunte se “apagado” é a palavra do Nino. Quase sempre ele diz outra: cancelado, arquivado, suspenso. Cada uma merece o seu campo.

## A lei

A LGPD dá à pessoa o direito de pedir a **eliminação** dos dados dela. Preencher `deleted_at` não elimina nada. Alguns registros precisam ficar, como a nota fiscal. O resto é apagado ou tornado anônimo:

```php
$cliente->forceFill(['nome' => 'Removido', 'email' => "removido-{$cliente->id}@invalid"])->save();
```

## Esvaziar o cesto

```php
class Cliente extends Model
{
    use Prunable, SoftDeletes;

    public function prunable(): Builder
    {
        return static::onlyTrashed()->where('deleted_at', '<', now()->subDays(90));
    }
}
```

Com `model:prune` na agenda diária, o que está na lixeira há noventa dias sai de vez.

## O que fica

- [ ] Uso em poucas tabelas, com um motivo.
- [ ] Os índices únicos levam `deleted_at` em conta.
- [ ] Há prazo para esvaziar.
- [ ] O pedido de exclusão de uma pessoa apaga mesmo.

> [!nao] E para saber quem apagou?
>
> O `deleted_at` só diz quando. Para “quem” e “por quê”, guarde um histórico das ações. É outra necessidade, e serve também para as mudanças.

> [!atencao] Lembre assim
>
> Do cesto dá para tirar. Um dia, ele vai para a rua.
