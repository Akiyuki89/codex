> [!definicao]
>
> `$x ?? $y` quer dizer: **use `$x`; se ele não existir ou for `null`, use `$y`**. É o jeito curto de dar um valor padrão.

> [!analogia] Se não houver, traga outra
>
> A Marta pede: “quero lírios. **Se não tiver**, pode ser rosa. E, se não tiver rosa, o que chegou hoje”. O Seu Nino vai na ordem e para no primeiro que existe. Ele não volta com as mãos vazias dizendo “não havia lírio”. O pedido dela já trazia a saída.

```animacao
se-nao-houver-php
```

## Valor padrão

```php cartao.php
<?php

$pedido = ['flor' => 'lírio', 'cartao' => null];

echo $pedido['flor'] ?? 'rosa', "\n";
echo $pedido['cor'] ?? 'branca', "\n";
echo $pedido['cartao'] ?? 'sem cartão', "\n";
```

Rodando com `php cartao.php`:

```text saída
lírio
branca
sem cartão
```

A chave `cor` nem existe, e **não houve aviso**. O `??` pergunta em silêncio, como o `isset`. É o mesmo que escrever `isset($pedido['cor']) ? $pedido['cor'] : 'branca'`, sem repetir.

## Em fila

```php fila.php
<?php

$digitado = null;
$cadastro = null;
$padrao = 'São Paulo';

echo $digitado ?? $cadastro ?? $padrao, "\n";
```

Rodando com `php fila.php`:

```text saída
São Paulo
```

O primeiro que não for `null` ganha.

## Guardar só se estiver vazio: ??=

```php guarda.php
<?php

$opcoes = ['cor' => 'azul'];

$opcoes['cor'] ??= 'branca';
$opcoes['fita'] ??= 'dourada';

echo implode(', ', $opcoes), "\n";
```

Rodando com `php guarda.php`:

```text saída
azul, dourada
```

A cor já tinha valor e ficou. A fita não tinha e ganhou o padrão.

## O zero continua zero

```php zero.php
<?php

$pedido = ['cartoes' => 0, 'recado' => ''];

var_dump($pedido['cartoes'] ?? 1);
var_dump($pedido['cartoes'] ?: 1);
var_dump($pedido['recado'] ?? 'Parabéns');
```

Rodando com `php zero.php`:

```text saída
int(0)
int(1)
string(0) ""
```

`??` só olha para `null`. O cliente disse zero, e zero ficou. Já o `?:`, mais antigo, troca tudo o que conta como falso, e **mudou a resposta** do cliente. Na dúvida, `??`.

## O irmão: ?->

Quando você trabalhar com objetos, vai querer pedir algo a quem talvez não exista:

```php seguro.php
<?php

final class Endereco
{
    public function __construct(public string $rua) {}
}

final class Cliente
{
    public function __construct(public string $nome, public ?Endereco $endereco = null) {}
}

$marta = new Cliente('Marta', new Endereco('Rua das Acácias'));
$joao = new Cliente('João');

echo $marta->endereco?->rua ?? 'retira na loja', "\n";
echo $joao->endereco?->rua ?? 'retira na loja', "\n";
```

Rodando com `php seguro.php`:

```text saída
Rua das Acácias
retira na loja
```

`?->` quer dizer: “se há endereço, pegue a rua; se não, pare e responda `null`”. O `??` completa com o padrão.

- [ ] Todo dado opcional tem um padrão visível
- [ ] Não uso `?:` onde zero é resposta

> [!nao] Só funciona com o que pode faltar
>
> `minhaFuncao() ?? 'x'` vale se a função pode devolver `null`. Mas o `??` não segura erros: se ela lançar uma exceção, a exceção passa direto.

> [!atencao] Esconder um defeito
>
> `$pedido['total'] ?? 0` em todo lugar “resolve” o aviso. Se o total é obrigatório, faltar é **erro**, e o cliente acabou de levar de graça. Padrão é para o que é opcional.
