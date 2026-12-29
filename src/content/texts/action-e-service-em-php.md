> [!definicao]
>
> Uma **action** é uma classe que faz uma única operação do negócio, como `CancelarPedido`. Um **service** reúne várias operações sobre o mesmo assunto. As duas tiram a regra do controlador, que deveria só receber e responder.

> [!analogia] As receitas em fichas
>
> Na cozinha há um caderno grosso, “Coisas de Forno”, com sessenta receitas, e alguém arranca uma página sem querer. Na outra cozinha, **uma ficha para cada prato**: “Pão de queijo”. Quer fazer? Pegue a ficha. Ela diz os ingredientes e os passos. O garçom não cozinha, só entrega a ficha.

```animacao
receitas-em-fichas-php
```

## O controlador gordo

```php
public function cancelar(Request $request, int $id)
{
    $pedido = Pedido::findOrFail($id);
    if ($pedido->status === 'entregue') {
        return back()->withErrors('Já foi entregue');
    }
    DB::transaction(function () use ($pedido) {
        foreach ($pedido->itens as $item) {
            Flor::find($item->flor_id)->increment('estoque', $item->quantidade);
        }
        $pedido->update(['status' => 'cancelado']);
    });
    Mail::to($pedido->cliente)->send(new PedidoCancelado($pedido));

    return redirect('/pedidos');
}
```

Aí o Nino pede: “cancele sozinho os que não pagarem em um dia”. A tarefa da agenda não tem `Request` nem `back()`. Alguém **copia** o miolo. Um mês depois, as duas cópias são diferentes.

## A ficha

```php src/loja.php
<?php

enum Situacao
{
    case Aberto;
    case Entregue;
    case Cancelado;
}

final class Pedido
{
    /** @param array<string, int> $itens flor => quantidade */
    public function __construct(
        public readonly int $numero,
        public readonly array $itens,
        public private(set) Situacao $situacao = Situacao::Aberto,
    ) {}

    public function cancelar(): void
    {
        if ($this->situacao !== Situacao::Aberto) {
            throw new DomainException("O pedido {$this->numero} não pode mais ser cancelado.");
        }

        $this->situacao = Situacao::Cancelado;
    }
}

interface Pedidos
{
    public function comNumero(int $numero): Pedido;

    public function guardar(Pedido $pedido): void;
}

interface Estoque
{
    public function devolver(string $flor, int $quantidade): void;
}
```

```php src/CancelarPedido.php
<?php

final readonly class CancelarPedido
{
    public function __construct(private Pedidos $pedidos, private Estoque $estoque) {}

    public function __invoke(int $numero): void
    {
        $pedido = $this->pedidos->comNumero($numero);
        $pedido->cancelar();

        foreach ($pedido->itens as $flor => $quantidade) {
            $this->estoque->devolver($flor, $quantidade);
        }

        $this->pedidos->guardar($pedido);
    }
}
```

```php usar.php
<?php

require 'src/loja.php';
require 'src/CancelarPedido.php';

$memoria = new class implements Pedidos, Estoque {
    /** @var array<int, Pedido> */
    public array $pedidos = [];

    /** @var array<string, int> */
    public array $flores = ['rosa' => 5];

    public function comNumero(int $numero): Pedido
    {
        return $this->pedidos[$numero] ?? throw new DomainException("Não existe o pedido $numero.");
    }

    public function guardar(Pedido $pedido): void
    {
        $this->pedidos[$pedido->numero] = $pedido;
    }

    public function devolver(string $flor, int $quantidade): void
    {
        $this->flores[$flor] += $quantidade;
    }
};
$memoria->guardar(new Pedido(42, ['rosa' => 12]));
$memoria->guardar(new Pedido(43, ['rosa' => 3], Situacao::Entregue));

$cancelar = new CancelarPedido($memoria, $memoria);

foreach ([42, 43, 99] as $numero) {
    try {
        $cancelar($numero);
        echo "$numero cancelado, rosas: {$memoria->flores['rosa']}\n";
    } catch (DomainException $e) {
        echo $e->getMessage(), "\n";
    }
}
```

Rodando com `php usar.php`:

```text saída
42 cancelado, rosas: 17
O pedido 43 não pode mais ser cancelado.
Não existe o pedido 99.
```

Agora o controlador, a tarefa da agenda, o comando e a API chamam **a mesma** `CancelarPedido`. Cada um traduz a exceção do seu jeito: uma mensagem na tela, um 409, uma linha no registro.

## O que mora onde

| Coisa | Lugar |
| --- | --- |
| “O campo é obrigatório”, “é um número” | Validação da entrada |
| “Entregue não se cancela” | O próprio `Pedido` |
| “Cancelar devolve o estoque” | A action |
| “Esta pessoa pode cancelar?” | Policy ou voter |
| “Avise a cliente” | Evento, depois |
| “Mostre em verde” | A tela |

A pergunta que separa as duas do meio: a regra precisa de **um** objeto só? Fica nele. Precisa de vários, ou do banco? Vai para a action.

## Action ou service?

`PedidoService`, com `criar`, `cancelar`, `pagar`, `reembolsar`, funciona no começo. Depois tem trinta métodos e doze dependências no construtor, das quais cada método usa duas.

A action tem um método só. Não cresce, o nome já diz o que faz, e a pasta vira um índice do sistema:

```arvore
src/Pedido/
  AbrirPedido.php
  CancelarPedido.php
  PagarPedido.php
  ReembolsarPedido.php
```

Service combina com operações pequenas que compartilham quase tudo: `CalculadoraDeFrete`, `ConversorDeMoeda`. Repare: são **coisas**, e não “PedidoService”.

## Regras para uma boa action

- Recebe dados simples ou um DTO. Nunca o `Request`.
- Não lê a sessão nem o usuário logado. Isso vem como parâmetro.
- Devolve pouco: o número criado, ou nada.
- Uma action que chama outra, que chama outra… esconde uma sequência. Prefira uma que orquestre.

## Pequeno demais?

`BuscarFlorPorId`, que só repassa ao repositório, não precisa existir. O controlador pode ler direto. Actions são para o que **muda** alguma coisa ou tem uma regra.

## O que fica

- [ ] O controlador cabe em quinze linhas.
- [ ] A mesma ação serve à web, à fila e ao terminal.
- [ ] A regra de um objeto está nele.
- [ ] Os nomes são verbos que o Nino usa.

> [!nao] Isto é o mesmo que caso de uso?
>
> Quase. Na arquitetura limpa, ele se chama caso de uso e tem uma exigência a mais: não conhecer o framework. Uma action do Laravel costuma usar o Eloquent, e tudo bem para muitos projetos.

> [!atencao] Lembre assim
>
> Uma ficha por prato. E o garçom não cozinha.
