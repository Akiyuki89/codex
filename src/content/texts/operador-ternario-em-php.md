> [!definicao]
>
> O **operador ternário** escolhe entre dois valores conforme uma pergunta: `$total >= 100 ? 'grátis' : 'R$ 15'`. Chama-se assim por ter **três** partes.

> [!analogia] A bifurcação do regador
>
> O cano da estufa se divide em dois, com uma alavanca no meio. Para um lado, água nas rosas. Para o outro, nas samambaias. A água sai **sempre** por um dos dois, e nunca pelos dois. É simples e rápido. Agora imagine pôr outra alavanca dentro de cada saída, e mais uma dentro delas. Ninguém mais sabe onde vai molhar.

```animacao
alavanca-do-regador-php
```

## Compare

```php compara.php
<?php

$total = 80;

if ($total >= 100) {
    $frete = 'grátis';
} else {
    $frete = 'R$ 15';
}

$outro = $total >= 100 ? 'grátis' : 'R$ 15';

echo "$frete, $outro\n";
```

Rodando com `php compara.php`:

```text saída
R$ 15, R$ 15
```

As duas formas fazem o mesmo. A segunda se lê: “o total chega a 100? Então grátis; senão, R$ 15”.

A diferença é que o ternário **devolve um valor**. Você pode guardá-lo, escrevê-lo ou passá-lo para uma função.

## Onde ele brilha

```php brilha.php
<?php

foreach ([0, 1, 3] as $itens) {
    echo $itens, $itens === 1 ? ' flor' : ' flores', "\n";
}
```

Rodando com `php brilha.php`:

```text saída
0 flores
1 flor
3 flores
```

Plural, uma classe de CSS, “sim” ou “não” na tela. São escolhas **pequenas**, entre dois valores.

Dentro de uma página:

```php
<li class="<?= $pago ? 'verde' : 'vermelho' ?>">Pedido</li>
```

## Um dentro do outro

```php aninhado.php
<?php

$km = 7;
$frete = $km <= 3 ? 0 : $km <= 10 ? 15 : 40;
```

O resultado:

```text saída
Fatal error: Unparenthesized `a ? b : c ? d : e` is not supported. Use either `(a ? b : c) ? d : e` or `a ? b : (c ? d : e)` in aninhado.php on line 4
Stack trace:
#0 {main}
```

O PHP **se recusa**. Ele não quer adivinhar a ordem, e exige parênteses. Dá para pôr, mas a mensagem é um conselho: se há três respostas, use o [match](/conceitos/match-em-php).

## A forma curta: ?:

```php elvis.php
<?php

echo '' ?: 'sem recado', "\n";
echo 'Com carinho' ?: 'sem recado', "\n";
echo 0 ?: 'nenhum', "\n";
```

Rodando com `php elvis.php`:

```text saída
sem recado
Com carinho
nenhum
```

Sem o meio, ele devolve o próprio valor se contar como verdadeiro. Cuidado com o **zero**: ele conta como falso e foi trocado. Quando a dúvida é só “veio ou não veio?”, use o [??](/conceitos/coalescencia-nula-em-php).

## Regra de bolso

Cabe em uma linha e escolhe entre dois valores? Ternário. Precisa **fazer** alguma coisa, como gravar ou enviar? `if`. Tem mais de duas saídas? `match`.

- [ ] Leio o meu ternário em voz alta de uma vez só
- [ ] Nenhum tem outro dentro

> [!nao] O apelido
>
> Vire a cabeça: `?:` lembra um topete e dois olhos. Por isso muita gente o chama de operador **Elvis**.

> [!atencao] `$ativo ? true : false`
>
> A pergunta já responde sim ou não. Escreva só `$ativo`.
