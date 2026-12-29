> [!definicao]
>
> **Atualizar o PHP** é trocar a versão que roda o sistema, por exemplo da 8.3 para a 8.6. ***Deprecated***, “descontinuado”, é o aviso de que algo ainda funciona e vai deixar de funcionar em uma versão futura.

> [!analogia] A troca do encanamento
>
> O prédio avisou: “em dois anos, a água virá pelo cano novo”. Quem ligou a pia nova durante os dois anos não sentiu nada. Quem deixou para depois acordou **sem água e com o encanador ocupado**. O aviso estava no elevador o tempo todo.

```animacao
troca-do-encanamento-php
```

## Até quando cada versão vale

| Versão | Correções de defeito até | Segurança até |
| --- | --- | --- |
| 8.3 | já encerradas | 31/12/2027 |
| 8.4 | 31/12/2026 | 31/12/2028 |
| 8.5 | 31/12/2027 | 31/12/2029 |
| 8.6 | 31/12/2028 | 31/12/2030 |

A 8.2 perde a segurança em 31/12/2026. Sai uma versão por ano, em novembro. Depois do último prazo, uma falha descoberta **fica aberta**.

## Ouvir os avisos

Este código foi escrito há anos e funciona:

```php antigo.php
<?php

error_reporting(E_ALL);
ini_set('display_errors', '1');
ini_set('html_errors', '0');

class Pedido
{
    public function __construct($numero)
    {
        $this->numero = $numero;               // propriedade nunca declarada
    }

    public function entregar(string $rua, string $bairro = null)
    {
        return "$this->numero: $rua" . ($bairro ? ", $bairro" : '');
    }
}

$pedido = new Pedido((integer) '71');
echo $pedido->entregar('Rua das Rosas'), "\n";
echo utf8_encode('pronto'), "\n";
```

Rodando com `php antigo.php`:

```text saída
Deprecated: Non-canonical cast (integer) is deprecated, use the (int) cast instead em antigo.php on line 20
Deprecated: Pedido::entregar(): Implicitly marking parameter $bairro as nullable is deprecated, the explicit nullable type must be used instead em antigo.php on line 14
Deprecated: Creation of dynamic property Pedido::$numero is deprecated em antigo.php on line 11
71: Rua das Rosas
Deprecated: Function utf8_encode() is deprecated since 8.2, visit the php.net documentation for various alternatives em antigo.php on line 22
pronto
```

O resultado saiu certo, com quatro avisos. Cada um é uma futura falha com data ainda não marcada. Em produção eles vão para o log. **Leia esse log antes de atualizar.**

## Deixar uma ferramenta corrigir

O **Rector** reescreve código seguindo regras. Primeiro, só mostrar:

```php rector.php
<?php

use Rector\Config\RectorConfig;

return RectorConfig::configure()
    ->withPaths([__DIR__ . '/antigo.php'])
    ->withPhpSets(php86: true);
```

```bash
vendor/bin/rector process --dry-run
```

```text saída
-    public function entregar(string $rua, string $bairro = null)
+    public function entregar(string $rua, ?string $bairro = null)
-$pedido = new Pedido((integer) '71');
+$pedido = new Pedido((int) '71');
-echo utf8_encode('pronto'), "\n";
+echo mb_convert_encoding('pronto', 'UTF-8', 'ISO-8859-1'), "\n";
Applied rules:
 * Utf8DecodeEncodeToMbConvertEncodingRector
 * ExplicitNullableParamTypeRector
 * RenameCastRector
 [OK] 1 file would have been changed (dry-run) by Rector
```

Linhas com `-` saem, com `+` entram. Leia tudo, aplique sem o `--dry-run`, e faça um commit **só com isso**. Quem revisa agradece.

O que ele não entende sozinho fica para o PHPStan e para você.

## As bibliotecas deixam?

O Composer sabe quem segura a atualização:

```bash
composer why-not php 8.6
```

Se um pacote aparece na lista, atualize-o primeiro. Se ele foi abandonado, a troca de biblioteca é parte do projeto, e costuma ser a parte mais longa.

## A ordem

1. **Testes passando na versão atual.** Sem testes, comece por [cercar o sistema antigo](/conceitos/sistema-php-antigo).
2. **Zerar os avisos** na versão atual, em pequenas mudanças que vão ao ar normalmente.
3. **Atualizar as bibliotecas** para versões que aceitam as duas.
4. **Rodar o pipeline nas duas versões**, a velha e a nova, por alguns dias.
5. **Trocar no ambiente de homologação**, com dados parecidos com os reais.
6. **Trocar em um servidor**, olhar os erros, e depois nos outros.
7. **Só então usar as novidades** da versão nova. Antes disso, voltar atrás ainda é fácil.

O passo 7 é o mais esquecido. Se o mesmo dia traz PHP novo e código que só roda nele, não há volta.

## Pular versões

De 7.4 para 8.6, faça degraus: 8.0, depois 8.2, 8.4 e 8.6. Não é preciso **parar** em cada um em produção, mas passe os testes em cada um. Assim os avisos de cada etapa aparecem, em vez de virarem erros todos juntos.

A maior mudança de comportamento foi da 7 para a 8: comparar número com texto. `0 == "rosa"` era verdadeiro e passou a ser falso. Procure por `==` e `in_array` sem o terceiro argumento.

:::nota
Extensões também contam. No lançamento da 8.6, Xdebug, `rdkafka` e outras ainda não a aceitavam. Liste as suas com `php -m` e confira uma por uma antes de marcar a data.
:::

## Depois de subir

- [ ] Olhar os erros e os avisos novos no log.
- [ ] Comparar o tempo de resposta com o da semana anterior.
- [ ] Conferir as filas e as tarefas agendadas, que costumam usar **outro** PHP, o do terminal.
- [ ] Atualizar a versão mínima no `composer.json` e na imagem.
- [ ] Marcar no calendário a próxima.

> [!nao] Todo ano, pequeno
>
> Uma atualização por ano leva dias. Uma a cada cinco anos leva meses, porque junta cinco listas de mudanças e bibliotecas abandonadas. O custo cresce mais rápido que o tempo.

> [!atencao] O que fica
>
> Zere os avisos na versão atual, teste nas duas, suba um servidor por vez e deixe as novidades para depois. E não espere o prazo de segurança.
