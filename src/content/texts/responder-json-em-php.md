> [!definicao]
>
> **JSON** é um formato de texto para programas trocarem dados. Uma página que responde JSON, em vez de HTML, é uma **API**: quem lê é outro programa.

> [!analogia] A ficha para a transportadora
>
> Para a cliente, um cartão bonito com letra desenhada. Para a transportadora, uma **ficha padrão**: nome, rua, peso, sempre nos mesmos campos. A máquina deles lê mil por hora. Se um dia, no campo do peso, vier “uns dois quilinhos”, a esteira para. A ficha não precisa ser bonita. Precisa ser **sempre igual**.

```animacao
ficha-da-transportadora-php
```

## Enviar

```php flores.php
<?php
declare(strict_types=1);

$flores = [
    ['nome' => 'lírio', 'preco' => 8.0, 'disponivel' => true],
    ['nome' => 'rosa', 'preco' => 5.5, 'disponivel' => false],
];

header('Content-Type: application/json');
echo json_encode($flores, JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION | JSON_THROW_ON_ERROR), "\n";
```

```bash
curl -i http://localhost:8000/flores.php
```

```text saída
HTTP/1.1 200 OK
Content-Type: application/json

[{"nome":"lírio","preco":8.0,"disponivel":true},{"nome":"rosa","preco":5.5,"disponivel":false}]
```

Cada opção tem um motivo:

| Opção | Sem ela |
| --- | --- |
| `JSON_UNESCAPED_UNICODE` | `lírio` vira `l\u00edrio`. Vale o mesmo, mas ocupa mais |
| `JSON_PRESERVE_ZERO_FRACTION` | `8.0` vira `8` |
| `JSON_THROW_ON_ERROR` | Um defeito vira `false`, calado |

## Receber

Quando quem chama manda JSON, `$_POST` fica **vazio**. O texto está no corpo:

```php encomendar.php
<?php
declare(strict_types=1);

function responder(int $codigo, array $dados): never
{
    http_response_code($codigo);
    header('Content-Type: application/json');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), "\n";
    exit;
}

try {
    $pedido = json_decode(file_get_contents('php://input'), true, flags: JSON_THROW_ON_ERROR);
} catch (JsonException) {
    responder(400, ['erro' => 'O corpo não é um JSON válido.']);
}

$quantidade = $pedido['quantidade'] ?? null;
if (!is_int($quantidade) || $quantidade < 1) {
    responder(422, ['erro' => 'quantidade deve ser um inteiro maior que zero']);
}

responder(201, ['id' => 42, 'quantidade' => $quantidade]);
```

```bash
curl -d '{"quantidade": 12}' http://localhost:8000/encomendar.php
curl -d '{"quantidade": "doze"}' http://localhost:8000/encomendar.php
curl -d '{quantidade' http://localhost:8000/encomendar.php
```

```text saída
{"id":42,"quantidade":12}
  -> 201
{"erro":"quantidade deve ser um inteiro maior que zero"}
  -> 422
{"erro":"O corpo não é um JSON válido."}
  -> 400
```

O segundo argumento de `json_decode`, `true`, pede **arrays**. Sem ele, vêm objetos.

## Lista ou objeto?

```php formas.php
<?php

echo json_encode(['rosa', 'cravo']), "\n";
echo json_encode([0 => 'rosa', 2 => 'cravo']), "\n";
echo json_encode([]), ' ', json_encode(new stdClass()), "\n";
```

Rodando com `php formas.php`:

```text saída
["rosa","cravo"]
{"0":"rosa","2":"cravo"}
[] {}
```

Um buraco na numeração muda `[ ]` para `{ }`, e o aplicativo do outro lado quebra. Depois de `array_filter`, passe por `array_values`.

- [ ] O erro também é JSON, com o código certo
- [ ] `JSON_THROW_ON_ERROR` em toda leitura e escrita
- [ ] Escolho os campos um por um, em vez de mandar a linha inteira do banco

> [!nao] Dinheiro em JSON
>
> Mande centavos inteiros, ou um texto como `"19.90"`. Números com vírgula, em JSON, viram `float` em quase toda linguagem.

> [!atencao] Um `echo` esquecido
>
> Um `var_dump` antes do JSON, ou um aviso do PHP na tela, e quem lê recebe um texto quebrado. Se a API “parou do nada”, abra a resposta crua com o `curl`.
