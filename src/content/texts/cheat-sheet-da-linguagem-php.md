> [!definicao]
>
> Uma página para **consultar**, e não para aprender. Os exemplos rodaram no PHP 8.6. Quando um recurso chegou há pouco, a versão aparece ao lado. Cada bloco leva ao artigo que explica com calma.

> [!analogia] A tabela no avental
>
> O florista sabe fazer buquê há dez anos. Mesmo assim, no avental há um cartão: rosa bebe tanto, lírio dura tantos dias, corte na diagonal. Com a loja cheia, ele **bate o olho e segue**. Quem começou ontem não aprende pelo cartão: aprende fazendo ao lado dele.

```animacao
tabela-no-avental-php
```

## O básico

```php basico.php
<?php

declare(strict_types=1);

const TAXA = 10;                                  // constante

$flor = 'rosa';                                   // string
$centavos = 6_50;                                 // int; o _ só ajuda a ler
$peso = 1.5;                                      // float: nunca para dinheiro
$aberta = true;                                   // bool
$cliente = null;                                  // sem valor

echo "$flor custa $centavos, {$cliente?->nome}\n";
echo 7 / 2, ' ', intdiv(7, 2), ' ', 7 % 2, ' ', 2 ** 3, "\n";
echo $cliente ?? 'balcão', ' ', $aberta ? 'aberta' : 'fechada', "\n";
var_dump('1' == 1, '1' === 1, 0 == 'a');
echo 3 <=> 5, ' ', get_debug_type($peso), "\n";
```

Rodando com `php basico.php`:

```text saída
rosa custa 650, 
3.5 3 1 8
balcão aberta
bool(true)
bool(false)
bool(false)
-1 float
```

Aspas duplas trocam `$flor` pelo valor; aspas simples, não.

Mais: [variáveis](/conceitos/variaveis-em-php), [tipos](/conceitos/tipos-do-php), [igualdade](/conceitos/igualdade-no-php), [`??`](/conceitos/coalescencia-nula-em-php), [tipos estritos](/conceitos/declare-strict-types).

## O que conta como falso

`false`, `null`, `0`, `0.0`, `''`, `'0'` e `[]`. Todo o resto é verdadeiro, inclusive `'0.0'`, `' '` e `'false'`.

| | `isset($x)` | `empty($x)` | `$x === null` |
| --- | --- | --- | --- |
| não existe | `false` | `true` | avisa |
| `null` | `false` | `true` | `true` |
| `0`, `''` ou `'0'` | `true` | `true` | `false` |
| `'rosa'` | `true` | `false` | `false` |

Mais: [null, isset e empty](/conceitos/null-isset-e-empty).

## Decidir e repetir

```php fluxo.php
<?php

$baldes = 3;

$situacao = match (true) {                        // compara com ===, e devolve valor
    $baldes === 0 => 'acabou',
    $baldes < 5 => 'pouco',
    default => 'tem',
};
echo $situacao, "\n";

if ($baldes > 10) {
    echo "muito\n";
} elseif ($baldes > 2) {
    echo "dá para hoje\n";
} else {
    echo "comprar\n";
}

foreach (['rosa' => 650, 'cravo' => 320] as $nome => $preco) {
    if ($preco < 400) {
        continue;                                 // pula este
    }
    echo "$nome: $preco\n";
}

for ($i = 1; $i <= 3; $i++) {
    echo $i;
}
while ($baldes > 0) {
    $baldes--;
}
echo " sobrou $baldes\n";
```

Rodando com `php fluxo.php`:

```text saída
pouco
dá para hoje
rosa: 650
123 sobrou 0
```

Mais: [`match`](/conceitos/match-em-php), [`foreach`](/conceitos/foreach-em-php), [`break` e `continue`](/conceitos/break-e-continue-em-php).

## Funções

```php funcoes.php
<?php

declare(strict_types=1);

function total(int $preco, int $quantos = 1, int ...$extras): int
{
    return $preco * $quantos + array_sum($extras);
}

echo total(650), ' ', total(650, 2, 100, 50), ' ', total(quantos: 3, preco: 320), "\n";

$desconto = 50;
$comDesconto = fn (int $v): int => $v - $desconto;          // enxerga $desconto
$guarda = function (int $v) use (&$desconto): void {        // use, e & para alterar
    $desconto = $v;
};
$guarda(100);
echo $comDesconto(650), ' ', $desconto, "\n";

$maiuscula = strtoupper(...);                               // a função como valor
echo '  rosa ' |> trim(...) |> $maiuscula, "\n";            // 8.5

function talvez(?string $nome, int|string $codigo): string  // aceita null; aceita dois tipos
{
    return ($nome ?? 'sem nome') . " #$codigo";
}
echo talvez(null, 71), "\n";
```

Rodando com `php funcoes.php`:

```text saída
650 1450 960
600 100
ROSA
sem nome #71
```

A função de seta **copiou** o desconto quando nasceu: por isso deu 600, e não 550.

Mais: [argumentos nomeados](/conceitos/valores-padrao-e-argumentos-nomeados-em-php), [closures](/conceitos/closures-em-php), [setas](/conceitos/funcoes-de-seta-em-php), [pipe](/conceitos/operador-pipe-em-php).

## Classes

```php classes.php
<?php

declare(strict_types=1);

enum Situacao: string
{
    case Aberto = 'aberto';
    case Entregue = 'entregue';

    public function fim(): bool
    {
        return $this === self::Entregue;
    }
}

interface TemPreco
{
    public function centavos(): int;
}

final readonly class Item implements TemPreco
{
    public function __construct(public string $flor, private int $preco, public int $quantos = 1)
    {
        $quantos > 0 || throw new InvalidArgumentException('quantidade precisa ser positiva');
    }

    public function centavos(): int
    {
        return $this->preco * $this->quantos;
    }

    public function levando(int $quantos): self
    {
        return clone($this, ['quantos' => $quantos]);            // 8.5: cópia com mudança
    }
}

final class Pedido
{
    public private(set) Situacao $situacao = Situacao::Aberto;   // 8.4: ler sim, mudar não
    /** @var list<TemPreco> */
    private array $itens = [];

    public int $total {                                          // 8.4: calculada
        get => array_sum(array_map(fn (TemPreco $i) => $i->centavos(), $this->itens));
    }

    public static function com(TemPreco ...$itens): static
    {
        $p = new static();
        $p->itens = $itens;

        return $p;
    }

    public function entregar(): void
    {
        $this->situacao = Situacao::Entregue;
    }
}

$rosa = new Item('rosa', 650, 2);
$pedido = Pedido::com($rosa, $rosa->levando(1));
$pedido->entregar();

echo $pedido->total, ' ', $pedido->situacao->value, ' ', var_export($pedido->situacao->fim(), true), "\n";
echo Situacao::from('aberto')->name, ' ', Situacao::tryFrom('sumiu')?->name ?? 'desconhecida', "\n";

try {
    new Item('cravo', 320, 0);
} catch (InvalidArgumentException $e) {
    echo get_class($e), ': ', $e->getMessage(), "\n";
} finally {
    echo "sempre passa aqui\n";
}
```

Rodando com `php classes.php`:

```text saída
1950 entregue true
Aberto desconhecida
InvalidArgumentException: quantidade precisa ser positiva
sempre passa aqui
```

| Palavra | Quer dizer |
| --- | --- |
| `public`, `protected`, `private` | todos; a classe e as filhas; só a classe |
| `readonly` | recebe valor uma vez |
| `final` | ninguém herda, ou ninguém reescreve |
| `abstract` | incompleta: precisa de uma filha |
| `static` | da classe, e não de cada objeto |
| `self`, `static` | esta classe; a classe que foi chamada |
| `trait` | trecho de código colado em várias classes |

Mais: [construtor](/conceitos/construtor-em-php), [enums](/conceitos/enums-em-php), [property hooks](/conceitos/property-hooks-em-php), [readonly](/conceitos/readonly-em-php), [exceções](/conceitos/try-catch-e-finally-em-php).

## Web e banco em dez linhas

```php web.php
<?php

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);        // null: não veio; false: inválido

if (! $id) {
    http_response_code(422);
    exit('id inválido');
}

$banco = new PDO('sqlite::memory:');
$banco->exec("CREATE TABLE flores (id INTEGER, nome TEXT); INSERT INTO flores VALUES (1, '<b>Rosa</b>')");
$consulta = $banco->prepare('SELECT nome FROM flores WHERE id = ?');
$consulta->execute([$id]);

echo htmlspecialchars($consulta->fetchColumn() ?: 'não achei');
```

Rodando com `php web.php`:

```text saída
&lt;b&gt;Rosa&lt;/b&gt;
id inválido (422)
não achei
```

Três hábitos que valem por um curso de segurança: validar na entrada, `prepare` com `?` e `htmlspecialchars` na saída.

Mais: [validar](/conceitos/validar-e-filtrar-em-php), [PDO](/conceitos/conectar-com-pdo), [escapar](/conceitos/escapar-a-saida-contra-xss).

## O que chegou em cada versão

| Versão | Marca |
| --- | --- |
| 8.0 | `match`, argumentos nomeados, `?->`, união de tipos, construtor curto, atributos |
| 8.1 | `enum`, `readonly`, `f(...)`, `never`, Fibers |
| 8.2 | classe `readonly`, `true`, `false` e `null` como tipos |
| 8.3 | constantes com tipo, `#[\Override]`, `json_validate` |
| 8.4 | *property hooks*, `private(set)`, `array_find`, `new X()->y()` sem parênteses |
| 8.5 | pipe, `clone` com mudanças, `array_first`, `#[\NoDiscard]` |
| 8.6 | aplicação parcial com `?`, `clamp()`, sessão segura por padrão |

> [!nao] Na dúvida, pergunte ao PHP
>
> `php -r 'var_dump(...)'` responde em um segundo. `php --rf array_slice` mostra os parâmetros de uma função, e `php --rc DateTimeImmutable`, os métodos de uma classe.

> [!atencao] O que fica
>
> Tipos estritos, três iguais, `match`, `readonly` e `enum`. O cartão lembra a forma; o motivo está nos links.
