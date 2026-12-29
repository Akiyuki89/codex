> [!definicao]
>
> Um tipo **anulável** aceita também `null`. Um tipo **união** aceita um entre vários. Um tipo **interseção** exige que o valor cumpra todos.

> [!analogia] O que a porta aceita
>
> A porta do depósito abre com **chave ou crachá**: qualquer um dos dois serve. O campo “telefone” da ficha aceita **um número ou ficar em branco**. E, para dirigir a caminhonete, é preciso ter **carteira e curso**: um só não basta. São três regras diferentes, e cada uma tem o seu sinal.

```animacao
chave-ou-cracha-php
```

## Ou nada: ?

```php anulavel.php
<?php
declare(strict_types=1);

function acharTelefone(string $cliente): ?string
{
    $agenda = ['Marta' => '98765-4321'];

    return $agenda[$cliente] ?? null;
}

foreach (['Marta', 'João'] as $nome) {
    $telefone = acharTelefone($nome);
    echo $nome, ': ', $telefone ?? 'não informado', "\n";
}
```

Rodando com `php anulavel.php`:

```text saída
Marta: 98765-4321
João: não informado
```

`?string` conta, já na declaração, que **pode não haver**. Quem chama fica avisado e trata os dois casos.

`?string` é o mesmo que `string|null`.

## Um parâmetro opcional que pode faltar

```php
function cadastrar(string $nome, ?string $telefone = null): void
```

São duas coisas diferentes juntas: `?` permite o `null`, e `= null` permite **não informar**. Escreva os dois. Só `string $telefone = null`, sem o `?`, está marcado para sair desde o PHP 8.4.

## Ou um, ou outro: |

```php uniao.php
<?php
declare(strict_types=1);

function codigo(int|string $codigo): string
{
    return is_int($codigo) ? sprintf('PED-%04d', $codigo) : strtoupper($codigo);
}

echo codigo(42), "\n";
echo codigo('ped-0043'), "\n";
```

Rodando com `php uniao.php`:

```text saída
PED-0042
PED-0043
```

Dentro da função, você precisa **perguntar** qual dos dois veio. Esse é o preço. Com três ou quatro tipos, a função vira uma coleção de perguntas.

## O false das funções antigas

Muitas funções do PHP devolvem a resposta **ou** `false`:

```php antigo.php
<?php
declare(strict_types=1);

$posicao = strpos('rosa', 'r');

var_dump($posicao);
echo $posicao === false ? "não achei\n" : "achei na posição $posicao\n";
```

Rodando com `php antigo.php`:

```text saída
int(0)
achei na posição 0
```

Na documentação, aparece `int|false`. Aqui a resposta certa é **zero**, e por isso o `=== false` é obrigatório. Nas suas funções, prefira `null` para “não achei”, ou uma exceção para “deu errado”.

## Os dois juntos: &

```php intersecao.php
<?php
declare(strict_types=1);

function resumo(Countable&Traversable $itens): string
{
    $nomes = [];
    foreach ($itens as $item) {
        $nomes[] = $item;
    }

    return count($itens) . ': ' . implode(', ', $nomes);
}

echo resumo(new ArrayIterator(['rosa', 'lírio'])), "\n";
```

Rodando com `php intersecao.php`:

```text saída
2: rosa, lírio
```

O valor precisa saber ser **contado** (`Countable`) e ser **percorrido** (`Traversable`). Esses nomes são **interfaces**, que você verá em orientação a objetos. É raro no dia a dia.

| Escrevo | Leio |
| --- | --- |
| `?int` | Um inteiro, ou nada |
| `int\|string` | Inteiro ou texto |
| `Pedido\|false` | Um pedido, ou falso |
| `A&B` | Cumpre A **e** B |

- [ ] Se pode faltar, o `?` está na declaração
- [ ] Comparo com `=== false` o que devolve `false`

> [!nao] `null` em todo lugar
>
> Cada `?` obriga quem chama a perguntar. Se um cliente **sempre** tem nome, `string` sem interrogação livra o sistema inteiro dessa dúvida.

> [!atencao] `int|float|string|array|null`
>
> Isso é `mixed` com mais letras. Separe em funções menores, cada uma com um tipo.
