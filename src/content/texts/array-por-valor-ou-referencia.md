> [!definicao]
>
> **Por valor** quer dizer que cada um tem a sua cópia. **Por referência** quer dizer que dois nomes apontam para a **mesma** coisa. Arrays, em PHP, são por valor.

> [!analogia] Fotocópia da receita
>
> A vizinha pede a receita do adubo. O Seu Nino tira uma **fotocópia**. Ela rabisca “menos sal”, e a dele continua limpa. Agora imagine que ele emprestasse o **caderno**: o rabisco dela ficaria lá para sempre. O PHP dá fotocópia. E é esperto: só liga a máquina de xerox **quando alguém pega a caneta**.

```animacao
fotocopia-da-receita-php
```

## Cada um com o seu

```php copia.php
<?php

$receita = ['terra', 'sal'];
$daVizinha = $receita;
$daVizinha[] = 'areia';

echo count($receita), ' e ', count($daVizinha), "\n";
```

Rodando com `php copia.php`:

```text saída
2 e 3
```

## Em uma função também

```php funcao.php
<?php
declare(strict_types=1);

function acrescentar(array $lista): void
{
    $lista[] = 'areia';
}

$receita = ['terra', 'sal'];
acrescentar($receita);

echo count($receita), "\n";
```

Rodando com `php funcao.php`:

```text saída
2
```

A função mexeu na fotocópia dela e a jogou fora. Se queria o resultado, tinha de **devolver**:

```php devolve.php
<?php
declare(strict_types=1);

function comAreia(array $lista): array
{
    return [...$lista, 'areia'];
}

$receita = comAreia(['terra', 'sal']);

echo implode(', ', $receita), "\n";
```

Rodando com `php devolve.php`:

```text saída
terra, sal, areia
```

Olhando `$receita = comAreia(...)`, você **vê** que a receita mudou. É a melhor forma.

## Copiar não é caro

“Passar um array de um milhão de itens faz uma cópia de um milhão?” Não, enquanto ninguém mexer:

```php memoria.php
<?php

$lista = range(1, 1_000_000);
$mb = fn (): string => round(memory_get_usage() / 1024 / 1024) . " MB\n";

echo 'uma lista:       ', $mb();
$outra = $lista;
echo 'duas variáveis:  ', $mb();
$outra[] = 0;
echo 'depois de mexer: ', $mb();
```

Rodando com `php memoria.php`:

```text saída
uma lista:       16 MB
duas variáveis:  16 MB
depois de mexer: 32 MB
```

Os dois nomes dividiram os mesmos dados até que alguém pegou a caneta. Só ali o PHP copiou. Isso se chama **copy-on-write**, copiar ao escrever. Portanto, nunca use `&` “para economizar”.

## O que o & faz

```php referencia.php
<?php

$a = ['rosa'];
$b = &$a;
$b[] = 'lírio';

echo implode(', ', $a), "\n";
```

Rodando com `php referencia.php`:

```text saída
rosa, lírio
```

`$b` não é uma cópia: é **outro nome** para o mesmo array. Mexer em um mexe no outro, e quem lê a linha de baixo não tem como adivinhar.

Algumas funções do PHP trabalham assim, e por isso mudam a sua variável: `sort`, `array_push`, `array_pop`, `array_splice`.

## E os objetos?

São diferentes. Uma variável com objeto guarda o **endereço** dele, e copiar a variável copia o endereço. Os dois nomes levam ao mesmo objeto. O módulo de orientação a objetos mostra com calma.

- [ ] Minhas funções devolvem um array novo
- [ ] Não uso `&` para “ganhar velocidade”

> [!nao] Se você encontrar um `&`
>
> Procure o `unset` logo depois. No `foreach`, a falta dele estraga o último item da lista, como no artigo sobre [foreach](/conceitos/foreach-em-php).

> [!atencao] Função que muda o que recebeu
>
> `calcularTotal($pedido)` parece só calcular, e apagou um item por referência. Meses depois, alguém passa a tarde procurando. Se muda, que o nome e o retorno contem.
