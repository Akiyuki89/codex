> [!definicao]
>
> Uma **exceção própria** é uma classe sua que herda de `Exception` (ou de uma filha dela). O **nome** diz o que houve, e as **propriedades** levam os dados do problema.

> [!analogia] As etiquetas do problema
>
> Na mesa do Nino há uma caixa de papéis escritos “deu problema”. Para saber o que fazer, ele tem de ler um por um. O Téo trocou por etiquetas de **cores**: vermelha é “sem estoque”, amarela é “endereço errado”. Bate o olho e já sabe a quem entregar. E na vermelha há dois campos: **qual flor** e **quantas faltam**.

```animacao
etiquetas-do-problema-php
```

## Procurar no texto dá errado

```php
} catch (RuntimeException $e) {
    if (str_contains($e->getMessage(), 'estoque')) {
        // oferecer outra flor
    }
}
```

Alguém corrige a frase para “produto esgotado”, e a oferta some sem aviso. Texto é para gente. Programa decide por **tipo**.

## Uma classe com nome

```php semestoque.php
<?php
declare(strict_types=1);

final class SemEstoque extends DomainException
{
    public function __construct(
        public readonly string $flor,
        public readonly int $pedidas,
        public readonly int $disponiveis,
    ) {
        parent::__construct("Sem estoque de $flor: pediram $pedidas, há $disponiveis");
    }

    public function faltam(): int
    {
        return $this->pedidas - $this->disponiveis;
    }
}

function separar(string $flor, int $quantas): void
{
    $estoque = ['rosa' => 30, 'lirio' => 8];

    if ($quantas > $estoque[$flor]) {
        throw new SemEstoque($flor, $quantas, $estoque[$flor]);
    }
}

try {
    separar('lirio', 20);
} catch (SemEstoque $e) {
    echo "Temos só {$e->disponiveis}. ";
    echo "Quer completar com {$e->faltam()} de outra flor?\n";
    echo '[registro] ', $e->getMessage(), "\n";
}
```

Rodando com `php semestoque.php`:

```text saída
Temos só 8. Quer completar com 12 de outra flor?
[registro] Sem estoque de lirio: pediram 20, há 8
```

`parent::__construct` chama o construtor da mãe, que guarda a mensagem. Quem pega tem os **números**, e monta a frase que quiser. A mensagem fica para o registro.

## Uma mãe para a família

```php familia.php
<?php
declare(strict_types=1);

abstract class ErroDePedido extends DomainException {}

final class PedidoNaoEncontrado extends ErroDePedido
{
    public static function comNumero(int $numero): self
    {
        return new self("Pedido $numero não existe");
    }
}

final class PedidoJaEnviado extends ErroDePedido
{
    public static function comNumero(int $numero): self
    {
        return new self("Pedido $numero já saiu para entrega");
    }
}

function cancelar(int $numero): string
{
    return match ($numero) {
        1042 => 'Pedido 1042 cancelado',
        1043 => throw PedidoJaEnviado::comNumero($numero),
        default => throw PedidoNaoEncontrado::comNumero($numero),
    };
}

foreach ([1042, 1043, 9999] as $numero) {
    try {
        echo cancelar($numero), "\n";
    } catch (PedidoJaEnviado $e) {
        echo $e->getMessage(), ". Fale com a Dora.\n";
    } catch (ErroDePedido $e) {
        echo $e->getMessage(), "\n";
    }
}
```

Rodando com `php familia.php`:

```text saída
Pedido 1042 cancelado
Pedido 1043 já saiu para entrega. Fale com a Dora.
Pedido 9999 não existe
```

- Quem precisa de cuidado especial pega a **filha**.
- Quem quer tratar tudo igual pega a **mãe**.
- O método `comNumero` monta a frase em um lugar só. É um construtor com nome.

## Marcar com interface

Às vezes interessa o que fazer com a exceção, venha de onde vier:

```php
interface MostrarAoCliente {}

final class SemEstoque extends DomainException implements MostrarAoCliente {}
```

A página pode pegar `MostrarAoCliente` e exibir a mensagem. Todo o resto vira “algo deu errado”. É uma boa forma de não vazar detalhe interno.

## Quantas criar

| Crie quando | Não crie quando |
| --- | --- |
| Alguém vai tratar diferente | Ninguém vai pegar pelo nome |
| Há dados para levar | Só mudaria o texto |
| É uma regra do negócio com nome | O PHP já tem uma que serve |

Um projeto pequeno vive bem com meia dúzia. Cem exceções que ninguém distingue são cem arquivos a mais.

## O nome

Diga **o problema**, com as palavras da floricultura: `SemEstoque`, `PagamentoRecusado`. Muitos projetos terminam o nome em `Exception`; os dois jeitos são comuns. Escolha um e siga.

## O que fica

- [ ] Nenhum `if` procura palavras na mensagem.
- [ ] A exceção leva os dados do problema.
- [ ] As classes finais são `final`.
- [ ] Só criei as que alguém trata de um jeito próprio.

> [!nao] Herdar de quem?
>
> Regra do negócio que não deixa: `DomainException`. Falha de fora, como rede e disco: `RuntimeException`. Evite herdar de `Error`: esse ramo é dos defeitos do código.

> [!atencao] Lembre assim
>
> A cor da etiqueta diz o problema. Os campos dizem os detalhes. Ninguém precisa ler o bilhete inteiro.
