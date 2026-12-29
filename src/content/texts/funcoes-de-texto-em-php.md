> [!definicao]
>
> As **funções de texto** recebem um texto e devolvem uma resposta: um pedaço, uma versão mudada, ou sim e não.

> [!analogia] O estojo de caligrafia
>
> O Téo tem um estojo para os cartões: uma **borracha**, uma **régua**, uma **tesoura** e a **cola**. Nenhuma peça faz tudo. Para um cartão bonito, ele usa duas ou três, uma depois da outra. Quem conhece as cinco peças do estojo raramente precisa comprar outra.

```animacao
estojo-de-caligrafia-php
```

## Limpar

```php limpa.php
<?php

$digitado = "   marta SILVA \n";
$nome = trim($digitado);

echo "[$nome]\n";
echo '[', ucwords(strtolower($nome)), "]\n";
```

Rodando com `php limpa.php`:

```text saída
[marta SILVA]
[Marta Silva]
```

`trim` tira espaços e quebras de linha das **pontas**. Quem digita em celular deixa espaço no fim quase sempre: passe `trim` em tudo que vem de formulário.

Repare: `$digitado` não mudou. A função **devolve** um texto novo. Chamar `trim($digitado);` sem guardar o resultado não faz nada, e ninguém avisa.

## Perguntar

```php pergunta.php
<?php

$email = 'marta@flores.example';

var_dump(str_contains($email, '@'));
var_dump(str_starts_with($email, 'marta'));
var_dump(str_ends_with($email, '.com'));
```

Rodando com `php pergunta.php`:

```text saída
bool(true)
bool(true)
bool(false)
```

Os nomes se explicam: contém, começa com, termina com.

## Trocar e cortar

```php troca.php
<?php

$telefone = '(11) 98765-4321';

echo str_replace(['(', ')', ' ', '-'], '', $telefone), "\n";
echo substr('PED-2026-0042', 4, 4), "\n";
echo substr('PED-2026-0042', -4), "\n";
echo str_pad('42', 6, '0', STR_PAD_LEFT), "\n";
```

Rodando com `php troca.php`:

```text saída
11987654321
2026
0042
000042
```

`substr(texto, início, quantos)`. Conta-se **a partir do zero**: a primeira letra é a posição 0. Número negativo conta do fim.

## Dividir e juntar

```php divide.php
<?php

$linha = 'rosa;12;5.00';
[$flor, $quantidade, $preco] = explode(';', $linha);

echo "$quantidade de $flor\n";
echo implode(', ', ['rosa', 'lírio', 'cravo']), "\n";
```

Rodando com `php divide.php`:

```text saída
12 de rosa
rosa, lírio, cravo
```

`explode` corta onde achar o sinal e devolve uma lista. `implode` faz o contrário.

## As peças do estojo

| Quero | Função |
| --- | --- |
| Tirar espaço das pontas | `trim`, `ltrim`, `rtrim` |
| Saber se contém | `str_contains` |
| Achar a posição | `strpos` |
| Trocar um pedaço | `str_replace` |
| Pegar um pedaço | `substr` |
| Maiúsculas, minúsculas | `mb_strtoupper`, `mb_strtolower` |
| Repetir | `str_repeat('-', 20)` |
| Quebrar em linhas | `wordwrap` |

As duas que começam com `mb_` entendem **acentos**. As outras contam bytes, e “lírio” pode dar trabalho. O [próximo passo](/conceitos/mbstring) é justamente esse.

- [ ] Todo texto de formulário passa por `trim`
- [ ] Guardo o que a função devolve

> [!nao] Padrões mais difíceis
>
> “Três letras, um traço e quatro números” pede uma **expressão regular**, com `preg_match`. É poderosa e difícil de ler. Tente primeiro as funções desta página.

> [!atencao] `if (strpos($texto, 'rosa'))`
>
> Se “rosa” está no **começo**, a posição é 0, e zero conta como falso. O teste diz que não achou. Use `str_contains`.
