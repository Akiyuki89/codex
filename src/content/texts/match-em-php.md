> [!definicao]
>
> O `match` recebe um valor, procura o caso **idêntico** e devolve a resposta dele. Se não houver caso, ele lança um erro em vez de ficar quieto.

> [!analogia] O chaveiro numerado
>
> Atrás do balcão há um quadro: gancho 1, estufa; gancho 2, câmara fria; gancho 3, depósito. Pede-se o 2, e vem **uma** chave, a da câmara fria. Não vem também a do 3. E, se alguém pede o 9, o Seu Nino não entrega uma qualquer: diz **“não existe gancho 9”**. É melhor ouvir isso no balcão do que na frente da porta errada.

```animacao
chaveiro-numerado-php
```

## A forma

```php situacao.php
<?php

$situacao = 'enviado';

$recado = match ($situacao) {
    'pago' => 'Separando as flores',
    'enviado', 'na rua' => 'A caminho',
    'entregue' => 'Chegou!',
};

echo $recado, "\n";
```

Rodando com `php situacao.php`:

```text saída
A caminho
```

Compare com o `switch`: sem `break`, sem repetir `echo`, e a resposta vai direto para uma variável. Dois casos com a mesma resposta ficam separados por **vírgula**. E o `match` termina com `;`, porque faz parte de uma ordem.

## O caso esquecido

```php esquecido.php
<?php

$situacao = 'devolvido';

echo match ($situacao) {
    'pago' => 'Separando as flores',
    'enviado' => 'A caminho',
};
```

Rodando com `php esquecido.php`:

```text saída
Fatal error: Uncaught UnhandledMatchError: Unhandled match case 'devolvido' in esquecido.php:5
```

Um dia alguém criou a situação “devolvido” e esqueceu este lugar. O `switch` mostraria uma tela em branco. O `match` diz exatamente **o que** faltou.

Se houver uma resposta que serve para o resto, use `default`:

```php
default => 'Fale com a loja',
```

Só ponha se ela for mesmo uma resposta. `default` por preguiça esconde o caso novo.

## Condições: match (true)

Para faixas de valores, compare com `true`:

```php faixas.php
<?php
declare(strict_types=1);

function frete(int $km): string
{
    return match (true) {
        $km <= 3 => 'grátis',
        $km <= 10 => 'R$ 15',
        $km <= 30 => 'R$ 40',
        default => 'não entregamos',
    };
}

foreach ([2, 7, 25, 80] as $km) {
    echo "$km km: ", frete($km), "\n";
}
```

Rodando com `php faixas.php`:

```text saída
2 km: grátis
7 km: R$ 15
25 km: R$ 40
80 km: não entregamos
```

Ele testa de cima para baixo e fica com a primeira que der verdade. É a versão arrumada da escada de `elseif`.

## Só calcula o que escolheu

```php preguica.php
<?php

function perguntar(string $quem): string
{
    echo "(ligando para $quem) ";
    return "ok de $quem";
}

echo match ('vip') {
    'comum' => perguntar('estoque'),
    'vip' => perguntar('Seu Nino'),
}, "\n";
```

Rodando com `php preguica.php`:

```text saída
(ligando para Seu Nino) ok de Seu Nino
```

Ninguém ligou para o estoque.

- [ ] Cada opção conhecida tem o seu caso
- [ ] `default` só onde há uma resposta de verdade

> [!nao] Com enums fica ainda melhor
>
> Quando as opções são um `enum`, ferramentas como o PHPStan avisam **antes de rodar** que falta um caso no `match`.

> [!atencao] Várias linhas em um caso
>
> Cada braço aceita uma expressão só. Se precisar de mais, crie uma função com um bom nome e chame-a ali.
