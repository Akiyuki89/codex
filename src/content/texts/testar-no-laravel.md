> [!definicao]
>
> O Laravel traz ferramentas para testar a aplicação inteira sem navegador e sem servidor. O teste faz a requisição por dentro, e você confere a resposta, o banco e o que **seria** enviado.

> [!analogia] O simulador de voo
>
> O piloto treina a pane do motor sem cair. O painel é o de verdade, os botões são os de verdade. O que é falso é o **mundo lá fora**: o vento, a pista, a torre. E o instrutor pode ligar a tempestade às três da tarde de um dia bonito.

```animacao
simulador-de-voo-php
```

## A rota que vamos testar

```php routes/web.php
<?php

use App\Mail\PedidoRecebido;
use App\Models\Cliente;
use App\Models\Pedido;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Route;

Route::post('/pedidos', function (Request $request) {
    $dados = $request->validate([
        'cliente_id' => ['required', 'exists:clientes,id'],
        'cep' => ['required', 'digits:8'],
        'entrega_em' => ['required', 'date', 'after:today'],
    ]);

    $endereco = Http::timeout(3)->get(config('services.cep.url') . "/{$dados['cep']}");

    if ($endereco->failed()) {
        return back()->withErrors(['cep' => 'Não conseguimos conferir o CEP. Tente de novo.']);
    }

    $pedido = Pedido::create(['cliente_id' => $dados['cliente_id'], 'entrega_em' => $dados['entrega_em']]);
    Mail::to(Cliente::find($dados['cliente_id'])->email)->send(new PedidoRecebido($pedido));

    return redirect("/pedidos/{$pedido->id}");
});
```

## O teste

```php tests/Feature/FazerPedidoTest.php
<?php

namespace Tests\Feature;

use App\Mail\PedidoRecebido;
use App\Models\Cliente;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class FazerPedidoTest extends TestCase
{
    use RefreshDatabase;

    private Cliente $marta;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2027-05-05 10:00');
        Http::preventStrayRequests();
        Mail::fake();
        $this->marta = Cliente::factory()->create(['email' => 'marta@example.com']);
    }

    private function pedir(array $mudancas = [])
    {
        return $this->post('/pedidos', [
            'cliente_id' => $this->marta->id, 'cep' => '01001000', 'entrega_em' => '2027-05-09', ...$mudancas,
        ]);
    }

    public function test_grava_e_avisa(): void
    {
        Http::fake(['cep.example/*' => Http::response(['rua' => 'Praça da Sé'])]);

        $this->pedir()->assertRedirect('/pedidos/1');

        $this->assertDatabaseHas('pedidos', ['cliente_id' => $this->marta->id, 'status' => 'aberto']);
        Mail::assertQueued(PedidoRecebido::class, 'marta@example.com');
    }

    public function test_nao_aceita_data_que_ja_passou(): void
    {
        $this->pedir(['entrega_em' => '2027-05-04'])->assertSessionHasErrors('entrega_em');

        $this->assertDatabaseCount('pedidos', 0);
    }

    public function test_o_servico_de_cep_caiu(): void
    {
        Http::fake(['cep.example/*' => Http::response(status: 503)]);

        $this->pedir()->assertSessionHasErrors('cep');

        $this->assertDatabaseCount('pedidos', 0);
        Mail::assertNothingQueued();
    }
}
```

Rodando com `php tests/Feature/FazerPedidoTest.php`:

```text saída
...                                                                 3 / 3 (100%)

Fazer Pedido (Tests\Feature\FazerPedido)
 ✔ Grava e avisa
 ✔ Nao aceita data que ja passou
 ✔ O servico de cep caiu

OK (3 tests, 11 assertions)
```

Repare no terceiro. Derrubar o serviço de CEP de verdade seria impossível. Aqui, é uma linha.

## As peças

**`RefreshDatabase`** cria as tabelas uma vez e põe cada teste em uma transação, desfeita no fim. Um não vê o que o outro gravou.

**As factories** montam o cenário. Diga só o que importa: se o teste não fala do nome da cliente, não o escreva.

**Os dublês** têm todos a mesma forma:

| | Impede | E confere |
| --- | --- | --- |
| `Http::fake()` | Chamadas para fora | `assertSent` |
| `Mail::fake()` | E-mails | `assertQueued` |
| `Queue::fake()` | Jobs | `assertPushed` |
| `Event::fake()` | Ouvintes | `assertDispatched` |
| `Storage::fake()` | Arquivos | `assertExists` |

`preventStrayRequests()` é a rede de proteção: uma chamada que ninguém previu **falha**, em vez de sair para a internet. Ponha no `TestCase` do projeto.

**`travelTo`** muda o relógio. Sem ele, este teste quebraria sozinho em 9 de maio de 2027.

## Que teste escrever

Comece pelos de `Feature`, que chamam a rota. Eles provam que tudo está ligado e sobrevivem quando você muda as classes por dentro. `Unit` fica para regra com muitos casos: cálculo de frete, de desconto.

Para cada rota que grava: dá certo, dado errado, sem permissão, o serviço de fora caiu.

E evite conferir a tela letra por letra. `assertSee('Recebemos')` basta.

## SQLite ou o banco de verdade?

SQLite em memória é rápido e vem de fábrica. Mas ele é **mais permissivo** que o PostgreSQL e o MySQL: tipos, JSON, datas, travas. Se a produção usa outro banco, rode os testes nele, ao menos no [CI](/conceitos/testes-com-banco-de-verdade-em-php).

## Mais rápido

```bash
php artisan test --parallel
php artisan test --profile
```

O segundo mostra os dez mais lentos. Quase sempre há um `sleep` ou uma chamada de verdade escondida.

## No navegador

Tela com muito JavaScript precisa de um navegador de verdade. O Pest tem um complemento para isso, e o Laravel mantém o *Dusk*. São lentos: poucos, só nos caminhos que dão dinheiro.

## O que fica

- [ ] Nenhum teste fala com a internet.
- [ ] Cada rota que grava tem o seu caso de erro.
- [ ] O relógio está parado onde há data.
- [ ] Rodam em menos de um minuto, ou ninguém os roda.

> [!nao] O teste deu 419 ou 302 sem motivo
>
> 302 é o redirecionamento da validação: chame `->assertSessionHasNoErrors()` para ver o que faltou. Ou `$this->withoutExceptionHandling()`, que mostra o erro original.

> [!atencao] Lembre assim
>
> Painel de verdade, mundo de mentira. E você liga a tempestade.
