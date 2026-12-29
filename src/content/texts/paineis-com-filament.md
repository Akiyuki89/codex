> [!definicao]
>
> O **Filament** é um conjunto de peças para montar painéis administrativos no Laravel. Você descreve em PHP quais colunas mostrar e quais campos editar, e ele desenha as telas, com busca, ordenação e validação.

> [!analogia] A cozinha modulada
>
> Armário, gaveta e bancada em medidas padrão. Você desenha no papel, e em **dois dias** está montada, com tudo alinhado. Quer uma gaveta mais funda? Tem no catálogo. Quer uma bancada em curva, acompanhando a parede torta? Aí não é mais modulado: é marceneiro, e forçar o módulo sai mais caro.

```animacao
cozinha-modulada-php
```

## Montar

```bash
composer require filament/filament
php artisan filament:install --panels
php artisan make:filament-user
php artisan make:filament-resource Flor --generate
```

O `--generate` olha as colunas da tabela e já escreve os campos.

```bash saída
$ find app/Filament/Resources
app/Filament/Resources/Flors/FlorResource.php
app/Filament/Resources/Flors/Pages/CreateFlor.php
app/Filament/Resources/Flors/Pages/EditFlor.php
app/Filament/Resources/Flors/Pages/ListFlors.php
app/Filament/Resources/Flors/Schemas/FlorForm.php
app/Filament/Resources/Flors/Tables/FlorsTable.php
```

O plural saiu em inglês, “Flors”. Corrija no recurso com `$slug`, `$modelLabel` e `$pluralModelLabel`.

## O formulário

```php app/Filament/Resources/Flors/Schemas/FlorForm.php
<?php

namespace App\Filament\Resources\Flors\Schemas;

use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class FlorForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('nome')
                ->required()
                ->maxLength(60)
                ->unique(ignoreRecord: true),

            TextInput::make('centavos')
                ->label('Preço')
                ->prefix('R$')
                ->required()
                ->numeric()
                ->minValue(0.01)
                ->formatStateUsing(fn (?int $state): ?string => $state === null ? null : number_format($state / 100, 2, '.', ''))
                ->dehydrateStateUsing(fn (string $state): int => (int) round((float) $state * 100)),

            TextInput::make('estoque')
                ->integer()
                ->minValue(0)
                ->default(0),
        ]);
    }
}
```

`formatStateUsing` traduz do banco para a tela. `dehydrateStateUsing`, da tela para o banco. O Nino digita 5.50, e grava-se 550.

## A lista

```php app/Filament/Resources/Flors/Tables/FlorsTable.php
<?php

namespace App\Filament\Resources\Flors\Tables;

use Filament\Actions\EditAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class FlorsTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('nome')->searchable()->sortable(),
                TextColumn::make('centavos')->label('Preço')->money('BRL', divideBy: 100)->sortable(),
                TextColumn::make('estoque')->badge()->color(fn (int $state): string => $state < 5 ? 'danger' : 'success'),
            ])
            ->filters([
                Filter::make('acabando')->query(fn (Builder $query) => $query->where('estoque', '<', 5)),
            ])
            ->recordActions([EditAction::make()])
            ->defaultSort('nome');
    }
}
```

## Conferir

```php tests/Feature/PainelTest.php
<?php

namespace Tests\Feature;

use App\Filament\Resources\Flors\Pages\CreateFlor;
use App\Filament\Resources\Flors\Pages\ListFlors;
use App\Models\Flor;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class PainelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->actingAs(User::factory()->create());
    }

    public function test_a_busca_filtra_a_lista(): void
    {
        [$rosa, $lirio] = [Flor::create(['nome' => 'rosa', 'centavos' => 550]), Flor::create(['nome' => 'lírio', 'centavos' => 900])];

        Livewire::test(ListFlors::class)
            ->searchTable('rosa')
            ->assertCanSeeTableRecords([$rosa])
            ->assertCanNotSeeTableRecords([$lirio]);
    }

    public function test_o_preco_vai_em_centavos(): void
    {
        Livewire::test(CreateFlor::class)
            ->fillForm(['nome' => 'tulipa', 'centavos' => '5.50', 'estoque' => 10])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas('flores', ['nome' => 'tulipa', 'centavos' => 550]);
    }

    public function test_nome_repetido_e_recusado(): void
    {
        Flor::create(['nome' => 'rosa', 'centavos' => 550]);

        Livewire::test(CreateFlor::class)
            ->fillForm(['nome' => 'rosa', 'centavos' => '1.00', 'estoque' => 1])
            ->call('create')
            ->assertHasFormErrors(['nome']);
    }
}
```

Rodando com `php tests/Feature/PainelTest.php`:

```text saída
...                                                                 3 / 3 (100%)

Painel (Tests\Feature\Painel)
 ✔ A busca filtra a lista
 ✔ O preco vai em centavos
 ✔ Nome repetido e recusado

OK (3 tests, 11 assertions)
```

## Quem entra

Na sua máquina, qualquer usuário abre o painel. Na produção, ele só deixa entrar se o modelo `User` disser quem pode:

```php
class User extends Authenticatable implements FilamentUser
{
    public function canAccessPanel(Panel $panel): bool
    {
        return $this->eh_funcionario && $this->hasVerifiedEmail();
    }
}
```

E, dentro, ele obedece às [policies](/conceitos/autorizacao-com-gates-e-policies-no-laravel). Existe uma `FlorPolicy` com `delete` negado? O botão some, **e** a ação é recusada. Sem policy, tudo é permitido: escreva uma para cada modelo.

## Ações do negócio

O formulário edita campos. “Cancelar o pedido” é outra coisa: tem regra, devolve estoque, avisa a cliente. Faça um botão que chama a **sua** classe:

```php
Action::make('cancelar')
    ->requiresConfirmation()
    ->visible(fn (Pedido $record): bool => $record->podeCancelar())
    ->action(fn (Pedido $record, CancelarPedido $cancelar) => $cancelar($record))
```

Deixar o Nino trocar o `status` em um campo de escolha pula todas as regras.

## O limite

| Use | Evite |
| --- | --- |
| Cadastros, relatórios, atendimento | A loja que o cliente vê |
| Telas de lista e formulário | Fluxos muito próprios |
| Equipe pequena | Quando o desenho da tela é o produto |

Quando você gasta mais tempo **contornando** o Filament do que usando, faça aquela tela à mão. Ele aceita páginas próprias.

## O que fica

- [ ] `canAccessPanel` está escrito.
- [ ] Cada modelo tem a sua policy.
- [ ] Ação com regra é um botão, e não um campo.
- [ ] As versões grandes são lidas antes de atualizar.

> [!nao] Existem outros?
>
> O *Nova* é o painel pago do próprio Laravel. E os kits iniciais com Livewire ou Inertia servem para quem quer desenhar tudo.

> [!atencao] Lembre assim
>
> Módulo pronto para o que é padrão. Marceneiro para a parede torta.
