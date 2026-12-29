> [!definicao]
>
> A **mbstring** é uma extensão com funções que entendem letras de mais de um byte, como `ã` e `é`. Elas começam com `mb_`, de *multibyte*.

> [!analogia] Vagas e carros
>
> O estacionamento tem 6 vagas ocupadas. Quantos veículos? “Seis”, diz quem conta **vagas**. Mas dois deles são caminhonetes com reboque, e ocupam duas cada. São quatro veículos. As duas contagens estão certas; só respondem a perguntas diferentes. Agora imagine guinchar **uma vaga**: você leva meia caminhonete.

```animacao
vagas-e-carros-php
```

## Contar

```php conta.php
<?php

foreach (['rosa', 'ação', 'lírio', '🌻'] as $texto) {
    printf("%d bytes, %d letras: %s\n", strlen($texto), mb_strlen($texto), $texto);
}
```

Rodando com `php conta.php`:

```text saída
4 bytes, 4 letras: rosa
6 bytes, 4 letras: ação
6 bytes, 5 letras: lírio
4 bytes, 1 letras: 🌻
```

O **byte** é a unidade em que o computador guarda. As letras sem acento ocupam um. `ç` e `ã` ocupam dois. O girassol ocupa quatro. Essa forma de guardar se chama **UTF-8**, e é a que o mundo todo usa.

## Cortar no meio

```php corta.php
<?php

$recado = 'Muita atenção';

echo mb_substr($recado, 0, 11), "\n";
var_dump(mb_check_encoding(substr($recado, 0, 11), 'UTF-8'));
```

Rodando com `php corta.php`:

```text saída
Muita atenç
bool(false)
```

`mb_substr` cortou depois de onze letras. O `substr` cortou depois de onze **bytes**, no meio do `ç`, e deixou metade de uma letra: o texto ficou **inválido**. No navegador, aparece um losango com interrogação. Em JSON, dá erro.

## Maiúsculas

```php maiuscula.php
<?php

echo strtoupper('lírio e maçã'), "\n";
echo mb_strtoupper('lírio e maçã'), "\n";
echo mb_convert_case('josé da silva', MB_CASE_TITLE), "\n";
echo mb_ucfirst('árvore'), "\n";
```

Rodando com `php maiuscula.php`:

```text saída
LíRIO E MAçã
LÍRIO E MAÇÃ
José Da Silva
Árvore
```

A primeira esqueceu os acentos.

## Quais trocar

| Em vez de | Use |
| --- | --- |
| `strlen` | `mb_strlen` |
| `substr` | `mb_substr` |
| `strtoupper`, `strtolower` | `mb_strtoupper`, `mb_strtolower` |
| `strpos` | `mb_strpos` |
| `str_pad` | `mb_str_pad` |

`trim`, `str_replace`, `str_contains`, `explode` e `implode` podem ficar: elas não cortam letras ao meio.

## Ordem alfabética

```php ordem.php
<?php

$flores = ['Violeta', 'Áster', 'Cravo', 'Íris'];

sort($flores);
echo implode(', ', $flores), "\n";

(new Collator('pt_BR'))->sort($flores);
echo implode(', ', $flores), "\n";
```

Rodando com `php ordem.php`:

```text saída
Cravo, Violeta, Áster, Íris
Áster, Cravo, Íris, Violeta
```

O `sort` comum joga os acentuados para o fim. O `Collator`, da extensão `intl`, sabe a ordem do dicionário.

## Letras estranhas na página

Apareceu `aÃ§Ã£o`? O texto foi gravado de um jeito e lido de outro. Confira os quatro lugares, e ponha UTF-8 em todos:

1. O **arquivo**, no editor: UTF-8 *sem BOM*
2. A **página**: `<meta charset="utf-8">`
3. A **conexão** com o banco: `charset=utf8mb4`, no MySQL
4. A **tabela**: `utf8mb4` também

- [ ] Limite de caracteres usa `mb_strlen`
- [ ] Os quatro lugares estão em UTF-8

> [!nao] Está instalada?
>
> `php -m | grep mbstring`. No Ubuntu, é o pacote `php-mbstring`. A imagem oficial de Docker do PHP 8.6 não a traz pronta.

> [!atencao] `utf8_encode` em todo canto
>
> Alguém pôs para “consertar” os acentos, e agora estão dobrados. A função está marcada para sair desde o PHP 8.2. Corrija a origem, e não o sintoma.
