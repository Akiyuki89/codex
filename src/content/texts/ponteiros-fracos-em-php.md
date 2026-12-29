> [!definicao]
>
> Uma **referência fraca** aponta para um objeto sem contar como dono. Quando o último dono de verdade solta o objeto, ele some, mesmo que haja referências fracas para ele. No PHP são duas classes: `WeakReference`, para um objeto, e `WeakMap`, uma tabela em que a chave é um objeto.

> [!analogia] O endereço na agenda
>
> Você anotou na agenda o endereço de um amigo. A anotação ajuda a encontrá-lo, mas **não o obriga a morar lá**. Se ele se mudar, a casa fica livre. Já quem tem a escritura mantém a casa ocupada. Agenda é referência fraca; escritura é a comum.

```animacao
endereco-na-agenda-php
```

## O problema

O Téo quer guardar o resultado de um cálculo demorado sobre cada pedido. A ideia comum é um array, usando o número interno do objeto como chave:

```php vaza.php
<?php

final class Pedido
{
    public function __construct(public string $foto) {}
}

final class Frete
{
    private array $prontos = [];

    public function de(Pedido $pedido): int
    {
        return ($this->prontos[spl_object_id($pedido)] ??= [$pedido, 1500])[1];
    }

    public function guardados(): int
    {
        return count($this->prontos);
    }
}

$frete = new Frete();

for ($i = 0; $i < 1000; $i++) {
    $pedido = new Pedido(str_repeat('x', 10_000));
    $frete->de($pedido);
}

unset($pedido);

printf("%d guardados, %.1f MB\n", $frete->guardados(), memory_get_usage() / 1024 / 1024);
```

Rodando com `php vaza.php`:

```text saída
1000 guardados, 12.4 MB
```

Mil pedidos já terminaram, e nenhum saiu da memória: o array segura todos. Em um processo que atende o dia inteiro, isso cresce até derrubar tudo.

:::nota
Guardar só o número, sem o pedido, parece resolver e cria um erro pior. O PHP **reaproveita** o número de um objeto que morreu, e o pedido novo receberia o frete do antigo.
:::

## Com WeakMap

```php fraco.php
<?php

final class Pedido
{
    public function __construct(public string $foto) {}
}

final class Frete
{
    /** @var WeakMap<Pedido, int> */
    private WeakMap $prontos;

    public function __construct()
    {
        $this->prontos = new WeakMap();
    }

    public function de(Pedido $pedido): int
    {
        return $this->prontos[$pedido] ??= 1500;
    }

    public function guardados(): int
    {
        return count($this->prontos);
    }
}

$frete = new Frete();

for ($i = 0; $i < 1000; $i++) {
    $pedido = new Pedido(str_repeat('x', 10_000));
    $frete->de($pedido);
}

printf("com o último ainda em uso: %d\n", $frete->guardados());

unset($pedido);

printf("%d guardados, %.1f MB\n", $frete->guardados(), memory_get_usage() / 1024 / 1024);
```

Rodando com `php fraco.php`:

```text saída
com o último ainda em uso: 1
0 guardados, 0.4 MB
```

A chave é o próprio objeto. Quando o pedido deixa de ser usado, a linha dele **desaparece da tabela**, sem ninguém limpar.

## Um objeto só

`WeakReference` serve para lembrar de um único objeto:

```php um.php
<?php

$vitrine = new ArrayObject(['rosa', 'lírio']);
$lembranca = WeakReference::create($vitrine);

var_dump($lembranca->get() === $vitrine);

unset($vitrine);

var_dump($lembranca->get());
```

Rodando com `php um.php`:

```text saída
bool(true)
NULL
```

`get()` devolve o objeto ou `null`. Quem usa **precisa** tratar o `null`, porque o objeto pode ter ido embora.

## Quando usar

| Situação | Use |
| --- | --- |
| Anotar algo sobre um objeto que é de outra pessoa | `WeakMap` |
| Avisar ouvintes sem impedir que eles sumam | `WeakMap` ou `WeakReference` |
| Guardar algo entre uma visita e outra | Redis ou APCu, porque os objetos morrem no fim da visita |
| O valor pode morar no próprio objeto | uma propriedade, que é mais simples |

Uma armadilha: se o **valor** guardado no `WeakMap` aponta de volta para a chave, os dois formam um círculo. O coletor de lixo do PHP resolve esse caso, mas só quando ele passa, e não na hora.

> [!nao] Você já usa sem saber
>
> Ferramentas de testes, de banco e de rastreamento guardam anotações sobre os seus objetos em `WeakMap`. É o que permite que um processo longo use essas bibliotecas sem inchar.

> [!atencao] O que fica
>
> Referência comum segura o objeto, e a fraca só aponta. Para anotar algo sobre objetos alheios em um processo longo, `WeakMap`.
