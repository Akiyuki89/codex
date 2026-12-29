> [!definicao]
>
> Uma **factory**, ou fábrica, é um método ou classe que cria objetos no lugar do `new`, quando criar exige alguma decisão. Um **builder**, ou montador, junta as partes em vários passos e entrega o objeto pronto no fim.

> [!analogia] A lanchonete de montar
>
> “Um número 4, por favor.” Vem pronto: a **fábrica** sabe o que é um 4. Já no balcão de montar, você vai dizendo: pão integral, frango, sem cebola, molho à parte. No fim, diz “**pode fechar**”, e só então existe um sanduíche. Se faltou o recheio, a moça avisa antes de embrulhar.

```animacao
lanchonete-de-montar-php
```

## Construtor com nome

O PHP permite um construtor só. Métodos estáticos dão nome aos vários jeitos de criar:

```php dinheiro.php
<?php

final readonly class Dinheiro
{
    private function __construct(public int $centavos)
    {
        $centavos >= 0 ?: throw new InvalidArgumentException('Dinheiro não pode ser negativo');
    }

    public static function centavos(int $centavos): self
    {
        return new self($centavos);
    }

    public static function digitado(string $texto): self
    {
        preg_match('/^(\d+)(?:,(\d{2}))?$/', trim($texto), $m) ?: throw new InvalidArgumentException("Não entendi: $texto");

        return new self((int) $m[1] * 100 + (int) ($m[2] ?? 0));
    }

    public static function zero(): self
    {
        return new self(0);
    }
}

echo Dinheiro::digitado('5,50')->centavos, ' ', Dinheiro::digitado('12')->centavos, "\n";

try {
    Dinheiro::digitado('5.5O');
} catch (InvalidArgumentException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php dinheiro.php`:

```text saída
550 1200
Não entendi: 5.5O
```

O construtor é privado, e nenhum caminho cria um `Dinheiro` inválido.

## A fábrica que escolhe

Quem lê os pedidos não quer saber se o arquivo é CSV ou JSON:

```php leitores.php
<?php

interface LeitorDePedidos
{
    /** @return list<array{flor: string, quantidade: int}> */
    public function ler(string $conteudo): array;
}

final class LeitorCsv implements LeitorDePedidos
{
    public function ler(string $conteudo): array
    {
        return array_map(function (string $linha): array {
            [$flor, $quantidade] = str_getcsv($linha, ';', escape: '');

            return ['flor' => $flor, 'quantidade' => (int) $quantidade];
        }, explode("\n", trim($conteudo)));
    }
}

final class LeitorJson implements LeitorDePedidos
{
    public function ler(string $conteudo): array
    {
        return json_decode($conteudo, true, flags: JSON_THROW_ON_ERROR);
    }
}

final class FabricaDeLeitores
{
    public function para(string $arquivo): LeitorDePedidos
    {
        return match (strtolower(pathinfo($arquivo, PATHINFO_EXTENSION))) {
            'csv' => new LeitorCsv(),
            'json' => new LeitorJson(),
            default => throw new InvalidArgumentException("Não sei ler $arquivo"),
        };
    }
}

$fabrica = new FabricaDeLeitores();

echo $fabrica->para('sexta.csv')->ler("rosa;12\ncravo;3")[0]['quantidade'], "\n";
echo $fabrica->para('SEXTA.JSON')->ler('[{"flor":"rosa","quantidade":7}]')[0]['quantidade'], "\n";
```

Rodando com `php leitores.php`:

```text saída
12
7
```

A decisão está em um lugar. O resto do sistema só conhece `LeitorDePedidos`.

## O builder

Em Java, ele existe em todo canto porque lá não há parâmetro com nome. Em PHP, isto já resolve:

```php
new Cartao(texto: 'Feliz aniversário', cor: 'azul', envelope: true);
```

O builder vale quando a montagem tem **passos**, com decisões no meio:

```php montar.php
<?php

final readonly class Buque
{
    /** @param non-empty-list<string> $flores */
    public function __construct(public array $flores, public ?string $recado, public bool $paraPresente) {}
}

final class MontadorDeBuque
{
    /** @var list<string> */
    private array $flores = [];

    private ?string $recado = null;

    public function com(int $quantas, string $flor): self
    {
        array_push($this->flores, ...array_fill(0, $quantas, $flor));

        return $this;
    }

    public function dizendo(string $recado): self
    {
        $this->recado = $recado;

        return $this;
    }

    public function fechar(): Buque
    {
        $this->flores !== [] ?: throw new LogicException('Um buquê precisa de flores');

        return new Buque($this->flores, $this->recado, paraPresente: $this->recado !== null);
    }
}

$buque = (new MontadorDeBuque())->com(6, 'rosa')->com(3, 'lírio')->dizendo('Para a mãe')->fechar();

echo count($buque->flores), ' flores, ', $buque->paraPresente ? 'para presente' : 'simples', "\n";

try {
    (new MontadorDeBuque())->dizendo('Oi')->fechar();
} catch (LogicException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php montar.php`:

```text saída
9 flores, para presente
Um buquê precisa de flores
```

O montador muda a cada passo. O `Buque`, no fim, é imutável e válido. Você já usa um todo dia: o construtor de consultas do banco.

## Nos testes

É onde mais rende. O teste diz só o que importa, e o resto tem um padrão:

```php
$pedido = umPedido()->daMarta()->entregue()->fechar();
```

As *factories* do Laravel são exatamente isso.

## Qual

| Situação | Use |
| --- | --- |
| Tudo já está na mão | `new` |
| Vários jeitos de criar a mesma coisa | Construtor com nome |
| A classe depende de uma escolha | Fábrica |
| Montagem em passos, com regras no fim | Builder |

Não comece pela fábrica. `new` é ótimo. Uma `FabricaDeX` que só faz `return new X()` é papel de embrulho.

## O que fica

- [ ] Nenhum caminho cria um objeto inválido.
- [ ] A escolha da classe está em um lugar.
- [ ] Usei parâmetros nomeados antes de pensar em builder.
- [ ] Os testes têm um jeito curto de criar cenários.

> [!nao] `static` não era ruim?
>
> Ruim é `static` que guarda estado ou esconde um serviço. Um construtor com nome não faz nenhum dos dois: recebe valores e devolve um objeto novo.

> [!atencao] Lembre assim
>
> Número 4, ou monte o seu. E só existe sanduíche depois do “pode fechar”.
