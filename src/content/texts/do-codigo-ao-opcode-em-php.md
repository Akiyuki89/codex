> [!definicao]
>
> **Opcode**, de *operation code*, é uma instrução pequena: “multiplique estes dois”, “mostre isto”. O PHP traduz o seu arquivo para uma lista de opcodes e só então executa. Quem executa é a **Zend Engine**, o motor do PHP: uma **máquina virtual**, um programa que se comporta como um processador.

> [!analogia] O manual de montar móvel
>
> A designer desenhou a estante e escreveu: “monte a base, depois as laterais”. Quem monta recebe outra coisa: passos numerados, cada um com **uma ação e as peças dela**. O texto da designer é bom para gente. A lista numerada é boa para quem executa sem pensar.

```animacao
manual-do-movel-php
```

## As quatro etapas

**Do arquivo ao resultado**

```fluxo
Texto | total.php
Pedaços | os tokens
Árvore | quem pertence a quem
Opcodes | as instruções
Execução | uma por uma
```

| Etapa | O que faz | Nome técnico |
| --- | --- | --- |
| Separar | corta o texto em palavras e símbolos | análise léxica |
| Entender | monta a árvore do programa | análise sintática |
| Traduzir | escreve as instruções | compilação |
| Executar | segue a lista | execução |

## Ver os pedaços

Um **token** é o menor pedaço com significado: uma variável, um número, um símbolo. O PHP mostra os dele:

```php pedacos.php
<?php

foreach (PhpToken::tokenize('<?php $total = 12 * 650;') as $pedaco) {
    if (! $pedaco->isIgnorable()) {
        printf("%-12s %s\n", $pedaco->getTokenName(), $pedaco->text);
    }
}
```

Rodando com `php pedacos.php`:

```text saída
T_VARIABLE   $total
=            =
T_LNUMBER    12
*            *
T_LNUMBER    650
;            ;
```

`T_LNUMBER` é um número inteiro. Espaços também são tokens, e foram pulados aqui porque não mudam o programa.

## Ver as instruções

O arquivo calcula o preço de doze rosas de R$ 6,50, em centavos:

```php total.php
<?php

function total(int $quantidade, int $preco): int
{
    return $quantidade * $preco;
}

echo total(12, 650), "\n";
```

O OPcache, uma peça que já vem com o PHP, sabe imprimir os opcodes antes de executar:

```bash
php -d opcache.enable_cli=1 -d opcache.file_update_protection=0 \
    -d opcache.opt_debug_level=0x20000 total.php
```

```text saída

$_main:
     ; (lines=7, args=0, vars=0, tmps=1)
     ; (after optimizer)
     ; total.php:1-9
0000 INIT_FCALL 2 128 string("total")
0001 SEND_VAL int(12) 1
0002 SEND_VAL int(650) 2
0003 T0 = DO_UCALL
0004 ECHO T0
0005 ECHO string("\n")
0006 RETURN int(1)

total:
     ; (lines=5, args=2, vars=2, tmps=1)
     ; (after optimizer)
     ; total.php:3-6
0000 CV0($quantidade) = RECV 1
0001 CV1($preco) = RECV 2
0002 T2 = MUL CV0($quantidade) CV1($preco)
0003 VERIFY_RETURN_TYPE T2
0004 RETURN T2
7800
```

Assusta, mas dá para ler. Comece pela função `total`:

- **`RECV 1` e `RECV 2`**: receba o primeiro e o segundo argumentos. `CV` é uma variável do seu código.
- **`T2 = MUL`**: multiplique e guarde em um lugar temporário, o `T2`.
- **`VERIFY_RETURN_TYPE`**: confira o `: int` que você declarou.
- **`RETURN T2`**: devolva.

No programa principal, `INIT_FCALL` prepara a chamada, `SEND_VAL` entrega cada valor e `DO_UCALL` chama. O 7800 da última linha já é o programa rodando.

## Por que os erros se comportam diferente

```php quebrado.php
<?php

echo "Abrindo a loja\n";

echo "Rosas: " 12;
```

O resultado:

```text saída

Parse error: syntax error, unexpected integer "12", expecting "," or ";" in quebrado.php on line 5
```

A primeira linha estava certa e **não apareceu**. O PHP parou na etapa de entender: sem árvore, não há instruções, e nada roda. É o `Parse error`, ou erro de sintaxe.

Chamar uma função que não existe é diferente:

```php meio.php
<?php

echo "Abrindo a loja\n";

fechar_a_loja();
```

Rodando com `php meio.php`:

```text saída
Abrindo a loja

Fatal error: Uncaught Error: Call to undefined function fechar_a_loja() in meio.php:5
Stack trace:
```

Agora a primeira linha saiu. O texto estava bem formado, virou opcodes, e o problema só surgiu ao **executar** a chamada.

Por isso `php -l arquivo.php` é tão rápido: ele faz só as primeiras etapas e avisa se há erro de sintaxe, sem executar nada.

## O trabalho que se repete

Quando a execução termina, o PHP joga os opcodes fora. Na visita seguinte, lê o arquivo e traduz tudo de novo. Em um projeto com Laravel são centenas de arquivos por visita.

A saída é guardar os opcodes prontos. É o trabalho do [OPcache](/conceitos/opcache-em-php).

> [!nao] Ninguém precisa ler opcodes no dia a dia
>
> Eles ajudam em duas horas: para entender por que o PHP faz algo estranho e para comparar dois jeitos de escrever a mesma coisa. Na segunda, meça o tempo antes. Uma instrução a menos quase nunca muda a vida de alguém.

> [!atencao] O que fica
>
> O PHP traduz o texto em opcodes e executa a lista. Erro de sintaxe aparece na tradução, e nada roda. Os outros aparecem no meio do caminho.
