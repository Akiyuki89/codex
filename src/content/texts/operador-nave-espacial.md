> [!definicao]
>
> O operador **nave espacial**, `<=>`, compara dois valores e responde **-1** se o da esquerda é menor, **0** se são iguais e **1** se é maior.

> [!analogia] A balança de dois pratos
>
> Uma balança de dois pratos não diz quanto pesa. Diz só **para que lado cai**: esquerda, direita ou parada no meio. Parece pouco. Mas com ela, comparando dois a dois, o Seu Nino põe cinquenta vasos em ordem de peso sem saber o peso de nenhum. A nave espacial é essa balança.

```animacao
balanca-de-dois-pratos-php
```

## Três respostas

```php balanca.php
<?php

echo 5 <=> 8, "\n";
echo 8 <=> 8, "\n";
echo 12 <=> 8, "\n";
```

Rodando com `php balanca.php`:

```text saída
-1
0
1
```

O nome vem do desenho: `<=>` lembra uma navezinha de filme.

## Para que serve: ordenar

O `usort` põe uma lista em ordem, mas não sabe **qual** ordem você quer. Ele pega dois itens e pergunta: “quem vem antes?”. A resposta é exatamente -1, 0 ou 1.

```php ordena.php
<?php

$flores = [
    ['nome' => 'Lírio', 'preco' => 8],
    ['nome' => 'Rosa', 'preco' => 5],
    ['nome' => 'Girassol', 'preco' => 7],
];

usort($flores, fn (array $a, array $b): int => $a['preco'] <=> $b['preco']);

foreach ($flores as $flor) {
    echo $flor['preco'], ' ', $flor['nome'], "\n";
}
```

Rodando com `php ordena.php`:

```text saída
5 Rosa
7 Girassol
8 Lírio
```

`fn` é uma função curta, que você verá no módulo de funções. Leia assim: “dados dois, `$a` e `$b`, compare os preços”.

Quer do mais caro ao mais barato? **Troque os lados**: `$b['preco'] <=> $a['preco']`.

## Desempatar

Dois com o mesmo preço? Compare listas: primeiro item, e só se empatar, o segundo.

```php desempate.php
<?php

$flores = [['Rosa', 7], ['Cravo', 5], ['Girassol', 7], ['Antúrio', 7]];

usort($flores, fn (array $a, array $b): int => [$b[1], $a[0]] <=> [$a[1], $b[0]]);

foreach ($flores as [$nome, $preco]) {
    echo "$preco $nome\n";
}
```

Rodando com `php desempate.php`:

```text saída
7 Antúrio
7 Girassol
7 Rosa
5 Cravo
```

Do maior preço ao menor (`$b` antes) e, no empate, por nome em ordem alfabética (`$a` antes). Duas regras em uma linha.

## Ele converte como o ==

A nave espacial é parente do `==`, e não do `===`: `'10' <=> 9` compara como números. Dentro de uma lista, mantenha tudo do mesmo tipo, e não haverá surpresa.

- [ ] Sei inverter a ordem trocando os lados
- [ ] Uso listas para desempatar

> [!nao] Textos com acento
>
> `'Árvore' <=> 'Zebra'` diz que Árvore vem **depois**, porque compara os códigos das letras. Para a ordem do dicionário, use a classe `Collator`, da extensão `intl`.

> [!atencao] `return $a > $b`
>
> Código antigo faz isso no `usort`. Só responde sim ou não, e falta o “menor”. O PHP avisa que é antigo, e a ordem pode sair errada. Troque pela nave.
