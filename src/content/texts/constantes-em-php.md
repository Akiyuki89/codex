> [!definicao]
>
> Uma **constante** é um nome para um valor que **não muda** enquanto o programa roda.

> [!analogia] O preço pintado na parede
>
> Os preços do dia ficam na lousa: apaga-se com a mão. Mas “**frete grátis acima de 100**” está pintado na parede, com tinta. Ninguém altera sem querer, e todo atendente lê o **mesmo** número. Para mudar, chama-se o pintor, e muda para todos de uma vez. Variável é a lousa. Constante é a parede.

```animacao
pintado-na-parede-php
```

## Criar e usar

```php frete.php
<?php

const FRETE_GRATIS_A_PARTIR = 100;
const FRETE = 15;

$compra = 80;

echo $compra >= FRETE_GRATIS_A_PARTIR ? 0 : FRETE, "\n";
echo 'Faltam R$ ' . FRETE_GRATIS_A_PARTIR - $compra . " para o frete grátis\n";
```

Rodando com `php frete.php`:

```text saída
15
Faltam R$ 20 para o frete grátis
```

Sem `$`, em maiúsculas, com `_` entre as palavras. As maiúsculas são só um combinado, mas todo mundo segue.

Dentro de aspas, a constante **não** é trocada pelo valor: `"FRETE"` é só a palavra. Por isso ela ficou fora, unida com o ponto.

## Tentar mudar

```php muda.php
<?php

const FRETE = 15;
const FRETE = 20;

echo FRETE, "\n";
```

Rodando com `php muda.php`:

```text saída
Warning: Constant FRETE already defined, this will be an error in PHP 9 in muda.php on line 4
15
```

O PHP avisa e **mantém o primeiro**. A mensagem conta ainda que, no PHP 9, isso vai virar erro de vez.

## Para que serve

Compare:

| Sem nome | Com nome |
| --- | --- |
| `if ($total >= 100)` | `if ($total >= FRETE_GRATIS_A_PARTIR)` |
| `$dias * 86400` | `$dias * SEGUNDOS_POR_DIA` |

Quem lê `100` não sabe se é preço, quantidade ou sorte. Isso se chama **número mágico**. E, se o valor aparece em cinco arquivos, um dia alguém muda em quatro.

## `const` ou `define`

| | `const X = 1;` | `define('X', 1);` |
| --- | --- | --- |
| Quando é criada | Ao ler o arquivo | Ao passar pela linha |
| Dentro de um `if` | Não pode | Pode |
| Em classes | Pode | Não |

Use `const`. O `define` você encontra em código antigo.

## O lugar certo é a classe

Mais adiante, você verá que a constante costuma morar junto do assunto dela, e com **tipo**:

```php classe.php
<?php

final class Entrega
{
    public const int GRATIS_A_PARTIR = 100;
}

echo Entrega::GRATIS_A_PARTIR, "\n";
echo PHP_VERSION, ' ', PHP_INT_MAX, ' ', M_PI, "\n";
```

Rodando com `php classe.php`:

```text saída
100
8.6.1 9223372036854775807 3.1415926535898
```

A segunda linha mostra constantes que já **vêm prontas**: a versão do PHP, o maior inteiro e o número pi.

- [ ] Não tenho número solto que precise de explicação
- [ ] Cada valor fixo existe em um lugar só

> [!nao] Uma lista de opções
>
> `PAGO`, `ENVIADO` e `ENTREGUE` são três constantes que andam juntas. Para isso há coisa melhor, os `enums`, no módulo de orientação a objetos.

> [!atencao] Senha em constante
>
> `const SENHA_BANCO = '...'` vai para o Git, e todo mundo que tem o código tem a senha. Segredo fica no ambiente, fora do código.
