> [!definicao]
>
> Um **objeto de valor** é um objeto pequeno que representa um valor do assunto, como um preço ou um e-mail. É conferido ao nascer, nunca muda, e dois com o mesmo conteúdo são equivalentes.

> [!analogia] A nota de cinquenta
>
> Você empresta uma nota de cinquenta e recebe **outra** de cinquenta. Ninguém reclama: não é a mesma nota, e vale o mesmo. Nota ninguém rasura para virar cem. E um papel escrito “50”, sem mais nada, não serve: cinquenta o quê? Reais? Rosas? A nota já traz a unidade, a conferência e o valor.

```animacao
nota-de-cinquenta-php
```

## O número solto

```php
function cobrar(int $valor, int $desconto, int $quantidade): void
```

Centavos ou reais? Porcentagem ou valor? Trocar dois `int` de lugar não dá erro nenhum.

## Dinheiro que sabe o que é

```php dinheiro.php
<?php
declare(strict_types=1);

final readonly class Dinheiro
{
    private function __construct(public int $centavos)
    {
        if ($centavos < 0) {
            throw new DomainException('dinheiro não pode ser negativo');
        }
    }

    public static function centavos(int $centavos): self
    {
        return new self($centavos);
    }

    public static function deTexto(string $texto): self
    {
        if (!preg_match('/^(\d+),(\d{2})$/', trim($texto), $p)) {
            throw new DomainException("não entendi o valor '$texto'");
        }

        return new self((int) $p[1] * 100 + (int) $p[2]);
    }

    public function mais(self $outro): self
    {
        return new self($this->centavos + $outro->centavos);
    }

    public function vezes(int $quantidade): self
    {
        return new self($this->centavos * $quantidade);
    }

    public function igual(self $outro): bool
    {
        return $this->centavos === $outro->centavos;
    }

    public function __toString(): string
    {
        return 'R$ ' . number_format($this->centavos / 100, 2, ',', '.');
    }
}

$rosa = Dinheiro::deTexto('5,50');
$total = $rosa->vezes(12)->mais(Dinheiro::centavos(350));

echo $total, "\n";
var_dump($rosa->igual(Dinheiro::centavos(550)));

try {
    Dinheiro::deTexto('cinco');
} catch (DomainException $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php dinheiro.php`:

```text saída
R$ 69,50
bool(true)
não entendi o valor 'cinco'
```

O construtor é `private`: só se cria pelos nomes `centavos` e `deTexto`, e ninguém mais se pergunta em que unidade está. A regra do negativo está em **um** lugar.

## Valor ou coisa?

| Valor | Coisa (entidade) |
| --- | --- |
| R$ 50, um e-mail, um período | Um cliente, um pedido |
| Igual se o **conteúdo** é igual | Igual se é o **mesmo**, pelo `id` |
| Não muda | Muda ao longo da vida |

Duas Martas são duas clientes. Duas notas de cinquenta são cinquenta e cinquenta.

## Outros que valem a pena

- `Email`: conferido uma vez, minúsculas arrumadas. Quem recebe um `Email` não confere de novo
- `Periodo`: começo antes do fim, e um método `contem($data)`
- `Cep`, `Cpf`: guardam só os números e sabem se mostrar com pontos
- `PedidoId`: impossível passar o `id` do cliente no lugar do `id` do pedido

- [ ] Não existe objeto de valor inválido
- [ ] Nenhum método altera o que está guardado

> [!nao] No banco
>
> Guarde só o conteúdo, `550` ou `marta@flores.example`, e recrie o objeto ao ler. O Laravel chama isso de *cast*, e o Doctrine, de *embeddable*.

> [!atencao] Embrulhar tudo
>
> `NomeDoMeio`, `Quantidade`, `Observacao`... Se não há regra nem confusão possível, um `string` resolve. Comece pelo que já deu problema: dinheiro.
