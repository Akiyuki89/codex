> [!definicao]
>
> **Ordenar** é pôr os itens em sequência: do menor ao maior, de A a Z ou por outra regra. O PHP tem uma família de funções para isso.

> [!analogia] Arrumar as pastas do arquivo
>
> A gaveta de clientes está bagunçada. Dá para arrumar **pelo nome** na aba da pasta. Ou **pelo valor** da última compra, que está dentro. Nos dois casos, a pasta continua inteira: a aba da Marta não vai parar na pasta do João. Há, porém, quem arranque todas as abas, arrume as folhas e escreva 1, 2, 3 por cima. É o que o `sort` faz.

```animacao
pastas-do-arquivo-php
```

## A família

```php familia.php
<?php

$precos = ['rosa' => 5, 'girassol' => 7, 'cravo' => 3];

$a = $precos;
sort($a);
echo 'sort:  ', json_encode($a), "\n";

$b = $precos;
asort($b);
echo 'asort: ', json_encode($b), "\n";

$c = $precos;
ksort($c);
echo 'ksort: ', json_encode($c), "\n";

$d = $precos;
arsort($d);
echo 'arsort:', json_encode($d), "\n";
```

Rodando com `php familia.php`:

```text saída
sort:  [3,5,7]
asort: {"cravo":3,"rosa":5,"girassol":7}
ksort: {"cravo":3,"girassol":7,"rosa":5}
arsort:{"girassol":7,"rosa":5,"cravo":3}
```

O `sort` **jogou fora os nomes**: sobraram só números. Em lista simples, tudo bem. Em um array com chaves, foi um desastre.

O nome conta o que faz: **a** de associativo, que mantém as chaves; **k** de *key*, chave; **r** de *reverse*, ao contrário.

| Ordena por | Crescente | Decrescente |
| --- | --- | --- |
| Valor, renumerando | `sort` | `rsort` |
| Valor, mantendo a chave | `asort` | `arsort` |
| Chave | `ksort` | `krsort` |
| Sua regra | `usort` | `usort`, trocando os lados |

## A sua regra

```php regra.php
<?php

$pedidos = [
    ['cliente' => 'Marta', 'total' => 80],
    ['cliente' => 'Bia', 'total' => 45],
    ['cliente' => 'João', 'total' => 80],
];

usort($pedidos, fn (array $a, array $b): int => [$b['total'], $a['cliente']] <=> [$a['total'], $b['cliente']]);

foreach ($pedidos as $pedido) {
    echo $pedido['total'], ' ', $pedido['cliente'], "\n";
}
```

Rodando com `php regra.php`:

```text saída
80 João
80 Marta
45 Bia
```

Maior total primeiro e, no empate, por nome. O sinal `<=>` é a [nave espacial](/conceitos/operador-nave-espacial).

## Ela muda o original

```php devolve.php
<?php

$precos = [7, 3, 5];
$ordenado = sort($precos);

var_dump($ordenado);
echo implode(' ', $precos), "\n";
```

Rodando com `php devolve.php`:

```text saída
bool(true)
3 5 7
```

`sort` **não devolve** a lista ordenada. Ela mexe na que recebeu, e devolve só `true`. É o contrário das funções de texto, e é a pegadinha mais comum daqui. Precisa da original? Copie antes.

## Números dentro de textos

```php natural.php
<?php

$fotos = ['foto10.jpg', 'foto2.jpg', 'foto1.jpg'];

sort($fotos);
echo implode(' ', $fotos), "\n";

sort($fotos, SORT_NATURAL);
echo implode(' ', $fotos), "\n";
```

Rodando com `php natural.php`:

```text saída
foto1.jpg foto10.jpg foto2.jpg
foto1.jpg foto2.jpg foto10.jpg
```

Letra por letra, “1” vem antes de “2”, e o 10 passou na frente. `SORT_NATURAL` ordena como gente. Para acentos, use o `Collator`, do artigo sobre [mbstring](/conceitos/mbstring).

- [ ] Array com nomes usa `asort`, `ksort` ou `uasort`
- [ ] Não guardo o retorno de `sort`

> [!nao] Quem empata fica como estava
>
> Desde o PHP 8.0, itens iguais mantêm a ordem em que chegaram. Isso se chama ordenação **estável**.

> [!atencao] Ordenar no PHP o que o banco poderia ordenar
>
> Trazer dez mil linhas para mostrar as dez mais caras é trabalho jogado fora. `ORDER BY preco DESC LIMIT 10` faz isso lá, e traz só dez.
