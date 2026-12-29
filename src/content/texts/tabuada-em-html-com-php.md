> [!definicao]
>
> Nesta **prática**, você faz uma página que mostra a tabuada de um número escolhido pelo visitante, e uma tabela com todas.

> [!analogia] O cartaz da parede da escola
>
> Toda sala tinha um cartaz com a tabuada. Alguém o fez **uma linha por vez**, com régua, conferindo cada conta antes de passar à caneta. Quem tenta fazer o cartaz inteiro de uma vez erra na terceira linha e recomeça. Vamos fazer como a professora: um traço, uma conferida.

```animacao
cartaz-da-tabuada-php
```

## Passo 1: uma tabuada no terminal

```php passo1.php
<?php

$numero = 7;

for ($i = 1; $i <= 10; $i++) {
    echo "$numero x $i = ", $numero * $i, "\n";
}
```

Rodando com `php passo1.php`:

```text saída
7 x 1 = 7
7 x 2 = 14
7 x 3 = 21
7 x 10 = 70
```

São dez linhas; aqui estão as três primeiras e a última. Se isto não funcionar, a página também não vai. Comece sempre pelo pedaço menor.

## Passo 2: na página, com o número do visitante

O que vem depois do `?` no endereço chega em `$_GET`. Em `tabuada.php?numero=7`, o valor está em `$_GET['numero']`, como **texto**.

```php tabuada.php
<?php
declare(strict_types=1);

$numero = filter_var($_GET['numero'] ?? '7', FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 1, 'max_range' => 100],
]);
?>
<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Tabuada</title>

<form>
  <label>Número: <input type="number" name="numero" min="1" max="100"></label>
  <button>Ver</button>
</form>

<?php if ($numero === false): ?>
<p>Escolha um número de 1 a 100.</p>
<?php else: ?>
<h1>Tabuada do <?= $numero ?></h1>
<ul>
<?php for ($i = 1; $i <= 10; $i++): ?>
  <li><?= $numero ?> × <?= $i ?> = <?= $numero * $i ?></li>
<?php endfor; ?>
</ul>
<?php endif; ?>
</html>
```

Rode `php -S localhost:8000` e abra `http://localhost:8000/tabuada.php?numero=9`. Trecho do que chega ao navegador:

```text saída
<h1>Tabuada do 9</h1>
<ul>
  <li>9 × 1 = 9</li>
  <li>9 × 2 = 18</li>

<p>Escolha um número de 1 a 100.</p>
```

Alguém digitou `banana`, e a página respondeu com educação. O `filter_var` recusa texto, número quebrado e o que está fora de 1 a 100. O `max="100"` do formulário é só uma gentileza: quem mexe no endereço passa por cima dele.

## Passo 3: a tabela inteira

```php tabela.php
<?php $ate = 5; ?>
<table>
<?php for ($linha = 1; $linha <= $ate; $linha++): ?>
  <tr<?= $linha % 2 === 0 ? ' class="par"' : '' ?>>
<?php for ($coluna = 1; $coluna <= $ate; $coluna++): ?>
<?php $tag = $linha === 1 || $coluna === 1 ? 'th' : 'td'; ?>
    <<?= $tag ?>><?= $linha * $coluna ?></<?= $tag ?>>
<?php endfor; ?>
  </tr>
<?php endfor; ?>
</table>
```

Rodando com `php tabela.php`:

```text saída
<table>
  <tr>
    <th>1</th>
    <th>2</th>
    <th>3</th>
    <th>4</th>
    <th>5</th>
  </tr>
  <tr class="par">
    <th>2</th>
    <td>4</td>
    <td>6</td>
    <td>8</td>
    <td>10</td>
  </tr>
```

O laço de fora faz a **linha**. O de dentro faz as **células**. O ternário pinta uma linha sim e outra não, e escolhe a etiqueta do cabeçalho.

## Agora é com você

1. Faça a tabela ir até 10 e destaque a linha do número escolhido
2. Mostre a tabuada de trás para a frente
3. Se o número for par, escreva “par” ao lado do título
4. Aceite `ate`, com limite de 20, e use 10 quando não vier nada

O item 4 tem uma dica nesta página: o `??`.

- [ ] Testei com texto, zero, número negativo e vazio
- [ ] Sei apontar a linha que faz cada laço acabar

> [!nao] Por que limitar em 100?
>
> Sem limite, `?ate=100000` pediria dez bilhões de células, e a página travaria. Todo número que vem de fora e controla um laço precisa de um **teto**.

> [!atencao] Fazer tudo antes de testar
>
> Quarenta linhas, e então a primeira olhada. Deu erro, e pode ser em qualquer uma. Três linhas, um teste, mais três.
