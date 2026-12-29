> [!definicao]
>
> `null` quer dizer **nada aqui**. `isset()` pergunta se há alguma coisa. `empty()` pergunta se o que há conta como vazio.

> [!analogia] A caixa de correio
>
> Três situações na porta. **Não há caixa** de correio. Há caixa, e ela está **vazia**. Há caixa com um envelope, e dentro dele um papel em **branco**. Para o carteiro são três casos. Quem só olha de longe diz “não chegou nada” nos três, e às vezes o papel em branco era a resposta que você esperava.

```animacao
caixa-de-correio-php
```

## As três perguntas

```php perguntas.php
<?php

$casos = ['texto' => 'lírio', 'texto vazio' => '', 'zero' => 0, 'zero em texto' => '0', 'nada' => null, 'lista vazia' => []];

echo "                isset   empty   === null\n";
foreach ($casos as $nome => $valor) {
    echo mb_str_pad($nome, 16),
        mb_str_pad(isset($valor) ? 'sim' : 'não', 8),
        mb_str_pad(empty($valor) ? 'sim' : 'não', 8),
        $valor === null ? 'sim' : 'não',
        "\n";
}
```

Rodando com `php perguntas.php`:

```text saída
                isset   empty   === null
texto           sim     não     não
texto vazio     sim     sim     não
zero            sim     sim     não
zero em texto   sim     sim     não
nada            não     sim     sim
lista vazia     sim     sim     não
```

Olhe a coluna `empty`: quase tudo é “vazio”. Olhe a linha do **zero**.

## A pegadinha do zero

O cliente informa quantos cartões quer:

```php cartoes.php
<?php

$pedido = ['flores' => 12, 'cartoes' => '0'];

if (empty($pedido['cartoes'])) {
    echo "Você esqueceu de informar os cartões!\n";
}

if (!isset($pedido['cartoes'])) {
    echo "Faltou mesmo.\n";
} else {
    echo "Cartões: {$pedido['cartoes']}\n";
}
```

Rodando com `php cartoes.php`:

```text saída
Você esqueceu de informar os cartões!
Cartões: 0
```

A pessoa **respondeu** zero, e levou bronca. `empty` não sabe a diferença entre “zero” e “não respondeu”. Quando zero for uma resposta possível, use `isset`.

## Por que os dois não dão aviso

Ler uma chave que não existe dá `Undefined array key`. Mas `isset` e `empty` foram feitos para **perguntar**, e perguntam em silêncio, mesmo com vários níveis:

```php fundo.php
<?php

$pedido = ['cliente' => ['nome' => 'Marta']];

var_dump(isset($pedido['cliente']['endereco']['rua']));
```

Rodando com `php fundo.php`:

```text saída
bool(false)
```

Nem `endereco` nem `rua` existem, e não houve aviso.

## Qual usar

| Você quer saber | Use |
| --- | --- |
| Veio essa informação? | `isset($x)` |
| É exatamente nada? | `$x === null` |
| O texto está em branco? | `trim($x) === ''` |
| A lista não tem nada? | `$lista === []` |
| Um valor, ou um padrão | `$x ?? 'padrão'` |

Repare que `empty` nem apareceu. Ele é curto, mas esconde cinco perguntas em uma. Diga a pergunta certa, e quem lê entende.

- [ ] Onde zero é resposta, não uso `empty`
- [ ] Sei a diferença entre `''` e `null`

> [!nao] Chave que existe e vale `null`
>
> Para `isset`, ela “não existe”. Se a diferença importa, use `array_key_exists('chave', $lista)`, que só olha a etiqueta.

> [!atencao] `null` para tudo
>
> Devolver `null` quando não achou, quando deu erro e quando não tem permissão deixa quem chamou sem saber o que houve. Cada caso merece a sua resposta.
