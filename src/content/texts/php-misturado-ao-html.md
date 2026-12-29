> [!definicao]
>
> Um arquivo `.php` pode ter **HTML e PHP juntos**. O que está fora das marcas vai direto para a página. O que está dentro é executado.

> [!analogia] O cartão impresso com lacunas
>
> O cartão da floricultura já vem impresso: “Para ______, com carinho, ______”. A gráfica imprimiu mil iguais. À mão, só se preenchem as **lacunas**. O HTML é a parte impressa. O PHP são as lacunas. Se você precisa escrever à mão mais do que está impresso, o cartão foi mal desenhado.

```animacao
cartao-com-lacunas-php
```

## As lacunas

```php cartao.php
<?php
$para = 'Marta';
$de = 'João';
?>
<div class="cartao">
  <p>Para <strong><?= $para ?></strong>, com carinho, <?= $de ?>.</p>
</div>
```

Rodando com `php cartao.php`:

```text saída
<div class="cartao">
  <p>Para <strong>Marta</strong>, com carinho, João.</p>
</div>
```

- `<?php ... ?>` no topo: ordens. Não aparece nada
- `<?= $para ?>`: a forma curta de `<?php echo $para; ?>`. Leia “escreva isto aqui”

Desta vez o `?>` é necessário, porque o HTML vem depois.

## Repetir uma linha para cada flor

```php vitrine.php
<?php
$flores = ['Rosa' => 5, 'Girassol' => 7, 'Lírio' => 8];
$aberto = true;
?>
<h1>Vitrine</h1>
<ul>
<?php foreach ($flores as $nome => $preco): ?>
  <li><?= $nome ?>: R$ <?= $preco ?></li>
<?php endforeach; ?>
</ul>
<?php if ($aberto): ?>
<p>Estamos abertos!</p>
<?php else: ?>
<p>Voltamos amanhã.</p>
<?php endif; ?>
```

Rodando com `php vitrine.php`:

```text saída
<h1>Vitrine</h1>
<ul>
  <li>Rosa: R$ 5</li>
  <li>Girassol: R$ 7</li>
  <li>Lírio: R$ 8</li>
</ul>
<p>Estamos abertos!</p>
```

O `foreach` repete o que está entre ele e o `endforeach`. O `if` mostra um pedaço **ou** o outro. Você verá os dois com calma no módulo Decidir e repetir.

Em página, use a forma com **dois-pontos e `end...`**. Compare o fim dos blocos:

| Com chaves | Com `end` |
| --- | --- |
| `<?php } ?>` | `<?php endforeach; ?>` |
| Fecha o quê? | Fecha o `foreach` |

## Uma regra que protege a loja

Se o texto veio de **uma pessoa**, ele pode conter HTML, por engano ou por maldade. Passe-o por `htmlspecialchars`:

```php seguro.php
<?php
$recado = 'Adorei! <b>Nota 10</b>';
?>
<p><?= $recado ?></p>
<p><?= htmlspecialchars($recado) ?></p>
```

Rodando com `php seguro.php`:

```text saída
<p>Adorei! <b>Nota 10</b></p>
<p>Adorei! &lt;b&gt;Nota 10&lt;/b&gt;</p>
```

Na primeira linha, o negrito do visitante virou **parte da sua página**. Na segunda, os sinais foram trocados por códigos, e aparecem como texto. Hoje foi um negrito. Poderia ser um programa. O módulo de segurança tem um artigo só sobre isso.

## Calcule antes, mostre depois

```php
<?php
// em cima: buscar, somar, decidir
$total = array_sum($precos);
?>
<!-- embaixo: só mostrar -->
<p>Total: <?= $total ?></p>
```

Quando a conta e a página se misturam linha a linha, ninguém mais acha nada. Essa divisão simples já resolve muita coisa. Mais tarde, cada parte vai para o seu arquivo.

- [ ] As contas estão no topo do arquivo
- [ ] Todo texto que veio de fora passa por `htmlspecialchars`

> [!nao] E o Blade, o Twig?
>
> São jeitos mais bonitos de escrever a mesma coisa, com as lacunas já protegidas. O Laravel usa o primeiro, e o Symfony, o segundo. Por baixo, tudo vira o PHP desta página.

> [!atencao] `<? echo ... ?>`
>
> Sem o `php`, é a “tag curta” antiga. Muitos servidores a desligam, e o seu código aparece na tela para todo mundo. Use `<?php` ou `<?=`.
