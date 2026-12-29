> [!definicao]
>
> Um **Form Request** é uma classe que confere um pedido **antes** do controlador: quem pode enviar e quais regras cada campo cumpre. O que chega ao seu código já foi aprovado.

> [!analogia] O balcão da matrícula
>
> Antes de a papelada chegar à diretora, uma funcionária confere no balcão: falta a foto, este número tem um dígito a menos. Ela devolve **na hora**, com tudo que está errado, e não um erro por dia. A diretora só vê pasta completa. Por isso ela decide rápido.

```animacao
balcao-da-matricula-php
```

## A classe

```bash
php artisan make:request PedidoRequest
```

```php app/Http/Requests/PedidoRequest.php
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PedidoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;   // aqui entra a regra de quem pode
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['cep' => preg_replace('/\D/', '', (string) $this->cep)]);
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'email', 'max:120'],
            'cep' => ['required', 'digits:8'],
            'entrega' => ['required', 'date', 'after:today'],
            'pagamento' => ['required', Rule::in(['cartao', 'pix'])],
            'itens' => ['required', 'array', 'min:1', 'max:20'],
            'itens.*.flor' => ['required', 'string'],
            'itens.*.quantidade' => ['required', 'integer', 'between:1,200'],
            'recado' => ['nullable', 'string', 'max:300'],
        ];
    }

    public function messages(): array
    {
        return ['entrega.after' => 'Entregamos a partir de amanhã.'];
    }

    public function attributes(): array
    {
        return ['itens.*.quantidade' => 'quantidade'];
    }
}
```

- `prepareForValidation` arruma antes de conferir. O CEP veio com traço? Tira.
- `itens.*.quantidade` vale para **cada** item da lista.
- `nullable` diz que o campo pode vir vazio.

## No controlador

```php routes/web.php
<?php

use App\Http\Requests\PedidoRequest;
use Illuminate\Support\Facades\Route;

Route::post('/pedidos', fn (PedidoRequest $request) => response()->json($request->validated(), 201));
```

Pediu a classe no parâmetro, está conferido. Se falhar:

- **Página:** volta ao formulário, com os erros e o que a pessoa digitou.
- **API** (pediu JSON): responde **422**, com a lista.

```php tests/Feature/PedidoTest.php
<?php

namespace Tests\Feature;

use Tests\TestCase;

class PedidoTest extends TestCase
{
    private array $bom = [
        'email' => 'marta@example.com', 'cep' => '11060-002', 'entrega' => '2027-05-08', 'pagamento' => 'pix',
        'itens' => [['flor' => 'rosa', 'quantidade' => 12]], 'admin' => true,
    ];

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2027-05-07 10:00');
    }

    public function test_aceita_e_limpa(): void
    {
        $this->postJson('/pedidos', $this->bom)
            ->assertCreated()
            ->assertJsonPath('cep', '11060002')
            ->assertJsonMissing(['admin' => true]);
    }

    public function test_mostra_todos_os_erros_de_uma_vez(): void
    {
        $r = $this->postJson('/pedidos', [
            ...$this->bom, 'email' => 'marta', 'entrega' => '2027-05-07',
            'itens' => [['flor' => 'rosa', 'quantidade' => 0]],
        ])->assertUnprocessable();

        fwrite(STDERR, json_encode($r->json('errors'), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n");
    }
}
```

```text saída
{
    "email": [
        "The email field must be a valid email address."
    ],
    "entrega": [
        "Entregamos a partir de amanhã."
    ],
    "itens.0.quantidade": [
        "The quantidade field must be between 1 and 200."
    ]
}
Pedido (Tests\Feature\Pedido)
 ✔ Aceita e limpa
 ✔ Mostra todos os erros de uma vez
```

Dois recados saíram em inglês: são os que eu não escrevi. Para ter todos em português, há o pacote `lucascudo/laravel-pt-br-localization`. Com ele, `APP_LOCALE=pt_BR` no `.env`.

## Só o que foi aprovado

O pedido trazia um campo `admin`, que ninguém listou. O `validated()` **não o devolveu**.

```php
Pedido::create($request->validated());   // só o que tem regra
Pedido::create($request->all());         // tudo que mandaram, inclusive 'admin'
```

A segunda linha é uma falha conhecida (*mass assignment*). O `#[Fillable]` do modelo é a outra trava.

## Quem pode

```php
public function authorize(): bool
{
    return $this->user()->can('update', $this->route('pedido'));
}
```

Se devolver falso, sai 403. Conferir aqui evita esquecer no controlador.

## Regras que você vai querer

| Regra | Para |
| --- | --- |
| `unique:flores,nome` | Não repetir. Tenha também o índice no banco |
| `exists:flores,id` | O número existe mesmo |
| `Rule::enum(Status::class)` | Um valor do seu enum |
| `image`, `max:5120` | Arquivo, em kilobytes |
| `Password::min(15)->uncompromised()` | Senha que não vazou por aí |
| `confirmed` | Senha digitada duas vezes |
| `sometimes` | Só confere se o campo vier |

Falta uma? `php artisan make:rule Cpf`.

## Validação não é regra do negócio

“Quantidade entre 1 e 200” é forma. “Só há 8 em estoque” é **negócio**: depende do momento, e entre a conferência e a gravação alguém pode comprar. Isso se resolve na classe que faz o pedido, dentro da transação.

## O que fica

- [ ] Todo campo usado tem regra.
- [ ] Texto e lista têm tamanho máximo.
- [ ] Uso `validated()`, nunca `all()`.
- [ ] A regra de negócio não está no Form Request.

> [!nao] Para dois campos preciso de uma classe?
>
> Não. `$request->validate([...])` no controlador serve muito bem. Mude para uma classe quando passar de quatro ou cinco regras, ou quando duas rotas usarem as mesmas.

> [!atencao] Lembre assim
>
> A funcionária devolve no balcão, com tudo de uma vez. A diretora só vê pasta completa.
