> [!definicao]
>
> Um **caso de uso** é uma ação completa que alguém pede ao sistema: “fazer pedido”, “cancelar pedido”. No código, é uma classe da pasta `Aplicacao` que busca o necessário, manda o domínio agir e guarda o resultado.

> [!analogia] O diretor de cena do teatro
>
> Ele tem o roteiro na mão: “luz, entra a Marta, fecha a cortina”. Não atua, não costura figurino, não opera o refletor. Só diz **quem**, **quando**. Se a atriz muda o jeito de chorar, o roteiro dele continua igual.

```animacao
diretor-de-cena-php
```

## A classe

```php src/Pedido/Aplicacao/FazerPedido.php
<?php

namespace Nino\Pedido\Aplicacao;

use Nino\Pedido\Dominio\Item;
use Nino\Pedido\Dominio\Pedido;

final readonly class FazerPedido
{
    public function __construct(
        private Pedidos $pedidos,
        private Catalogo $catalogo,
        private Avisos $avisos,
        private Transacao $transacao,
        private Relogio $relogio,
    ) {}

    public function __invoke(NovoPedido $novo): PedidoFeito
    {
        $pedido = $this->transacao->tudoOuNada(function () use ($novo): Pedido {
            $itens = [];
            foreach ($novo->flores as $flor => $quantidade) {
                $itens[] = new Item($flor, $quantidade, $this->catalogo->separar($flor, $quantidade));
            }

            $pedido = Pedido::novo($this->pedidos->proximoNumero(), $novo->cliente, $novo->entrega, $itens, $this->relogio->agora());
            $this->pedidos->guardar($pedido);

            return $pedido;
        });

        $this->avisos->pedidoFeito($pedido);

        return new PedidoFeito($pedido->numero, $pedido->total()->centavos);
    }
}
```

Leia em voz alta: separe as flores, monte o pedido, guarde, avise. Um roteiro.

## O que ele não tem

Procure por um `if`. Não há. “A entrega é a partir de amanhã” está no `Pedido`. “Não há 3 lírios” está atrás do `Catalogo`. O caso de uso dá a ordem, e cada peça sabe dizer não.

Um `if` aqui não é proibido. Mas pergunte: esta condição é uma **regra** que outro caso de uso também precisaria? Então ela é do domínio.

## Rodando

```php roteiro.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido};
use Nino\Testes\EmMemoria;

$loja = new EmMemoria(new DateTimeImmutable('2027-05-05 10:00'));
$fazer = new FazerPedido($loja, $loja, $loja, $loja, $loja);

$pedidos = [
    'Marta' => new NovoPedido('marta@example.com', new DateTimeImmutable('2027-05-09'), ['rosa' => 12, 'lírio' => 1]),
    'João' => new NovoPedido('joao@example.com', new DateTimeImmutable('2027-05-09'), ['rosa' => 5, 'lírio' => 3]),
    'Bia' => new NovoPedido('bia@example.com', new DateTimeImmutable('2027-05-05'), ['rosa' => 1]),
];

foreach ($pedidos as $quem => $novo) {
    try {
        $feito = $fazer($novo);
        echo "$quem: pedido {$feito->numero}, {$feito->totalEmCentavos} centavos\n";
    } catch (DomainException $e) {
        echo "$quem: {$e->getMessage()}\n";
    }
}

echo "no balde: {$loja->estoque['rosa']} rosas e {$loja->estoque['lírio']} lírio\n";
echo 'avisados: ', implode(', ', $loja->avisados), "\n";
```

Rodando com `php roteiro.php`:

```text saída
Marta: pedido 42, 7800 centavos
João: Não há 3 de lírio.
Bia: A entrega é a partir de amanhã.
no balde: 28 rosas e 1 lírio
avisados: 42
```

As cinco rosas do João voltaram ao balde quando faltou lírio. Isso é trabalho da `Transacao`, que tem um artigo só dela.

## Quantos arquivos

```arvore
src/Pedido/Aplicacao/
  CancelarPedido.php
  FazerPedido.php
  MarcarEntrega.php
  PedidosDoDia.php
```

Quem chega ao projeto abre esta pasta e sabe **o que o sistema faz**, sem ler uma linha. É o melhor argumento a favor de uma classe por ação.

## Leitura também é caso de uso?

Listar os pedidos do dia não muda nada e não tem regra. Pode ser uma classe de consulta, que devolve linhas prontas, sem montar entidades. Não obrigue a leitura a passar por todas as peças da escrita.

## Um chama o outro?

Evite. Se `FazerPedido` chama `CadastrarCliente`, há duas transações, dois avisos, e ninguém sabe quem manda. O que os dois compartilham costuma ser uma regra (domínio) ou uma peça (interface).

## O que fica

- [ ] O nome é um verbo que o Nino usaria.
- [ ] Recebe um objeto de entrada, e devolve um de saída.
- [ ] Cinco ou seis linhas de roteiro.
- [ ] Nenhuma menção a HTTP, SQL ou framework.

> [!nao] Cinco dependências não é demais?
>
> Está no limite. O relógio e a transação são infraestrutura e se repetem em todos. Se passar de seis, veja se o caso de uso não faz duas coisas.

> [!atencao] Lembre assim
>
> O diretor de cena chama. Quem atua é o elenco.
