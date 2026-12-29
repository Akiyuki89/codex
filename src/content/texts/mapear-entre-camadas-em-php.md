> [!definicao]
>
> **Mapear** é transformar um formato em outro: a linha da tabela no objeto do domínio, o objeto na resposta JSON. A classe que faz isso é o **mapper**, ou mapeador.

> [!analogia] A mudança de apartamento
>
> Na casa antiga, os livros estavam na estante, por cor. Na nova, vão para o armário, por autor. São os mesmos livros. Alguém precisa **tirar, encaixotar e arrumar** de novo. É chato, e é o preço de cada casa ter os móveis que combinam com ela. Conte as caixas na chegada.

```animacao
mudanca-de-apartamento-php
```

## Os dois formatos

| No domínio | Na tabela |
| --- | --- |
| `DateTimeImmutable $entrega` | `entrega TEXT`, com `2027-05-09` |
| `Situacao $situacao` | `situacao TEXT` |
| `Dinheiro $preco` | `centavos INTEGER` |
| `list<Item> $itens` | outra tabela |

## A classe

```php src/Pedido/Infra/Banco/MapaDePedido.php
<?php

namespace Nino\Pedido\Infra\Banco;

use DateTimeImmutable;
use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido, Situacao};

final class MapaDePedido
{
    /**
     * @param array{numero: int, cliente: string, entrega: string, situacao: string} $linha
     * @param list<array{flor: string, quantidade: int, centavos: int}> $itens
     */
    public function paraDominio(array $linha, array $itens): Pedido
    {
        return Pedido::guardado(
            $linha['numero'],
            $linha['cliente'],
            new DateTimeImmutable($linha['entrega']),
            array_map(
                fn (array $i): Item => new Item($i['flor'], $i['quantidade'], Dinheiro::centavos($i['centavos'])),
                $itens,
            ),
            Situacao::from($linha['situacao']),
        );
    }

    /** @return array{numero: int, cliente: string, entrega: string, situacao: string} */
    public function paraLinha(Pedido $pedido): array
    {
        return [
            'numero' => $pedido->numero,
            'cliente' => $pedido->cliente,
            'entrega' => $pedido->entrega->format('Y-m-d'),
            'situacao' => $pedido->situacao->value,
        ];
    }

    /** @return list<array{flor: string, quantidade: int, centavos: int}> */
    public function paraItens(Pedido $pedido): array
    {
        return array_map(
            fn (Item $i): array => ['flor' => $i->flor, 'quantidade' => $i->quantidade, 'centavos' => $i->preco->centavos],
            $pedido->itens,
        );
    }
}
```

Dois cuidados que só se aprende errando:

- `Pedido::guardado`, e não `Pedido::novo`. Ler um pedido antigo não pode esbarrar em “a entrega é a partir de amanhã”.
- `Situacao::from` lança erro se o banco tiver um valor desconhecido. É o que se quer: um dado estranho deve gritar na leitura, e não três telas depois.

## Contar as caixas

O teste que vale por todos: ir, voltar e comparar.

```php ida-e-volta.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Dominio\{Dinheiro, Item, Pedido, Situacao};
use Nino\Pedido\Infra\Banco\MapaDePedido;

$original = Pedido::guardado(
    42,
    'marta@example.com',
    new DateTimeImmutable('2025-05-11'),
    [new Item('rosa', 12, Dinheiro::centavos(550)), new Item('lírio', 1, Dinheiro::centavos(1200))],
    Situacao::Entregue,
);

$mapa = new MapaDePedido();
$volta = $mapa->paraDominio($mapa->paraLinha($original), $mapa->paraItens($original));

echo json_encode($mapa->paraLinha($original)), "\n";
var_dump($volta == $original);

try {
    $mapa->paraDominio(['situacao' => 'extraviado'] + $mapa->paraLinha($original), []);
} catch (ValueError $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php ida-e-volta.php`:

```text saída
{"numero":42,"cliente":"marta@example.com","entrega":"2025-05-11","situacao":"entregue"}
bool(true)
"extraviado" is not a valid backing value for enum Nino\Pedido\Dominio\Situacao
```

Quando alguém acrescentar um campo ao `Pedido` e esquecer do mapa, este teste cai.

## Do domínio para a tela

O mesmo vale na outra ponta. O caso de uso devolve um DTO, e a borda decide o JSON:

```php
return [
    'numero' => $feito->numero,
    'total' => number_format($feito->totalEmCentavos / 100, 2, ',', '.'),
];
```

Centavos em número, ou `"66,00"` já pronto? É decisão da API. O domínio nem fica sabendo.

## Bibliotecas

- **Doctrine**: o mapeamento é ele. Se a entidade tem os atributos, você não escreve mapa nenhum.
- **symfony/serializer**, **cuyz/valinor**, **spatie/laravel-data**: transformam array em objeto lendo os tipos do construtor. Ótimos na **entrada** de uma API com muitos campos.

Escrito à mão, o mapa é tedioso, e um rename no editor o acompanha. Com biblioteca, some o tédio, e o erro aparece só na hora de rodar. Para meia dúzia de entidades, à mão.

## É muita cópia?

De um cadastro simples, com quatro formatos da mesma coisa: Request, DTO, entidade e modelo? É sim. Quando os quatro são **idênticos** e continuam assim por meses, você está em um cadastro, e as camadas não estão rendendo. Junte.

## O que fica

- [ ] O mapa mora em `Infra`, e o domínio não sabe dele.
- [ ] Há um teste de ida e volta, com todos os campos preenchidos.
- [ ] Ler do banco não aciona regra de criação.
- [ ] Valor desconhecido no banco gera erro.

> [!nao] Onde fica a conversão de fuso horário?
>
> Também aqui. Guarde o instante em UTC, e devolva ao domínio no fuso da loja. Uma data sem hora, como a da entrega, não tem fuso: guarde só o dia.

> [!atencao] Lembre assim
>
> Conte as caixas quando chegar.
