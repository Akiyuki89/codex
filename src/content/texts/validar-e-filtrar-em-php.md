> [!definicao]
>
> **Validar** é perguntar “isto serve?” e recusar o que não serve. **Filtrar** é arrumar o que serve, como tirar espaços sobrando.

> [!analogia] O recebimento de mercadorias
>
> Chega o caminhão do Ceasa, e a Dora confere **na porta**. Vieram as caixas? São rosas mesmo? Estão frescas? O que não passa volta com o motorista. Se ela deixasse entrar para ver depois, a caixa ruim já estaria no meio das boas. E ela não procura “tudo o que pode estar errado”: tem uma **lista do que foi pedido**.

```animacao
recebimento-de-mercadorias-php
```

## Três perguntas, nesta ordem

| Pergunta | Exemplo |
| --- | --- |
| Veio? | O campo existe e não está em branco |
| Tem a forma certa? | É um número, é um e-mail, é uma data |
| Faz sentido **aqui**? | Entre 1 e 500, data no futuro, flor que vendemos |

## filter_var

```php filtros.php
<?php

$testes = [
    ['12', FILTER_VALIDATE_INT],
    ['12 rosas', FILTER_VALIDATE_INT],
    ['7.50', FILTER_VALIDATE_FLOAT],
    ['marta@flores.example', FILTER_VALIDATE_EMAIL],
    ['marta@', FILTER_VALIDATE_EMAIL],
    ['https://flores.example', FILTER_VALIDATE_URL],
];

foreach ($testes as [$valor, $filtro]) {
    echo str_pad($valor, 24), json_encode(filter_var($valor, $filtro)), "\n";
}
```

Rodando com `php filtros.php`:

```text saída
12                      12
12 rosas                false
7.50                    7.5
marta@flores.example    "marta@flores.example"
marta@                  false
https://flores.example  "https:\/\/flores.example"
```

Ele devolve o valor **já convertido**, ou `false`. Compare com `=== false`, porque zero é um número válido.

## Uma função que valida tudo

```php encomenda.php
<?php
declare(strict_types=1);

const FLORES = ['rosa', 'lírio', 'cravo'];

/** @return array{0: array<string, mixed>, 1: array<string, string>} dados e erros */
function validarEncomenda(array $entrada, DateTimeImmutable $hoje): array
{
    $texto = fn (string $campo): string => is_string($entrada[$campo] ?? null) ? trim($entrada[$campo]) : '';
    $erros = [];

    $nome = $texto('nome');
    if ($nome === '' || mb_strlen($nome) > 80) {
        $erros['nome'] = 'Escreva um nome de até 80 letras.';
    }

    $flor = $texto('flor');
    if (!in_array($flor, FLORES, true)) {
        $erros['flor'] = 'Escolha uma flor da lista.';
    }

    $quantidade = filter_var($texto('quantidade'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 500]]);
    if ($quantidade === false) {
        $erros['quantidade'] = 'De 1 a 500.';
    }

    $entrega = DateTimeImmutable::createFromFormat('!Y-m-d', $texto('entrega'));
    if ($entrega === false || $entrega->format('Y-m-d') !== $texto('entrega')) {
        $erros['entrega'] = 'Data inválida.';
    } elseif ($entrega < $hoje) {
        $erros['entrega'] = 'Essa data já passou.';
    }

    return [compact('nome', 'flor', 'quantidade', 'entrega'), $erros];
}

$hoje = new DateTimeImmutable('2026-05-01');

[, $erros] = validarEncomenda(['nome' => ' ', 'flor' => 'orquídea', 'quantidade' => '0', 'entrega' => '2026-02-30'], $hoje);
print_r($erros);

[$dados, $erros] = validarEncomenda(['nome' => ' Marta ', 'flor' => 'rosa', 'quantidade' => '12', 'entrega' => '2026-05-10'], $hoje);
echo count($erros), ' erros; ', $dados['quantidade'] * 5, "\n";
```

Rodando com `php encomenda.php`:

```text saída
Array
(
    [nome] => Escreva um nome de até 80 letras.
    [flor] => Escolha uma flor da lista.
    [quantidade] => De 1 a 500.
    [entrega] => Data inválida.
)
0 erros; 60
```

Olhe os detalhes:

- **Lista do que é aceito**: `in_array` contra as flores que existem. Não tente listar o que é proibido
- **30 de fevereiro**: o PHP transformaria em 2 de março, calado. Comparar com o texto original pega isso
- **`is_string`**: alguém pode mandar um array no lugar do nome
- **Todos os erros de uma vez**: ninguém merece corrigir um, enviar e descobrir o próximo
- **`$hoje` vem por parâmetro**: assim dá para testar

Daqui para dentro, `$dados['quantidade']` é um `int` de verdade.

## Validar não é escapar

Um nome como `João <Jão> D'Ávila` pode ser **válido**. Não apague os sinais dele. Guarde como veio, e cuide do sinal na hora de **mostrar**, com `htmlspecialchars`, ou de **gravar**, com consultas preparadas. São defesas diferentes, em lugares diferentes.

- [ ] Toda entrada passa por aqui antes de ser usada
- [ ] Listas de opções são conferidas no servidor
- [ ] Todo texto tem tamanho máximo

> [!nao] Nos frameworks
>
> O Laravel escreve isto como `'quantidade' => 'required|integer|between:1,500'`. As perguntas são as mesmas. Agora você sabe o que há por baixo.

> [!atencao] Limpar em vez de recusar
>
> “Se vier letra, eu tiro.” O cliente digitou `1O` com a letra O, e recebeu 1 rosa. Diga que está errado e deixe a pessoa corrigir.
