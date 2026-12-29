> [!definicao]
>
> Um **genérico** é um tipo com uma lacuna: “lista **de** alguma coisa”. O PHP não tem genéricos na linguagem. Você os escreve no **PHPDoc**, o comentário `/** */`, e quem confere é a análise estática.

> [!analogia] A etiqueta da caixa
>
> No depósito há dez caixas iguais. “Caixa” é tudo o que dá para dizer olhando de longe. O Téo cola etiquetas: “caixa **de** fitas”, “caixa **de** vasos nº 3”. A caixa não mudou, e nada impede alguém de jogar uma tesoura na de fitas. Mas agora o conferente, ao passar, **percebe**.

```animacao
etiqueta-da-caixa-php
```

## “array” diz pouco

```php
function total(array $itens): int
```

Itens são números? Objetos? Há chaves? Quem chama tem de abrir a função para saber.

## As quatro formas que resolvem quase tudo

```php src/Venda.php
<?php
declare(strict_types=1);

namespace Floricultura;

final class Venda
{
    /**
     * @param list<int> $precos
     */
    public function somar(array $precos): int
    {
        return array_sum($precos);
    }

    /**
     * @return array<string, int> flor => quantidade
     */
    public function estoque(): array
    {
        return ['rosa' => 30, 'lirio' => 8];
    }

    /**
     * @param array{cliente: string, itens: list<int>, cupom?: string} $pedido
     */
    public function recibo(array $pedido): string
    {
        return $pedido['cliente'] . ': ' . $this->somar($pedido['itens']);
    }
}
```

| Escrita | Lê-se |
| --- | --- |
| `list<int>` | Lista em ordem, de inteiros |
| `array<string, int>` | De texto para inteiro |
| `array{cliente: string}` | Tem exatamente este campo |
| `cupom?: string` | Este pode faltar |

Agora uso duas vezes errado e uma certo:

```php src/uso.php
<?php
declare(strict_types=1);

namespace Floricultura;

$venda = new Venda();

echo $venda->somar(['rosa', 'lirio']);
echo $venda->recibo(['clinete' => 'Marta', 'itens' => [550]]);
echo $venda->recibo(['cliente' => 'Marta', 'itens' => [550]]);
```

```text saída
 ------ -------------------------------------------
  Line   uso.php
 ------ -------------------------------------------
  8      Parameter #1 $precos of method Floricultura\Venda::somar() expects
         list<int>, array{'rosa', 'lirio'} given.
  9      Parameter #1 $pedido of method Floricultura\Venda::recibo() expects
         array{cliente: string, itens: list<int>, cupom?: string},
         array{clinete: 'Marta', itens: array{550}} given.
 ------ -------------------------------------------
 [ERROR] Found 2 errors
```

O `clinete` escrito errado foi encontrado **sem rodar**. Sem o comentário, seria um campo vazio no recibo.

## Uma lacuna para preencher

Uma caixa que serve para qualquer coisa, sem perder o tipo do que se guardou:

```php src/Colecao.php
<?php
declare(strict_types=1);

namespace Floricultura;

/**
 * @template T
 */
final class Colecao
{
    /** @var list<T> */
    private array $itens = [];

    /** @param T $item */
    public function guardar(mixed $item): void
    {
        $this->itens[] = $item;
    }

    /** @return T|null */
    public function primeiro(): mixed
    {
        return $this->itens[0] ?? null;
    }
}
```

`@template T` quer dizer “há um tipo, que chamarei de T, e quem usar dirá qual é”.

```php src/caixa.php
<?php
declare(strict_types=1);

namespace Floricultura;

/** @var Colecao<string> $nomes */
$nomes = new Colecao();

$nomes->guardar('rosa');
$nomes->guardar(42);
```

Rodando com `php src/caixa.php`:

```text saída
 ------ -------------------------------------------
  Line   caixa.php
 ------ -------------------------------------------
  10     Parameter #1 $item of method
         Floricultura\Colecao<string>::guardar() expects string, int given.
 ------ -------------------------------------------
 [ERROR] Found 1 error
```

## A função que devolve o que você pediu

```php
/**
 * @template T of object
 * @param class-string<T> $classe
 * @return T
 */
public function buscar(string $classe): object
```

`class-string<T>` é “o nome de uma classe”. Quem escreve `$caixa->buscar(Pedido::class)` recebe um `Pedido`, e o editor já sugere os métodos certos. É assim que os contêineres dos frameworks são anotados.

## O PHP não confere nada disso

```php solto.php
<?php
declare(strict_types=1);

/** @param list<int> $precos */
function quantos(array $precos): int
{
    return count($precos);
}

echo quantos(['rosa', 'lírio', 'cravo']), "\n";
```

Rodando com `php solto.php`:

```text saída
3
```

Rodou sem reclamar. A etiqueta só vale se houver **conferente**: rode a análise em todo envio.

## Quando parar

- [ ] Todo `array` que entra ou sai de um método público diz o que carrega.
- [ ] Ficha com mais de três campos vira **classe**, e não `array{...}` gigante.
- [ ] Uso `@template` em coleções e contêineres, e não em tudo.
- [ ] Não repito no comentário o que a assinatura já diz.

> [!nao] Um dia na linguagem?
>
> Já se discutiu muito. Conferir isso com o programa rodando custa caro, e até o PHP 8.6 a comunidade ficou com o comentário e as ferramentas. Funciona bem, e bibliotecas grandes já vêm anotadas.

> [!atencao] Lembre assim
>
> A etiqueta diz “caixa de quê”. O conferente é quem lê.
