> [!definicao]
>
> Uma **função pura** calcula a resposta usando **só** o que recebeu, e não muda nada fora dela. Chamá-la duas vezes dá o mesmo resultado, e não deixa rastro.

> [!analogia] A tabela e a caixa registradora
>
> A **tabela de preços** responde quanto custam doze rosas. Consulte cem vezes: é a mesma resposta, e nada aconteceu. A **caixa registradora** também mostra o preço, mas abre a gaveta, imprime e anota a venda. Para tirar uma dúvida, use a tabela. Quem usa a caixa para “só ver quanto dá” fecha o dia com cem vendas que não houve.

```animacao
tabela-e-caixa-php
```

## Uma pura, uma não

```php duas.php
<?php
declare(strict_types=1);

function comDesconto(int $centavos, int $porCento): int
{
    return intdiv($centavos * (100 - $porCento), 100);
}

$vendidos = 0;

function vender(int $quantidade): string
{
    global $vendidos;
    $vendidos += $quantidade;

    return "já foram $vendidos";
}

echo comDesconto(8000, 10), ' ', comDesconto(8000, 10), "\n";
echo vender(5), ', ', vender(5), "\n";
```

Rodando com `php duas.php`:

```text saída
7200 7200
já foram 5, já foram 10
```

A mesma chamada, `vender(5)`, deu duas respostas. Ela depende de algo **que você não vê** na chamada, e muda esse algo. Isso é um **efeito colateral**.

## O que deixa de ser pura

| Se ela... | Exemplo |
| --- | --- |
| Lê algo que muda | `time()`, `rand()`, o banco, `$_GET` |
| Muda algo lá fora | Grava arquivo, envia e-mail, `echo` |
| Altera o que recebeu | Parâmetro com `&` |

Isso não é errado. Um programa que não grava nada não serve para nada. A questão é **onde** pôr essas coisas.

## O relógio escondido

```php relogio.php
<?php
declare(strict_types=1);

function estaAberto(): bool
{
    return (int) date('H') < 18;
}

function estaAbertoAs(DateTimeImmutable $hora): bool
{
    return (int) $hora->format('H') < 18;
}

var_dump(estaAbertoAs(new DateTimeImmutable('2026-05-10 17:59')));
var_dump(estaAbertoAs(new DateTimeImmutable('2026-05-10 18:00')));
```

Rodando com `php relogio.php`:

```text saída
bool(true)
bool(false)
```

Como testar a primeira? Só esperando as seis da tarde. A segunda recebe a hora **pela porta**, e você confere os dois lados do limite em um segundo.

## O sanduíche

A receita que organiza qualquer página:

**Borda, miolo, borda**

```fluxo
Buscar: banco, formulário, relógio
Decidir e calcular: funções puras
Mostrar ou gravar
```

O miolo guarda as regras da loja, e é onde os erros custam caro. Sendo puro, dá para testar cada regra sem banco, sem navegador e sem susto.

## Esqueceu de guardar a resposta?

Uma função pura cuja resposta se joga fora não fez **nada**. Desde o PHP 8.5, dá para pedir um aviso:

```php guarda.php
<?php
declare(strict_types=1);

#[\NoDiscard('o desconto só existe no valor devolvido')]
function comDesconto(int $centavos, int $porCento): int
{
    return intdiv($centavos * (100 - $porCento), 100);
}

comDesconto(8000, 10);
```

Rodando com `php guarda.php`:

```text saída
Warning: The return value of function comDesconto() should either be used or intentionally ignored by casting it as (void), o desconto só existe no valor devolvido in guarda.php on line 10
```

- [ ] As regras da loja estão em funções puras
- [ ] Data, sorteio e banco entram por parâmetro

> [!nao] Ganhos de brinde
>
> Uma função pura pode ter a resposta guardada em cache, rodar em qualquer ordem e ser movida de arquivo sem medo. Nada depende do que aconteceu antes.

> [!atencao] Um `echo` para testar, que ficou
>
> `calcularFrete` com um `echo` no meio estraga o JSON que a API devolve. Quem calcula não escreve na tela.
