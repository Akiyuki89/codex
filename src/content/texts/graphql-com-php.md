> [!definicao]
>
> **GraphQL** é uma linguagem para pedir dados a uma API: quem chama diz exatamente quais campos quer, e recebe só eles. Em PHP, a base de quase tudo é a biblioteca `webonyx/graphql-php`.

> [!analogia] O prato por quilo
>
> No prato feito, vem arroz, feijão, bife e salada, queira ou não. No **quilo**, você passa com o prato e pega só o que quer. A cozinha gosta: não joga comida fora. Mas precisa de uma balança, ou alguém leva a travessa inteira.

```animacao
prato-por-quilo-php
```

## O esquema

```graphql loja.graphql
type Query {
    pedido(numero: Int!): Pedido
    pedidosDoDia(dia: String!): [Pedido!]!
}

type Pedido {
    numero: Int!
    entrega: String!
    cliente: Cliente!
}

type Cliente {
    nome: String!
    pedidos: [Pedido!]!
}
```

O `!` quer dizer “nunca vem vazio”. Este arquivo serve de documentação, de conferência e de contrato com quem faz a tela.

## O servidor

```php src/loja.php
<?php

use GraphQL\Deferred;
use GraphQL\GraphQL;
use GraphQL\Utils\BuildSchema;
use GraphQL\Validator\DocumentValidator;
use GraphQL\Validator\Rules\{QueryComplexity, QueryDepth};

final class Loja
{
    public int $consultas = 0;

    private array $pedidos = [42 => ['numero' => 42, 'entrega' => '2027-05-09', 'clienteId' => 1], 43 => ['numero' => 43, 'entrega' => '2027-05-09', 'clienteId' => 2], 44 => ['numero' => 44, 'entrega' => '2027-05-09', 'clienteId' => 1]];
    private array $clientes = [1 => ['id' => 1, 'nome' => 'Marta'], 2 => ['id' => 2, 'nome' => 'João']];

    /** Cada chamada é uma ida ao banco */
    public function pedidos(callable $quais): array
    {
        $this->consultas++;

        return array_values(array_filter($this->pedidos, $quais));
    }

    public function clientes(array $ids): array
    {
        $this->consultas++;

        return array_intersect_key($this->clientes, array_flip($ids));
    }
}

/** Junta os pedidos de cliente e busca todos de uma vez */
final class ClientesJuntos
{
    private array $faltam = [];
    private array $achados = [];

    public function __construct(private Loja $loja) {}

    public function pedir(int $id): Deferred
    {
        $this->faltam[$id] = $id;

        return new Deferred(function () use ($id): array {
            if ($this->faltam !== []) {
                $this->achados += $this->loja->clientes($this->faltam);
                $this->faltam = [];
            }

            return $this->achados[$id];
        });
    }
}

function responder(Loja $loja, string $consulta, bool $juntar = true): array
{
    $juntos = new ClientesJuntos($loja);

    $esquema = BuildSchema::build(file_get_contents('loja.graphql'), function (array $tipo) use ($loja, $juntos, $juntar): array {
        $campos = [
            'Query' => [
                'pedido' => fn ($_, array $args) => $loja->pedidos(fn ($p) => $p['numero'] === $args['numero'])[0] ?? null,
                'pedidosDoDia' => fn ($_, array $args) => $loja->pedidos(fn ($p) => $p['entrega'] === $args['dia']),
            ],
            'Pedido' => [
                'cliente' => fn (array $pedido) => $juntar
                    ? $juntos->pedir($pedido['clienteId'])
                    : $loja->clientes([$pedido['clienteId']])[$pedido['clienteId']],
            ],
            'Cliente' => [
                'pedidos' => fn (array $cliente) => $loja->pedidos(fn ($p) => $p['clienteId'] === $cliente['id']),
            ],
        ][$tipo['name']] ?? [];

        return ['resolveField' => fn ($objeto, $args, $_, $info) => isset($campos[$info->fieldName]) ? $campos[$info->fieldName]($objeto, $args) : $objeto[$info->fieldName]] + $tipo;
    });

    $regras = [...DocumentValidator::allRules(), new QueryDepth(5), new QueryComplexity(100)];

    return GraphQL::executeQuery($esquema, $consulta, validationRules: $regras)->toArray();
}
```

O **resolvedor** é cada uma daquelas funções pequenas. Campos simples, como `numero`, saem direto do array.

```php usar.php
<?php

require 'vendor/autoload.php';
require 'src/loja.php';

$mostrar = fn (array $r) => print(json_encode($r, JSON_UNESCAPED_UNICODE) . "\n");

$mostrar(responder(new Loja(), '{ pedido(numero: 42) { numero cliente { nome } } }'));
$mostrar(responder(new Loja(), '{ pedido(numero: 99) { numero } }'));
$mostrar(responder(new Loja(), '{ pedido(numero: 42) { telefone } }'));

foreach (['uma por uma' => false, 'juntas' => true] as $como => $juntar) {
    $loja = new Loja();
    responder($loja, '{ pedidosDoDia(dia: "2027-05-09") { numero cliente { nome } } }', $juntar);
    echo "$como: {$loja->consultas} consultas\n";
}

$funda = '{ pedido(numero: 42) { cliente { pedidos { cliente { pedidos { cliente { pedidos { numero } } } } } } } }';
echo responder(new Loja(), $funda)['errors'][0]['message'], "\n";
```

Rodando com `php usar.php`:

```text saída
{"data":{"pedido":{"numero":42,"cliente":{"nome":"Marta"}}}}
{"data":{"pedido":null}}
{"errors":[{"message":"Cannot query field \"telefone\" on type \"Pedido\".","locations":[{"line":1,"column":24}]}]}
uma por uma: 4 consultas
juntas: 2 consultas
Max query depth should be 5 but got 6.
```

A primeira resposta tem só o que foi pedido. A terceira nem chegou ao banco: o esquema recusou.

## As mil consultas

Com três pedidos, “uma por uma” fez quatro consultas: uma para a lista e uma para cada cliente. Com duzentos, seriam 201. É o [N mais 1](/conceitos/problema-n-mais-1-em-php), e no GraphQL ele aparece sozinho.

O `Deferred` adia: primeiro **anota** todos os clientes de que vai precisar, depois busca todos com um `WHERE id IN (...)`. Fora do PHP, essa ideia se chama DataLoader.

## Limites

A última consulta vai e volta entre cliente e pedidos. Com dez níveis e muitos dados, uma pessoa derruba o servidor com uma linha. Por isso:

- `QueryDepth`: níveis no máximo.
- `QueryComplexity`: uma nota de custo no máximo.
- Listas sempre com paginação.
- `DisableIntrospection`, se a API não é pública. Não protege por si, só não entrega o mapa.

Autorização se confere **em cada campo** que importa. `cliente { pedidos }` pode mostrar pedidos de outra pessoa por um caminho que você não previu.

## Erros

GraphQL responde 200 mesmo com erro, e o erro vem na lista `errors`. Mensagens de exceções comuns são trocadas por “Internal server error”, a menos que a exceção implemente `ClientAware`. Bom comportamento: o seu SQL não vaza.

## Nos frameworks

- **Lighthouse**, no Laravel: escreve-se só o esquema, com diretivas como `@find`, `@paginate` e `@belongsTo`, que já junta as buscas.
- **API Platform**, no Symfony: ligue o GraphQL, e os recursos aparecem nele.

Para mais que um exemplo, use um deles.

## Vale a pena?

GraphQL brilha quando várias telas diferentes, de times diferentes, pedem recortes diferentes. Com um site e um aplicativo seus, um REST com bons campos é mais simples, e o cache HTTP funciona de graça.

## O que fica

- [ ] O esquema está no repositório, e a tela é feita a partir dele.
- [ ] Uma lista de 200 não faz 200 consultas.
- [ ] Há limite de profundidade e de custo.
- [ ] A permissão é conferida por campo.

> [!nao] Como são as mudanças de dados?
>
> Pelo tipo `Mutation`, com um campo por ação: `cancelarPedido(numero: Int!)`. O resolvedor chama o mesmo caso de uso da web.

> [!atencao] Lembre assim
>
> Por quilo, cada um pega o que quer. Mas tem balança.
