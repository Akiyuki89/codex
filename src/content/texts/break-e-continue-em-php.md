> [!definicao]
>
> `break` **encerra** o laço na hora. `continue` abandona só a **volta atual** e passa para a próxima.

> [!analogia] Escolher rosas na caixa
>
> Chega uma caixa de cem rosas, e você precisa de doze boas. Achou uma murcha? **Joga de lado e pega a próxima**: isso é `continue`. Completou as doze? **Fecha a caixa**, sem olhar as outras: isso é `break`. Quem não sabe parar examina as cem para usar doze.

```animacao
escolher-rosas-php
```

## Os dois juntos

```php escolhe.php
<?php

$caixa = ['boa', 'murcha', 'boa', 'boa', 'murcha', 'boa', 'boa'];
$buque = 0;

foreach ($caixa as $i => $estado) {
    if ($estado === 'murcha') {
        echo "rosa $i: pulei\n";
        continue;
    }

    $buque++;
    echo "rosa $i: no buquê\n";

    if ($buque === 3) {
        break;
    }
}

echo "Fechei com $buque\n";
```

Rodando com `php escolhe.php`:

```text saída
rosa 0: no buquê
rosa 1: pulei
rosa 2: no buquê
rosa 3: no buquê
Fechei com 3
```

As rosas 4, 5 e 6 **nem foram olhadas**.

## continue evita recuo

| Sem | Com |
| --- | --- |
| `if ($boa) { ...dez linhas... }` | `if (!$boa) { continue; }` e as dez linhas sem recuo |

É a mesma ideia da cláusula de guarda: descarte o que não serve no começo da volta.

## Achar e parar

```php acha.php
<?php

$flores = ['cravo', 'lírio', 'rosa', 'girassol'];
$olhadas = 0;
$achou = null;

foreach ($flores as $flor) {
    $olhadas++;
    if (str_starts_with($flor, 'l')) {
        $achou = $flor;
        break;
    }
}

echo $achou ?? 'nenhuma', ", olhando $olhadas\n";
```

Rodando com `php acha.php`:

```text saída
lírio, olhando 2
```

Esse padrão é tão comum que virou função: `array_find($flores, fn ($f) => str_starts_with($f, 'l'))` faz o mesmo, desde o PHP 8.4.

## Um laço dentro do outro

`break` sai só do laço **de dentro**. Um número diz quantos:

```php dois.php
<?php

$estufa = [['rosa', 'cravo'], ['lírio', 'rosa'], ['cravo', 'rosa']];

foreach ($estufa as $f => $fileira) {
    foreach ($fileira as $v => $flor) {
        if ($flor === 'lírio') {
            echo "lírio na fileira $f, vaso $v\n";
            break 2;
        }
    }
    echo "fileira $f: não\n";
}
```

Rodando com `php dois.php`:

```text saída
fileira 0: não
lírio na fileira 1, vaso 0
```

Funciona, mas o `2` é fácil de errar quando alguém acrescenta um laço. Melhor pôr a busca em uma função e usar `return`, que sai de tudo de uma vez:

```php funcao.php
<?php
declare(strict_types=1);

function acharLirio(array $estufa): ?string
{
    foreach ($estufa as $f => $fileira) {
        foreach ($fileira as $v => $flor) {
            if ($flor === 'lírio') {
                return "fileira $f, vaso $v";
            }
        }
    }

    return null;
}

echo acharLirio([['rosa'], ['cravo', 'lírio']]) ?? 'não há', "\n";
```

Rodando com `php funcao.php`:

```text saída
fileira 1, vaso 1
```

- [ ] Ao achar o que procurava, o laço para
- [ ] Não uso `break` com número maior que 2

> [!nao] Dentro de um switch
>
> O `break` ali sai do `switch`, e não do laço em volta. Para passar à próxima volta, é `continue 2`. Mais um motivo para preferir o `match`.

> [!atencao] `continue` antes de avançar o contador
>
> Em um `while`, se o `$i++` fica no fim e o `continue` pula essa linha, o contador nunca muda, e o laço não acaba.
