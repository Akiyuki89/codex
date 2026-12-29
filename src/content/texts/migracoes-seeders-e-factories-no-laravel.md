> [!definicao]
>
> Uma **migração** é um passo da história do banco, escrito em PHP. Um **seeder** grava dados iniciais. Uma **factory** fabrica registros de mentira, para testes e para ter o que mostrar na tela.

> [!analogia] O palco do teatro
>
> Uma equipe monta o **cenário**: paredes, portas, na ordem. Outra traz os objetos que a peça **exige**: a mesa, o telefone. E, para o ensaio, alguém chama uma **plateia de figurantes**, gente inventada, só para ocupar as cadeiras. Ninguém confunde os figurantes com o público da estreia.

```animacao
palco-do-teatro-php
```

## A migração

```bash
php artisan make:migration criar_flores --create=flores
```

```php database/migrations/2027_01_05_090000_criar_flores.php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('flores', function (Blueprint $table) {
            $table->id();
            $table->string('nome', 60)->unique();
            $table->unsignedInteger('centavos');
            $table->unsignedInteger('estoque')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('flores');
    }
};
```

Rodando com `php database/migrations/2027_01_05_090000_criar_flores.php`:

```text saída
   INFO  Running migrations.

  2027_01_05_090000_criar_flores ............................. DONE
```

A data no nome do arquivo dá a **ordem**. O Laravel anota em uma tabela quais já rodaram, e só roda as que faltam.

`timestamps()` cria `created_at` e `updated_at`, que o Eloquent preenche sozinho.

## Mudou de ideia?

Se a migração já foi para o computador de alguém ou para o servidor, **não a edite**. Crie outra:

```bash
php artisan make:migration adicionar_cor_em_flores --table=flores
```

```php
Schema::table('flores', fn (Blueprint $t) => $t->string('cor', 30)->nullable()->after('nome'));
```

Uma editada não roda de novo onde já rodou. Em casa a coluna existe, na produção não, e ninguém entende por quê.

## A factory

```php database/factories/FlorFactory.php
<?php

namespace Database\Factories;

use App\Models\Flor;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Flor> */
class FlorFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nome' => fake()->unique()->words(2, asText: true),
            'centavos' => fake()->numberBetween(300, 2000),
            'estoque' => 50,
        ];
    }

    public function esgotada(): static
    {
        return $this->state(['estoque' => 0]);
    }
}
```

```php app/Models/Flor.php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Table('flores')]
#[Fillable(['nome', 'centavos', 'estoque'])]
class Flor extends Model
{
    use HasFactory;
}
```

No teste, você diz só o que **importa** para aquele caso. O resto a factory inventa:

```php
Flor::factory()->create(['nome' => 'rosa']);     // uma, com este nome
Flor::factory()->count(50)->create();            // cinquenta
Flor::factory()->esgotada()->create();           // o estado com nome
Pedido::factory()->for($marta)->hasItens(3)->create();   // com os parentes
```

## O seeder

```php database/seeders/DatabaseSeeder.php
<?php

namespace Database\Seeders;

use App\Models\Flor;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Existe em todo ambiente, inclusive na produção
        foreach (['rosa' => 550, 'lírio' => 1200] as $nome => $centavos) {
            Flor::updateOrCreate(['nome' => $nome], ['centavos' => $centavos]);
        }

        // Só para ter o que ver na tela
        if (app()->isLocal()) {
            Flor::factory()->count(20)->create();
            Flor::factory()->esgotada()->count(3)->create();
        }
    }
}
```

`updateOrCreate` deixa rodar **duas vezes** sem repetir. Um seeder que quebra na segunda vez é uma armadilha.

```text saída
25 flores, 5 sem estoque
```

## Os comandos

| Comando | Faz |
| --- | --- |
| `migrate` | Roda o que falta |
| `migrate:status` | Mostra o que já rodou |
| `migrate:rollback` | Desfaz o último lote |
| `migrate:fresh --seed` | **Apaga tudo** e recomeça |
| `migrate --pretend` | Mostra o SQL, sem rodar |

:::perigo
`migrate:fresh` apaga todas as tabelas. Na produção, bloqueie com `DB::prohibitDestructiveCommands()`.
:::

## Na produção

`php artisan migrate --force` no roteiro de publicação. O `--force` responde “sim” à pergunta de confirmação.

Mudança em tabela grande pode travar a loja. Faça em etapas, como no artigo de [migrações](/conceitos/migracoes-em-php): cria a coluna vazia, preenche aos poucos, só depois exige.

## Muitas migrações

Depois de anos são centenas. `php artisan schema:dump --prune` grava o estado atual em um arquivo SQL e tira as antigas. As próximas continuam a partir dali.

## O que fica

- [ ] Nenhuma migração publicada foi editada.
- [ ] O seeder pode rodar duas vezes.
- [ ] Dado de mentira nunca chega à produção.
- [ ] Um colega novo sobe o projeto com `migrate --seed`.

> [!nao] O `down` é obrigatório?
>
> Não. Na produção quase ninguém volta uma migração: escreve-se outra, para a frente. Em casa ele é útil. Se não for possível desfazer, deixe sem.

> [!atencao] Lembre assim
>
> Cenário, objetos, figurantes. E os figurantes não vão à estreia.
