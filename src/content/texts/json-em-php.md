> [!definicao]
>
> **JSON** é um formato de texto para trocar dados. Tem listas, fichas com campos, textos, números, verdadeiro, falso e nulo. Quase toda API fala JSON, e o PHP já vem com o leitor e o escritor.

> [!analogia] A mala despachada
>
> Para viajar de avião, a roupa sai do armário e vai **dobrada** na mala. Do outro lado, alguém abre e pendura de novo. A mala não leva o armário, nem as gavetas: só o que cabe **dobrado**. E quem abre confere: veio tudo? Esta mala é minha? Alguma coisa pode ter ficado na esteira.

```animacao
mala-despachada-php
```

## Escrever

```php escrever.php
<?php
declare(strict_types=1);

$pedido = [
    'numero' => 1042,
    'cliente' => 'João',
    'itens' => [
        ['flor' => 'rosa', 'qtd' => 12],
        ['flor' => 'lírio', 'qtd' => 2],
    ],
    'urgente' => false,
    'cupom' => null,
];

echo json_encode($pedido, JSON_THROW_ON_ERROR), "\n\n";
echo json_encode($pedido, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), "\n";
```

Rodando com `php escrever.php`:

```text saída
{"numero":1042,"cliente":"Jo\u00e3o","itens":[{"flor":"rosa","qtd":12},{"flor":"l\u00edrio","qtd":2}],"urgente":false,"cupom":null}

{
    "numero": 1042,
    "cliente": "João",
    "itens": [
        {
            "flor": "rosa",
            "qtd": 12
        },
        {
            "flor": "lírio",
            "qtd": 2
        }
    ],
    "urgente": false,
    "cupom": null
}
```

`Jo\u00e3o` é o “ã” escrito de outro jeito. Está certo, e qualquer leitor entende. As opções, juntadas com `|`, deixam legível.

## Ler

```php ler.php
<?php
declare(strict_types=1);

$texto = '{"cliente": "Marta", "itens": [{"flor": "rosa", "qtd": 3}]}';

$dados = json_decode($texto, true, flags: JSON_THROW_ON_ERROR);

echo $dados['cliente'], ' quer ', $dados['itens'][0]['qtd'], "\n";

try {
    json_decode('{"cliente": "Marta",}', true, flags: JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    echo 'JSON ruim: ', $e->getMessage(), "\n";
}

var_dump(json_decode('{"cliente": "Marta",}', true));
```

Rodando com `php ler.php`:

```text saída
Marta quer 3
JSON ruim: Syntax error near location 1:21
NULL
```

- O `true` pede **array**. Sem ele, vêm objetos genéricos.
- A vírgula sobrando é proibida em JSON.
- Sem `JSON_THROW_ON_ERROR`, o erro vira `null`, calado. Um `null` que você lê como “não veio nada”.

## Lista ou ficha?

```php lista.php
<?php
$flores = ['rosa', 'lírio', 'cravo'];
unset($flores[0]);

echo json_encode($flores, JSON_UNESCAPED_UNICODE), "\n";
echo json_encode(array_values($flores), JSON_UNESCAPED_UNICODE), "\n";
echo json_encode([]), ' ', json_encode(new stdClass()), "\n";
```

Rodando com `php lista.php`:

```text saída
{"1":"lírio","2":"cravo"}
["lírio","cravo"]
[] {}
```

Se as chaves não forem 0, 1, 2 em ordem, o PHP escreve `{}` no lugar de `[]`, e o aplicativo do outro lado quebra. Acontece depois de um `array_filter` ou de um `unset`. Passe por `array_values`.

## Números

```php numeros.php
<?php
echo json_encode(['total' => 0.1 + 0.2]), "\n";
echo json_encode(['centavos' => 30]), "\n";

$grande = '{"id": 12345678901234567890}';
var_dump(json_decode($grande, true)['id']);
var_dump(json_decode($grande, true, flags: JSON_BIGINT_AS_STRING)['id']);
```

Rodando com `php numeros.php`:

```text saída
{"total":0.30000000000000004}
{"centavos":30}
float(1.2345678901234567E+19)
string(20) "12345678901234567890"
```

Dinheiro vai em centavos, inteiro. E um número grande demais perde os últimos dígitos. Mande identificadores longos como **texto**.

## Os seus objetos

Por padrão, só as propriedades públicas saem. Para decidir o que sai, implemente `JsonSerializable`:

```php objeto.php
<?php
declare(strict_types=1);

final readonly class Pedido implements JsonSerializable
{
    public function __construct(
        private int $numero,
        private int $centavos,
        private string $cpf,
    ) {}

    public function jsonSerialize(): array
    {
        return [
            'numero' => $this->numero,
            'total' => ['centavos' => $this->centavos, 'moeda' => 'BRL'],
        ];
    }

    /** @param array<string, mixed> $dados */
    public static function deArray(array $dados): self
    {
        return new self(
            $dados['numero'] ?? throw new InvalidArgumentException('falta numero'),
            $dados['centavos'] ?? throw new InvalidArgumentException('falta centavos'),
            $dados['cpf'] ?? '',
        );
    }
}

echo json_encode(new Pedido(1042, 9000, '000.000.000-00')), "\n";

try {
    Pedido::deArray(['numero' => 1042]);
} catch (InvalidArgumentException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php objeto.php`:

```text saída
{"numero":1042,"total":{"centavos":9000,"moeda":"BRL"}}
falta centavos
```

O CPF ficou de fora porque **ninguém o pôs** na lista. É mais seguro que lembrar de tirar.

:::perigo
JSON válido não é dado válido. `{"quantidade": -5}` está perfeito para o leitor. Passe tudo o que chega pela mesma validação de um formulário.
:::

## O que fica

- [ ] `JSON_THROW_ON_ERROR` nos dois sentidos.
- [ ] `array_values` depois de filtrar.
- [ ] Centavos em inteiro, identificador longo em texto.
- [ ] Converto o array em objeto meu logo na entrada.

> [!nao] Só conferir
>
> Para saber se um texto é JSON sem montar os dados, há `json_validate($texto)`, desde o PHP 8.3. Ela gasta bem menos memória.

> [!atencao] Lembre assim
>
> Dobre, despache, desdobre e confira. A mala chega; o armário fica.
