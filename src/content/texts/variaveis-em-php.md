> [!definicao]
>
> Uma **variável** é um nome que guarda um valor, para usar depois. Em PHP, ela sempre começa com cifrão: `$preco`.

> [!analogia] Baldes com etiqueta
>
> Na câmara fria há baldes, e cada um tem uma **etiqueta**: rosas, lírios, folhagem. Você pede “traga o de rosas”, e não “traga o terceiro da esquerda”. Amanhã, dentro do balde haverá outras rosas. A etiqueta é a mesma. A variável é o balde etiquetado: o nome fica, o conteúdo muda.

```animacao
baldes-com-etiqueta-php
```

## Criar e usar

```php baldes.php
<?php

$flor = 'rosa';
$quantidade = 12;
$preco = 5;

echo $flor, "\n";
echo $quantidade * $preco, "\n";
```

Rodando com `php baldes.php`:

```text saída
rosa
60
```

Leia `$quantidade = 12` assim: “**guarde** 12 em quantidade”. O sinal `=` aponta para a esquerda. O valor sai da direita e entra no nome.

Não é preciso avisar que tipo de coisa vai ali dentro. Texto fica entre aspas, e número fica sem.

## Trocar o valor

```php troca.php
<?php

$estoque = 50;
echo "Abrimos com $estoque\n";

$estoque = $estoque - 12;
echo "Depois do buquê: $estoque\n";

$estoque -= 8;
echo "Depois de outro: $estoque\n";
```

Rodando com `php troca.php`:

```text saída
Abrimos com 50
Depois do buquê: 38
Depois de outro: 30
```

`$estoque = $estoque - 12` assusta quem lembra da matemática. Faça por partes: primeiro o lado **direito** (50 − 12), e depois guarde o resultado no mesmo balde. `-=` é só um jeito curto de escrever o mesmo.

## Nomes

| Vale | Não vale | Por quê |
| --- | --- | --- |
| `$precoTotal` | `$preco total` | Não pode ter espaço |
| `$rosa2` | `$2rosa` | Não começa com número |
| `$_interno` | `$preço-final` | O traço vira uma conta de menos |

Acentos funcionam, mas o time agradece se você não usar. Maiúsculas importam: `$preco` e `$Preco` são **dois baldes**.

O mais importante não é regra da linguagem. `$d` não diz nada. `$diasAteMurchar` conta a história sozinho.

## Usar antes de criar

```php vazio.php
<?php

$total = 60;
echo "Total: $totl\n";
echo "Acabou\n";
```

Rodando com `php vazio.php`:

```text saída
Warning: Undefined variable $totl in vazio.php on line 4
Total: 
Acabou
```

O nome saiu errado, e o PHP **avisou e continuou**. O cliente viu um total vazio. É por isso que aviso se trata como erro.

## Copiar

```php copia.php
<?php

$segunda = 10;
$terca = $segunda;
$terca = 99;

echo "$segunda e $terca\n";
```

Rodando com `php copia.php`:

```text saída
10 e 99
```

`$terca = $segunda` copiou o **valor**. Mexer em uma não mexe na outra. Com objetos é diferente, e você verá isso no módulo deles.

- [ ] Consigo dizer em voz alta o que cada `=` faz
- [ ] Meus nomes contam o que guardam

> [!nao] Jogar fora
>
> `unset($flor)` apaga a variável. Quase nunca é preciso: ao fim da página, o PHP limpa tudo sozinho.

> [!atencao] Reaproveitar o balde
>
> `$x` guarda o preço, depois o nome do cliente, depois a data. Funciona, e ninguém entende. Nome novo é de graça.
