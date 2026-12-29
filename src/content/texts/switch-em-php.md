> [!definicao]
>
> O `switch` pega **um valor** e o compara com uma lista de casos. Quando acha um igual, começa a executar dali.

> [!analogia] O tobogã de andares
>
> No parque há um tobogã com uma entrada em cada andar. Você sobe até o terceiro e entra. E desce o terceiro, o segundo e o **primeiro**, porque é um tubo só. Para sair antes, é preciso haver uma **porta** no andar. No `switch`, o `case` é a entrada, e o `break` é a porta de saída. Sem porta, você vai até o chão.

```animacao
tobogan-de-andares-php
```

## A forma

```php situacao.php
<?php

$situacao = 'enviado';

switch ($situacao) {
    case 'pago':
        echo "Separando as flores\n";
        break;
    case 'enviado':
        echo "A caminho\n";
        break;
    case 'entregue':
        echo "Chegou!\n";
        break;
    default:
        echo "Situação desconhecida\n";
}
```

Rodando com `php situacao.php`:

```text saída
A caminho
```

## Esqueceu o break

```php escorrega.php
<?php

$situacao = 'pago';

switch ($situacao) {
    case 'pago':
        echo "Separando as flores\n";
    case 'enviado':
        echo "A caminho\n";
    case 'entregue':
        echo "Chegou!\n";
}
```

Rodando com `php escorrega.php`:

```text saída
Separando as flores
A caminho
Chegou!
```

O pedido foi separado, enviado e entregue no mesmo segundo. Não há aviso. Esse é o defeito mais comum do `switch`.

## Quando escorregar é de propósito

Dois casos com a **mesma** resposta:

```php junto.php
<?php

$dia = 'domingo';

switch ($dia) {
    case 'sábado':
    case 'domingo':
        echo "Aberto até o meio-dia\n";
        break;
    default:
        echo "Aberto até as 18h\n";
}
```

Rodando com `php junto.php`:

```text saída
Aberto até o meio-dia
```

## Ele compara frouxo

```php frouxo.php
<?php

$codigo = '1e1';

switch ($codigo) {
    case '10':
        echo "Cupom de 10%\n";
        break;
    default:
        echo "Cupom inválido\n";
}
```

Rodando com `php frouxo.php`:

```text saída
Cupom de 10%
```

O cupom `'1e1'` foi aceito como `'10'`. O `switch` usa `==`, que converte os textos em números.

## switch ou match?

| | `switch` | `match` |
| --- | --- | --- |
| Compara com | `==` | `===` |
| Precisa de `break` | Sim | Não |
| Devolve um valor | Não | Sim |
| Caso não previsto | Passa em silêncio | Erro |
| Várias linhas por caso | Sim | Uma expressão |

O [match](/conceitos/match-em-php) corrige os três defeitos de uma vez. O `switch` ainda serve quando cada caso faz **várias coisas**. Mesmo aí, uma função por caso costuma ficar mais clara. Você vai encontrá-lo muito em código que já existe, e por isso vale conhecer.

- [ ] Todo `case` tem o seu `break`
- [ ] Há um `default`

> [!nao] O ponto e vírgula
>
> O PHP aceitava `case 'pago';` no lugar dos dois-pontos. Desde o 8.5 isso está marcado para sair.

> [!atencao] Vinte casos
>
> Um `switch` de duas telas que cresce toda semana está pedindo outra solução: uma lista de chave e valor, ou uma classe para cada caso.
