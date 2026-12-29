> [!definicao]
>
> Uma **função** é um trecho de código com nome. Você entrega alguma coisa, ela trabalha e devolve uma resposta.

> [!analogia] A máquina de fazer laços
>
> O Seu Nino comprou uma maquininha: põe-se um pedaço de fita, gira a manivela e sai um **laço pronto**. Ninguém precisa saber o que há lá dentro. Quem usa sabe só duas coisas: o que **entra** e o que **sai**. Antes, cada funcionário fazia o laço de um jeito. Agora, se for para mudar, muda-se a máquina.

```animacao
maquina-de-lacos-php
```

## Declarar, depois chamar

```php frete.php
<?php
declare(strict_types=1);

function calcularFrete(int $km): int
{
    if ($km <= 3) {
        return 0;
    }

    return 5 + $km;
}

echo calcularFrete(2), "\n";
echo calcularFrete(10), "\n";

$total = 80 + calcularFrete(10);
echo $total, "\n";
```

Rodando com `php frete.php`:

```text saída
0
15
95
```

| Parte | Quer dizer |
| --- | --- |
| `function` | Vou ensinar algo novo |
| `calcularFrete` | O nome |
| `int $km` | O que entra: um número inteiro, o **parâmetro** |
| `: int` | O que sai |
| `return` | A resposta. E **encerra** ali |

As linhas entre as chaves não rodam na declaração. Rodam em cada **chamada**: `calcularFrete(10)`.

## return não é echo

```php diferenca.php
<?php

function mostra(int $x): void
{
    echo $x * 2, "\n";
}

function devolve(int $x): int
{
    return $x * 2;
}

mostra(5);
echo devolve(5) + devolve(1), "\n";
```

Rodando com `php diferenca.php`:

```text saída
10
12
```

A primeira só **escreve** na tela. Ninguém consegue usar aquele 10 em outra conta. A segunda **entrega** o valor, e quem chamou decide o que fazer. Prefira devolver. `void` quer dizer “não devolve nada”.

## Ela trabalha de porta fechada

```php escopo.php
<?php

$desconto = 10;

function cobrar(int $valor): int
{
    return $valor - $desconto;
}

echo cobrar(100), "\n";
```

Rodando com `php escopo.php`:

```text saída
Warning: Undefined variable $desconto in escopo.php on line 7
100
```

A função **não enxerga** `$desconto`. Dentro dela só existe o que entrou pelos parênteses e o que ela mesma criou. Isso se chama **escopo**. Parece uma chatice, e é uma proteção: você lê a função sem precisar saber o que há no resto do arquivo.

O conserto é entregar pela porta: `function cobrar(int $valor, int $desconto)`.

## Nomes

Função **faz** alguma coisa, então comece com verbo: `calcularFrete`, `enviarRecado`, `buscarCliente`. Se responde sim ou não, use uma pergunta: `temEstoque`, `estaAberto`. Se o nome precisa de “e” (`validarESalvar`), são duas funções.

- [ ] Cada função faz uma coisa só
- [ ] Ela recebe pela porta tudo de que precisa

> [!nao] Onde declarar
>
> Em qualquer lugar do arquivo: o PHP lê todas antes de rodar. Você pode chamar na linha 5 uma função escrita na 50. Dentro de um `if`, não vale: aí ela só existe depois que ele passar.

> [!atencao] `global $desconto`
>
> Faz a função enxergar a variável de fora, e o problema some hoje. Amanhã, dez funções mexem na mesma variável, e ninguém sabe quem mudou. Passe como parâmetro.
