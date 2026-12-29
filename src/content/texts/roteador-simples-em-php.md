> [!definicao]
>
> Um **roteador** olha a ação (GET, POST) e o caminho do pedido, encontra a função certa e a chama com as partes variáveis do endereço.

> [!analogia] A central de encomendas
>
> O pacote chega com uma etiqueta: `ENTREGA/CENTRO/42`. O separador tem uma tabela na parede: tudo que é `ENTREGA/`**bairro**`/`**número** vai para a esteira 3. Ele não conhece o Centro nem o 42. Reconhece o **formato** e passa os dois pedaços adiante. Se nada na tabela serve, o pacote volta.

```animacao
central-de-encomendas-php
```

## A tabela

É assim que queremos usar:

```php index.php
<?php
declare(strict_types=1);

require __DIR__ . '/roteador.php';

$rotas = new Roteador();
$rotas->ligar('GET', '/', fn (): string => "Vitrine\n");
$rotas->ligar('GET', '/pedidos/{id}', fn (string $id): string => "Pedido $id\n");
$rotas->ligar('POST', '/pedidos', fn (): string => "Criado\n");
$rotas->ligar('GET', '/clientes/{cliente}/pedidos/{id}', fn (string $cliente, string $id): string => "Pedido $id de $cliente\n");

echo $rotas->responder($_SERVER['REQUEST_METHOD'], parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/');
```

## O roteador

```php roteador.php
<?php
declare(strict_types=1);

final class Roteador
{
    /** @var list<array{string, string, Closure}> */
    private array $rotas = [];

    public function ligar(string $acao, string $caminho, Closure $funcao): void
    {
        $formato = preg_replace('/\{(\w+)\}/', '(?<$1>[^/]+)', $caminho);
        $this->rotas[] = [$acao, "#^$formato$#", $funcao];
    }

    public function responder(string $acao, string $caminho): string
    {
        $permitidas = [];

        foreach ($this->rotas as [$acaoDaRota, $formato, $funcao]) {
            if (!preg_match($formato, $caminho, $partes)) {
                continue;
            }
            if ($acaoDaRota !== $acao) {
                $permitidas[] = $acaoDaRota;
                continue;
            }

            $nomeadas = array_filter($partes, is_string(...), ARRAY_FILTER_USE_KEY);

            return $funcao(...array_map(rawurldecode(...), $nomeadas));
        }

        if ($permitidas !== []) {
            http_response_code(405);
            header('Allow: ' . implode(', ', $permitidas));

            return "Ação não permitida\n";
        }

        http_response_code(404);

        return "Não existe\n";
    }
}
```

São umas quarenta linhas. As duas que assustam:

- `preg_replace` troca `{id}` por um pedaço de **expressão regular**: “qualquer coisa que não seja barra, e chame de `id`”
- `$funcao(...$nomeadas)` espalha as partes nos argumentos, **pelo nome**. Por isso o parâmetro precisa se chamar `$id`

## Funcionando

```text saída
GET /                           Vitrine
GET /pedidos/42                 Pedido 42
POST /pedidos                   Criado
GET /clientes/marta/pedidos/7   Pedido 7 de marta
DELETE /pedidos/42              Ação não permitida
GET /banana                     Não existe
```

`DELETE /pedidos/42` não deu 404: o endereço **existe**, só não aceita aquela ação. O 405 conta isso, e o `Allow` diz o que ele aceita.

## A parte variável é dado de fora

`/pedidos/42` ou `/pedidos/banana`: o `{id}` chega como texto, e quem escreveu foi o visitante. Confira antes de usar. E pergunte também: **este** pedido é **desta** pessoa? Trocar 42 por 43 no endereço é a primeira coisa que um curioso faz.

## Use um pronto

| Pacote | Para |
| --- | --- |
| `nikic/fast-route` | Só rotas, muito rápido |
| Slim | Rotas e o básico de uma API |
| Laravel, Symfony | O conjunto inteiro |

Eles cuidam de nomes de rotas, grupos, cache e detalhes que este ignora. Você já sabe o que acontece lá dentro.

- [ ] Sei a diferença entre 404 e 405
- [ ] O `id` do endereço é conferido, e o dono também

> [!nao] A ordem importa
>
> `/pedidos/novo` e `/pedidos/{id}` servem para o mesmo endereço, e ganha a **primeira**. Ponha as fixas antes das variáveis.

> [!atencao] Endereço com ação dentro
>
> `/apagarPedido/42` e `/salvarCliente`. O verbo já existe: é o método. `DELETE /pedidos/42` diz tudo.
