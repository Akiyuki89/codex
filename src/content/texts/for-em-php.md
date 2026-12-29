> [!definicao]
>
> O `for` repete um bloco controlando um **contador**. Em uma linha só, diz onde começa, até quando continua e como avança.

> [!analogia] Plantar o canteiro
>
> O canteiro tem dez covas. Você se ajoelha na **primeira**, planta, dá **um passo** para a próxima e para quando acabarem as **dez**. Três informações: onde começo, até onde vou, de quanto em quanto ando. Quem conhece as três nem precisa pensar no meio do caminho.

```animacao
plantar-o-canteiro-php
```

## As três partes

```php covas.php
<?php

for ($cova = 1; $cova <= 5; $cova++) {
    echo "plantei na cova $cova\n";
}
```

Rodando com `php covas.php`:

```text saída
plantei na cova 1
plantei na cova 2
plantei na cova 3
plantei na cova 4
plantei na cova 5
```

| Parte | Aqui | Quando roda |
| --- | --- | --- |
| Início | `$cova = 1` | Uma vez, antes de tudo |
| Condição | `$cova <= 5` | Antes de cada volta |
| Passo | `$cova++` | Depois de cada volta |

As partes são separadas por **ponto e vírgula**, e não por vírgula.

## Outros passos

```php passos.php
<?php

for ($i = 10; $i > 0; $i -= 3) {
    echo $i, ' ';
}
echo "\n";

for ($i = 0; $i <= 100; $i += 25) {
    echo "$i% ";
}
echo "\n";
```

Rodando com `php passos.php`:

```text saída
10 7 4 1 
0% 25% 50% 75% 100% 
```

De trás para a frente, de três em três, de 25 em 25. O passo é seu.

## Um a mais, um a menos

É o erro mais antigo da programação:

```php cerca.php
<?php

$flores = ['rosa', 'lírio', 'cravo'];

for ($i = 0; $i <= count($flores); $i++) {
    echo $i, ' ', $flores[$i], "\n";
}
```

Rodando com `php cerca.php`:

```text saída
0 rosa
1 lírio
2 cravo
3 
Warning: Undefined array key 3 in cerca.php on line 6
```

São três flores, nas posições 0, 1 e 2. O `<=` pediu a posição **3**, que não existe. Deveria ser `<`. Mas a solução melhor é nem contar: o [foreach](/conceitos/foreach-em-php) percorre a lista sem erro possível.

## Um dentro do outro

```php estufa.php
<?php

for ($fileira = 1; $fileira <= 3; $fileira++) {
    for ($vaso = 1; $vaso <= 4; $vaso++) {
        echo "$fileira$vaso ";
    }
    echo "\n";
}
```

Rodando com `php estufa.php`:

```text saída
11 12 13 14 
21 22 23 24 
31 32 33 34 
```

Para **cada** fileira, o de dentro faz as quatro voltas. São 3 × 4 = 12 ao todo. Com números grandes isso cresce depressa: mil por mil dá um milhão.

## Qual laço usar

| Situação | Laço |
| --- | --- |
| Percorrer uma lista | `foreach` |
| Repetir um número certo de vezes | `for` |
| Repetir até algo acontecer | `while` |

Em PHP, o `foreach` é de longe o mais usado.

- [ ] Conferi a primeira e a última volta no papel
- [ ] Não uso `for` para percorrer uma lista

> [!nao] Por que `$i`?
>
> Vem de “índice”. Todo mundo reconhece, e em laço curto pode ficar. Se o número tem significado, dê nome: `$cova`, `$mes`.

> [!atencao] Mudar o contador lá dentro
>
> O `$i++` no cabeçalho e mais um `$i++` no meio do bloco. Ele pula itens, e quem lê não entende por quê. O contador só muda no cabeçalho.
