> [!definicao]
>
> **Recursão** é quando uma função chama **a si mesma** para resolver uma parte menor do mesmo problema, até chegar a uma parte tão simples que já tem resposta.

> [!analogia] A muda dentro da muda
>
> Uma touceira de lírios se divide em duas. Cada metade é **uma touceira**, e se divide do mesmo jeito. Continua-se até sobrar um bulbo só: esse não se divide, planta-se. A instrução inteira cabe em uma frase: “se é um bulbo, plante; se não, divida e **faça isto com cada parte**”.

```animacao
muda-dentro-da-muda-php
```

## Coisas dentro de coisas

As seções da loja têm subseções, que têm subseções:

```php secoes.php
<?php
declare(strict_types=1);

$secoes = [
    'Flores' => [
        'De corte' => ['Rosas' => [], 'Lírios' => []],
        'De vaso' => [],
    ],
    'Ferramentas' => [],
];

function mostrar(array $secoes, int $nivel = 0): void
{
    foreach ($secoes as $nome => $dentro) {
        echo str_repeat('  ', $nivel), $nome, "\n";
        mostrar($dentro, $nivel + 1);
    }
}

mostrar($secoes);
```

Rodando com `php secoes.php`:

```text saída
Flores
  De corte
    Rosas
    Lírios
  De vaso
Ferramentas
```

Quantos níveis há? A função **não sabe, nem precisa**. Com laços, você precisaria de um `foreach` por nível, e ninguém avisou quantos seriam.

## Onde ela para

Toda recursão tem duas partes:

1. **O caso que para**: uma seção vazia. O `foreach` não dá nenhuma volta, e ninguém é chamado
2. **O passo menor**: cada chamada recebe só o que está **dentro**, e nunca o mesmo tanto

Falta uma delas, e ela não acaba.

## Somar uma árvore

```php soma.php
<?php
declare(strict_types=1);

function totalDeFlores(array $estoque): int
{
    $total = 0;
    foreach ($estoque as $item) {
        $total += is_array($item) ? totalDeFlores($item) : $item;
    }

    return $total;
}

echo totalDeFlores(['rosas' => [12, 8], 'lírios' => ['brancos' => [3, 4], 'amarelos' => 5]]), "\n";
```

Rodando com `php soma.php`:

```text saída
32
```

Leia o miolo: “se é um grupo, some o que há **dentro dele**; se é um número, some o número”.

## Sem parar

```php infinita.php
<?php

function dividir(int $x): int
{
    return dividir($x);
}

dividir(10);
```

Rodando com `php infinita.php`:

```text saída
Fatal error: Allowed memory size of 67108864 bytes exhausted  in infinita.php on line 5
```

Cada chamada fica **esperando** a de dentro, e ocupa memória enquanto espera. Milhões de chamadas à espera derrubam o programa.

## Laço ou recursão?

| Situação | Prefira |
| --- | --- |
| Uma lista simples | Laço |
| Contar, repetir, somar números | Laço |
| Categorias, pastas, comentários com respostas | Recursão |
| JSON sem formato conhecido | Recursão |

Quase tudo que dá para fazer com um dá para fazer com o outro. Escolha o que se lê melhor.

- [ ] Aponto com o dedo o caso que para
- [ ] Cada chamada recebe um pedaço menor

> [!nao] No banco de dados
>
> Buscar as subcategorias com uma consulta em **cada** chamada faz centenas de viagens. Traga todas de uma vez e monte a árvore no PHP, ou use uma consulta `WITH RECURSIVE`.

> [!atencao] Círculo nos dados
>
> A seção A está dentro de B, e B está dentro de A. A recursão gira para sempre. Se os dados vêm de fora, limite a profundidade: `if ($nivel > 20) { return; }`.
