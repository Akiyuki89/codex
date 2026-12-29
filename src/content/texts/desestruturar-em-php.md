> [!definicao]
>
> **Desestruturar** é abrir um array e pôr cada parte em uma variável, de uma vez só. É o contrário de montar.

> [!analogia] Desfazer o buquê
>
> Chega um buquê, e o Téo precisa pôr cada flor no seu vaso. Ele não anda até o balcão três vezes, uma por flor. Desamarra e, com as duas mãos, distribui: rosa aqui, lírio ali, folhagem lá. Um movimento, três vasos cheios. O **desenho** do lado esquerdo diz onde cada coisa vai parar.

```animacao
desfazer-o-buque-php
```

## Por posição

```php posicao.php
<?php

$linha = ['rosa', 12, 5.5];

[$flor, $quantidade, $preco] = $linha;
echo "$quantidade de $flor a $preco\n";

[, $so] = $linha;
echo "só a quantidade: $so\n";
```

Rodando com `php posicao.php`:

```text saída
12 de rosa a 5.5
só a quantidade: 12
```

O lado esquerdo tem a **forma** do lado direito. Uma vírgula sem nada antes pula aquele item.

Antigamente se escrevia `list($flor, $quantidade) = $linha`. Faz o mesmo.

## Pela chave

```php chave.php
<?php

$cliente = ['id' => 25, 'nome' => 'João', 'cidade' => 'Campinas'];

['nome' => $nome, 'cidade' => $cidade] = $cliente;

echo "$nome mora em $cidade\n";
```

Rodando com `php chave.php`:

```text saída
João mora em Campinas
```

A ordem não importa, e você pega só o que quer. O `id` ficou lá.

## No foreach

```php laco.php
<?php

$vendas = [
    ['flor' => 'rosa', 'local' => ['Centro', 12]],
    ['flor' => 'lírio', 'local' => ['Praia', 3]],
];

foreach ($vendas as ['flor' => $flor, 'local' => [$bairro, $quantidade]]) {
    echo "$bairro: $quantidade $flor\n";
}
```

Rodando com `php laco.php`:

```text saída
Centro: 12 rosa
Praia: 3 lírio
```

Dá até para abrir um array dentro do outro. Um nível a mais é o limite do bom senso.

## Trocar dois valores

```php troca.php
<?php

$manha = 'Dora';
$tarde = 'Téo';

[$manha, $tarde] = [$tarde, $manha];

echo "manhã: $manha, tarde: $tarde\n";
```

Rodando com `php troca.php`:

```text saída
manhã: Téo, tarde: Dora
```

Sem isso, você precisaria de uma terceira variável para segurar um dos valores.

## Uma função com duas respostas

```php duas.php
<?php
declare(strict_types=1);

/** @return array{int, int} vasos cheios e rosas que sobram */
function dividir(int $rosas, int $porVaso): array
{
    return [intdiv($rosas, $porVaso), $rosas % $porVaso];
}

[$vasos, $sobra] = dividir(50, 12);
echo "$vasos vasos, sobram $sobra\n";
```

Rodando com `php duas.php`:

```text saída
4 vasos, sobram 2
```

Para duas coisas simples, é ótimo. A partir de três, quem chama já não lembra a ordem, e uma classe pequena ajuda mais.

## Se faltar uma parte

```php falta.php
<?php

[$a, $b] = ['rosa'];
var_dump($b);
```

Rodando com `php falta.php`:

```text saída
Warning: Undefined array key 1 in falta.php on line 3
NULL
```

Aviso, e `null`. Não há como pôr um padrão ali dentro. Complete antes: `[$a, $b] = $lista + [null, 'cravo'];`.

- [ ] Uso a chave quando o array tem nomes
- [ ] Não abro mais de dois níveis

> [!nao] Ler uma linha de CSV
>
> `[$nome, $email] = str_getcsv($linha, escape: '')` é onde isto aparece no dia a dia.

> [!atencao] Muitas variáveis de uma vez
>
> `[$a, $b, $c, $d, $e, $f] = ...`: a origem muda de ordem, e tudo se embaralha sem aviso. Por nome, isso não acontece.
