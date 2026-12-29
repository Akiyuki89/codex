> [!definicao]
>
> O `while` repete um bloco **enquanto** a condição for verdadeira. Quando ela fica falsa, ele para e segue adiante.

> [!analogia] Encher o balde
>
> A mangueira está aberta. **Enquanto** o balde não estiver cheio, continue. Ninguém diz “abra por 47 segundos”: depende da pressão. Olha-se para a água. Mas, se o balde estiver **furado**, ele nunca enche, e você fica ali para sempre. Todo `while` precisa de um balde que encha.

```animacao
encher-o-balde-php
```

## Enquanto

```php balde.php
<?php

$litros = 0;
$voltas = 0;

while ($litros < 10) {
    $litros += 3;
    $voltas++;
    echo "volta $voltas: $litros litros\n";
}

echo "Cheio\n";
```

Rodando com `php balde.php`:

```text saída
volta 1: 3 litros
volta 2: 6 litros
volta 3: 9 litros
volta 4: 12 litros
Cheio
```

A cada volta: pergunta, faz, volta e pergunta de novo. Com 9 litros, ainda é menor que 10, e ele fez mais uma. Com 12, parou.

## Quando não se sabe quantas

```php dobra.php
<?php

$rosas = 5;
$semanas = 0;

while ($rosas < 100) {
    $rosas *= 2;
    $semanas++;
}

echo "Em $semanas semanas teremos $rosas rosas\n";
```

Rodando com `php dobra.php`:

```text saída
Em 5 semanas teremos 160 rosas
```

Você não sabia que eram cinco. O laço descobriu. É para isso que ele serve: ler um arquivo até o fim, tentar até conseguir, esperar uma fila esvaziar.

## Pelo menos uma vez

```php sorteio.php
<?php

mt_srand(7);

do {
    $dado = mt_rand(1, 6);
    echo "saiu $dado\n";
} while ($dado !== 6);

echo "Ganhou o vaso!\n";
```

Rodando com `php sorteio.php`:

```text saída
saiu 4
saiu 5
saiu 2
saiu 3
saiu 2
saiu 4
saiu 6
Ganhou o vaso!
```

Não dá para perguntar o valor do dado **antes** de jogar. O `do while` joga e depois pergunta. O `mt_srand(7)` só faz o sorteio sair igual toda vez, para o exemplo.

| | Pergunta | Roda no mínimo |
| --- | --- | --- |
| `while` | Antes | Nenhuma vez |
| `do while` | Depois | Uma vez |

## O balde furado

```php
$litros = 0;

while ($litros < 10) {
    echo "enchendo\n";
}
```

Ninguém aumentou `$litros`. A condição será verdade para sempre. No terminal, aperte Ctrl + C. Em um site, o PHP desiste sozinho depois de 30 segundos e mostra `Maximum execution time exceeded`. No terminal, esse limite não existe.

Antes de rodar um `while`, aponte com o dedo a linha que faz ele **acabar**.

- [ ] Sei qual linha muda a condição
- [ ] Usei `do while` só onde a primeira vez é obrigatória

> [!nao] Tentar com limite
>
> Ao repetir algo que pode falhar, como falar com outro sistema, conte as tentativas: `while (!$ok && $tentativas < 3)`. Sem o limite, uma falha vira um laço sem fim.

> [!atencao] Consultar o banco dentro do laço
>
> Cem voltas, cem viagens ao banco. A página que era rápida leva segundos. Busque tudo **antes**, de uma vez, e percorra a lista.
