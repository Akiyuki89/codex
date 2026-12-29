> [!definicao]
>
> O `foreach` passa por **cada item** de uma lista, um por vez, do primeiro ao último. Quer dizer “para cada”.

> [!analogia] Regar vaso por vaso
>
> “Regue **cada** vaso da estufa.” Ninguém pergunta quantos são, nem anota “estou no sétimo”. Vai ao primeiro, rega, vai ao próximo, e quando não há mais vaso, acabou. Se a estufa estiver vazia, não faz nada, e também não é problema. O `foreach` entende essa frase do jeito que ela foi dita.

```animacao
vaso-por-vaso-php
```

## Para cada

```php vasos.php
<?php

$vasos = ['rosa', 'lírio', 'cravo'];

foreach ($vasos as $flor) {
    echo "reguei: $flor\n";
}
```

Rodando com `php vasos.php`:

```text saída
reguei: rosa
reguei: lírio
reguei: cravo
```

Leia: “para cada item de `$vasos`, chame-o de `$flor` e faça isto”. O nome é você quem escolhe. O costume é **plural** na lista e **singular** no item.

## Com a chave

Em uma lista com nomes, você pega os dois lados:

```php precos.php
<?php

$precos = ['rosa' => 5, 'lírio' => 8, 'girassol' => 7];

foreach ($precos as $flor => $preco) {
    echo "$flor custa R$ $preco\n";
}
```

Rodando com `php precos.php`:

```text saída
rosa custa R$ 5
lírio custa R$ 8
girassol custa R$ 7
```

A seta `=>` é a mesma da lista: chave à esquerda, valor à direita. Em uma lista comum, a chave é a posição: 0, 1, 2.

## Linhas de uma tabela

O que vem do banco costuma ser uma lista de linhas:

```php pedidos.php
<?php

$pedidos = [
    ['cliente' => 'Marta', 'flor' => 'lírio', 'total' => 80],
    ['cliente' => 'João', 'flor' => 'rosa', 'total' => 60],
];

$soma = 0;
foreach ($pedidos as ['cliente' => $cliente, 'total' => $total]) {
    echo "$cliente: $total\n";
    $soma += $total;
}

echo "Total do dia: $soma\n";
```

Rodando com `php pedidos.php`:

```text saída
Marta: 80
João: 60
Total do dia: 140
```

O `['cliente' => $cliente, ...]` já **abre** cada linha e tira só o que interessa.

Note o `$soma = 0` **antes** do laço. Se ficasse dentro, voltaria a zero a cada pedido.

## Mudar a lista

```php muda.php
<?php

$precos = [5, 8, 7];

foreach ($precos as $preco) {
    $preco *= 2;
}
echo implode(' ', $precos), "\n";

foreach ($precos as $i => $preco) {
    $precos[$i] = $preco * 2;
}
echo implode(' ', $precos), "\n";
```

Rodando com `php muda.php`:

```text saída
5 8 7
10 16 14
```

No primeiro, `$preco` era uma **cópia**, e a lista nem soube. No segundo, a mudança foi feita na própria lista, pela posição.

## O perigo do &

Existe uma terceira forma, com `&`, que faz `$preco` ser o **próprio** item. Ela tem uma armadilha famosa:

```php armadilha.php
<?php

$precos = [5, 8, 7];

foreach ($precos as &$preco) {
    $preco *= 2;
}

foreach ($precos as $preco) {
}

echo implode(' ', $precos), "\n";
```

Rodando com `php armadilha.php`:

```text saída
10 16 16
```

O último virou 16, e deveria ser 14. Depois do primeiro laço, `$preco` **continuou ligado** ao último item, e o segundo laço escreveu por cima. Quem usa `&` precisa de `unset($preco);` logo depois. Ou não usa.

- [ ] Lista no plural, item no singular
- [ ] Somas começam antes do laço

> [!nao] “A lista veio nula”
>
> `foreach` em `null` dá o aviso `foreach() argument must be of type array|object`. Se pode faltar, percorra `$lista ?? []`.

> [!atencao] Apagar itens enquanto percorre
>
> Funciona, porque ele trabalha com uma cópia, mas confunde quem lê. Prefira montar uma lista nova só com o que fica, com `array_filter`.
