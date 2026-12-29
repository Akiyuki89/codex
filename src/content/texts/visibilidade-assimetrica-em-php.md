> [!definicao]
>
> **Visibilidade assimétrica** é ter uma regra para **ler** e outra para **escrever** a mesma propriedade. `public private(set)` quer dizer: qualquer um lê, só a classe altera.

> [!analogia] O relógio da estação
>
> O relógio grande da estação fica no alto, atrás de um vidro. Todos **olham** o quanto quiserem, sem pedir licença. Ninguém alcança os ponteiros. Quem acerta a hora tem a chave da portinha, por dentro. Seria absurdo ter de ir ao guichê **perguntar** as horas só porque não se pode mexer nele.

```animacao
relogio-da-estacao-php
```

## Antes: um método só para olhar

```php
private int $saldo = 100;

public function saldo(): int
{
    return $this->saldo;
}
```

Seis linhas para dizer “podem olhar”. Multiplique por dez propriedades.

## Agora

```php caixa.php
<?php
declare(strict_types=1);

final class Caixa
{
    public private(set) int $saldo = 100;

    public function receber(int $valor): void
    {
        $this->saldo += max(0, $valor);
    }
}

$caixa = new Caixa();
$caixa->receber(80);
echo $caixa->saldo, "\n";

try {
    $caixa->saldo = 0;
} catch (Error $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php caixa.php`:

```text saída
180
Cannot modify private(set) property Caixa::$saldo from global scope
```

Ler ficou direto, com a seta. Escrever de fora é recusado.

## No construtor

```php pedido.php
<?php
declare(strict_types=1);

final class Pedido
{
    public function __construct(
        public readonly int $id,
        public private(set) string $situacao = 'aberto',
    ) {}

    public function pagar(): void
    {
        if ($this->situacao !== 'aberto') {
            throw new DomainException("um pedido $this->situacao não pode ser pago");
        }
        $this->situacao = 'pago';
    }
}

$pedido = new Pedido(42);
$pedido->pagar();
echo "$pedido->id está $pedido->situacao\n";

try {
    $pedido->pagar();
} catch (DomainException $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php pedido.php`:

```text saída
42 está pago
um pedido pago não pode ser pago
```

Dois casos lado a lado: o `id` **nunca** muda, e a situação muda, mas só pelas portas certas.

## Qual usar

| Quero | Escrevo |
| --- | --- |
| Definir uma vez e nunca mais | `public readonly` |
| Mudar por dentro, ler por fora | `public private(set)` |
| Também as classes filhas mudarem | `public protected(set)` |
| Ninguém de fora nem vê | `private` |

O `public` pode ser omitido: `private(set) int $saldo` diz o mesmo.

## Um cuidado com arrays

`private(set)` impede também `$pedido->itens[] = 'x'` de fora. Mas, se a propriedade guarda um **objeto**, quem lê pode chamar os métodos dele, e mexer lá dentro. A proteção é da propriedade, e não do que ela aponta.

- [ ] Não tenho `getX()` que só devolve `$this->x`
- [ ] A propriedade tem tipo: é obrigatório aqui

> [!nao] Seu projeto é 8.3 ou anterior?
>
> Use o método de leitura, que continua certo. O `private(set)` dá erro de escrita nas versões antigas.

> [!atencao] Um setter público ao lado
>
> `public private(set)` com um `setSituacao($s)` que aceita qualquer coisa. A portinha está trancada, e a chave, pendurada nela.
