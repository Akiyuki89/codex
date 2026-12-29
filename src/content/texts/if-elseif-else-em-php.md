> [!definicao]
>
> O `if` executa um trecho **somente se** uma condição for verdadeira. Com `else`, você diz o que fazer quando não for.

> [!analogia] A placa na encruzilhada
>
> A Dora sai com a caminhonete e chega a uma placa: “**Centro**, à direita. **Bairro alto**, à esquerda. Outros, em frente”. Ela lê de cima para baixo, encontra o seu caso e vira. Não volta para ler o resto, nem pega dois caminhos. Um `if` com `elseif` e `else` é essa placa.

```animacao
placa-na-encruzilhada-php
```

## Se

```php frete.php
<?php

$total = 80;

if ($total >= 100) {
    echo "Frete grátis!\n";
} else {
    echo "Frete: R$ 15\n";
}
```

Rodando com `php frete.php`:

```text saída
Frete: R$ 15
```

Leia em voz alta: “**se** o total for maior ou igual a 100, frete grátis; **senão**, 15”. A condição fica entre parênteses. O que fazer fica entre chaves.

## Várias perguntas

```php regiao.php
<?php

$km = 7;

if ($km <= 3) {
    $frete = 0;
} elseif ($km <= 10) {
    $frete = 15;
} elseif ($km <= 30) {
    $frete = 40;
} else {
    $frete = null;
}

echo $frete === null ? "Não entregamos lá.\n" : "Frete: R$ $frete\n";
```

Rodando com `php regiao.php`:

```text saída
Frete: R$ 15
```

Sete é menor que 10, e também menor que 30. Mas só o **primeiro** que serve é usado. Por isso a ordem importa: se `$km <= 30` viesse antes, todos pagariam 40.

## As comparações

| Sinal | Pergunta |
| --- | --- |
| `===`, `!==` | É igual? É diferente? |
| `<`, `>` | Menor? Maior? |
| `<=`, `>=` | Menor **ou igual**? Maior ou igual? |

## A escada que ninguém consegue ler

```php
if ($pedido !== null) {
    if ($pedido['pago']) {
        if ($pedido['endereco'] !== '') {
            entregar($pedido);
        } else {
            echo "Sem endereço\n";
        }
    } else {
        echo "Não pago\n";
    }
} else {
    echo "Sem pedido\n";
}
```

O que importa está no fundo, e cada recado está longe da sua pergunta. Vire do avesso: **trate o problema e saia**.

```php porteiro.php
<?php
declare(strict_types=1);

function despachar(?array $pedido): string
{
    if ($pedido === null) {
        return 'Sem pedido';
    }
    if (!$pedido['pago']) {
        return 'Não pago';
    }
    if ($pedido['endereco'] === '') {
        return 'Sem endereço';
    }

    return "Saiu para {$pedido['endereco']}";
}

echo despachar(null), "\n";
echo despachar(['pago' => false, 'endereco' => 'Centro']), "\n";
echo despachar(['pago' => true, 'endereco' => 'Centro']), "\n";
```

Rodando com `php porteiro.php`:

```text saída
Sem pedido
Não pago
Saiu para Centro
```

`return` encerra a função ali mesmo. O caminho feliz fica no fim, sem recuo nenhum. Isso tem nome: **cláusula de guarda**.

- [ ] Do caso mais restrito para o mais largo
- [ ] No máximo dois níveis de `if`

> [!nao] Chaves sempre
>
> Com um comando só, as chaves são opcionais: `if ($x) echo 'oi';`. Ponha mesmo assim. Um dia alguém acrescenta uma segunda linha, e ela roda **sempre**.

> [!atencao] `if ($x = 5)`
>
> Um sinal só guarda, e não compara. O bloco roda toda vez. Confira se há três: `===`.
