> [!definicao]
>
> O **heredoc** é um jeito de escrever textos de várias linhas. Você escolhe uma palavra, abre com ela e fecha com a mesma. O **nowdoc** é igual, mas não troca variáveis.

> [!analogia] O ditado
>
> “Vou ditar uma carta. Escreva **tudo**, do jeito que eu falar, até eu dizer *fim do ditado*.” A partir dali, ninguém interrompe para perguntar se aquela aspa faz parte. Vale tudo, inclusive pular linha. A palavra combinada é a única que importa. O heredoc é um ditado com palavra combinada.

```animacao
carta-ditada-php
```

## Um cartão de várias linhas

```php cartao.php
<?php

$para = 'Marta';
$itens = ['rosa', 'lírio'];

$cartao = <<<CARTAO
    Querida $para,

    Suas flores "{$itens[0]}" e "{$itens[1]}" chegam hoje.
      Cuide bem delas!

    Seu Nino
    CARTAO;

echo $cartao, "\n";
```

Rodando com `php cartao.php`:

```text saída
Querida Marta,

Suas flores "rosa" e "lírio" chegam hoje.
  Cuide bem delas!

Seu Nino
```

Três coisas a notar:

1. As aspas do texto entraram **sem barra**
2. `$para` virou “Marta”, como nas aspas duplas
3. O recuo sumiu, menos na linha que tinha **dois espaços a mais**

O PHP olha quantos espaços há antes do `CARTAO;` final e tira essa quantidade de todas as linhas. Assim o código fica alinhado, e o texto sai limpo.

## A palavra

Pode ser qualquer uma, em maiúsculas. Escolha uma que diga o que há dentro: `SQL`, `HTML`, `EMAIL`. Vários editores pintam o conteúdo na linguagem certa quando a palavra é essa.

## Nowdoc: nada é trocado

Ponha a palavra entre **aspas simples**:

```php aula.php
<?php

echo <<<'EXEMPLO'
    Para criar uma variável, escreva $nome = 'Marta';
    E use \n para pular a linha.
    EXEMPLO;
echo "\n";
```

Rodando com `php aula.php`:

```text saída
Para criar uma variável, escreva $nome = 'Marta';
E use \n para pular a linha.
```

Serve para mostrar código, ou para qualquer texto cheio de `$` e `\`.

| | Heredoc | Nowdoc |
| --- | --- | --- |
| Abre com | `<<<TEXTO` | `<<<'TEXTO'` |
| Parente de | Aspas duplas | Aspas simples |
| Troca `$nome`? | Sim | Não |

## Um uso comum: SQL

```php sql.php
<?php

$sql = <<<'SQL'
    SELECT nome, preco
      FROM flores
     WHERE preco <= :maximo
     ORDER BY nome
    SQL;

echo $sql, "\n";
```

Rodando com `php sql.php`:

```text saída
SELECT nome, preco
  FROM flores
 WHERE preco <= :maximo
 ORDER BY nome
```

O comando fica legível. O `:maximo` é uma **lacuna** que o banco preenche com segurança. Usar nowdoc aqui é uma boa defesa: ninguém consegue enfiar uma variável por descuido.

## O erro mais comum

Se uma linha do texto tiver **menos** recuo que o fechamento, o PHP não sabe o que descontar:

```php recuo.php
<?php

echo <<<TEXTO
    com recuo
  com menos
    TEXTO;
```

O resultado:

```text saída
Parse error: Invalid body indentation level (expecting an indentation level of at least 4) in recuo.php on line 5
```

Alinhe o texto com a palavra final, e pronto.

- [ ] A palavra final está alinhada com o texto
- [ ] SQL vai em nowdoc, com lacunas

> [!nao] Página inteira em heredoc
>
> Dá, mas um arquivo de página, com HTML e as lacunas em `<?= ?>`, é mais fácil de manter. Use o heredoc para trechos curtos.

> [!atencao] Espaço e tab juntos
>
> Se o recuo mistura os dois, dá erro também. Configure o editor para usar só espaços.
