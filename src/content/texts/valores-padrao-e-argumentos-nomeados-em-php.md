> [!definicao]
>
> Um **valor padrão** é usado quando quem chama não informa aquele dado. Um **argumento nomeado** diz, na chamada, para qual parâmetro é cada valor.

> [!analogia] O pedido na lanchonete
>
> “Um sanduíche.” Vem com tudo: é o **padrão** da casa. “Um sanduíche, **sem cebola**.” Você só falou do que é diferente. E repare que disse o **nome** da coisa. Não falou “sim, sim, sim, não, sim”, contando os ingredientes na ordem do cardápio.

```animacao
pedido-na-lanchonete-php
```

## O padrão da casa

```php buque.php
<?php
declare(strict_types=1);

function montarBuque(string $flor, int $quantidade = 12, string $fita = 'branca', bool $cartao = false): string
{
    return "$quantidade {$flor}s, fita $fita" . ($cartao ? ', com cartão' : '');
}

echo montarBuque('rosa'), "\n";
echo montarBuque('rosa', 6), "\n";
echo montarBuque('rosa', 12, 'branca', true), "\n";
```

Rodando com `php buque.php`:

```text saída
12 rosas, fita branca
6 rosas, fita branca
12 rosas, fita branca, com cartão
```

Na terceira linha, eu só queria o cartão, e tive de repetir os padrões para chegar até ele. E aquele `true` solto não diz nada a quem lê.

## Dizer o nome

```php nomeado.php
<?php
declare(strict_types=1);

function montarBuque(string $flor, int $quantidade = 12, string $fita = 'branca', bool $cartao = false): string
{
    return "$quantidade {$flor}s, fita $fita" . ($cartao ? ', com cartão' : '');
}

echo montarBuque('rosa', cartao: true), "\n";
echo montarBuque(fita: 'azul', flor: 'tulipa'), "\n";
```

Rodando com `php nomeado.php`:

```text saída
12 rosas, fita branca, com cartão
12 tulipas, fita azul
```

`nome: valor`, sem o cifrão. Pulei o que não interessava, e quem lê entende sem abrir a função. Dá para misturar: os sem nome vêm **primeiro**.

## Onde mais ajuda

Nas funções do próprio PHP, cheias de opções:

```php
json_encode($pedido, flags: JSON_PRETTY_PRINT);
in_array('rosa', $flores, strict: true);
number_format($total, decimals: 2, decimal_separator: ',', thousands_separator: '.');
```

O `true` perdido no fim do `in_array` agora se explica.

## A ordem dos parâmetros

Obrigatórios primeiro, opcionais depois. O contrário não faz sentido: como omitir o primeiro e informar o segundo?

O padrão também pode ser um objeto novo: `Relogio $relogio = new Relogio()`.

## O nome virou parte do contrato

Quando alguém chama com `cartao: true`, renomear o parâmetro para `$comCartao` **quebra** aquela chamada:

```php quebra.php
<?php

function montar(string $flor, bool $comCartao = false): string
{
    return $flor . ($comCartao ? ' + cartão' : '');
}

echo montar('rosa', cartao: true);
```

Rodando com `php quebra.php`:

```text saída
Fatal error: Uncaught Error: Unknown named parameter $cartao in quebra.php:8
```

Dentro do seu projeto, o editor renomeia tudo junto. Em uma biblioteca que outros usam, pense antes.

- [ ] Nenhuma chamada minha tem `true, false, true`
- [ ] Os opcionais estão no fim

> [!nao] Regra de bolso
>
> Um ou dois argumentos óbvios: sem nome. Um `true` ou `false`, ou mais de três: com nome.

> [!atencao] Dez parâmetros com padrão
>
> Nomear ajuda, mas a função continua fazendo dez coisas. Junte os que andam sempre juntos em uma classe pequena.
