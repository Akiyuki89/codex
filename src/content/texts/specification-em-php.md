> [!definicao]
>
> Uma **specification**, ou especificação, é um objeto que responde se algo atende a uma regra: “este pedido pode ter frete grátis?”. Regras pequenas se juntam em regras maiores.

> [!analogia] A peneira do garimpeiro
>
> Uma peneira só deixa passar o que é menor que o furo. Outra separa pelo peso. O garimpeiro as **empilha** conforme o que procura. Quer outra coisa amanhã? Troca a pilha, e não fabrica peneira. E, quando a pedra não passa, dá para ver em **qual** delas ela ficou.

```animacao
peneiras-do-garimpeiro-php
```

## O `if` que cresce

```php
if ($pedido->total >= 15000 && $cliente->diasDeCadastro > 90 && ! $cliente->devendo
    && ($pedido->bairro === 'Centro' || $cliente->vip)) {
```

Esta condição está no carrinho. Uma cópia quase igual está no e-mail de promoção. Outra, no relatório. Ninguém sabe qual é a certa.

## Regras com nome

```php regra.php
<?php

/** @template T */
abstract class Regra
{
    /** @param T $x @return list<string> Os motivos da recusa. Vazio: atende. */
    abstract public function motivos(mixed $x): array;

    final public function atende(mixed $x): bool
    {
        return $this->motivos($x) === [];
    }

    final public function e(Regra $outra): Regra
    {
        return new RegraE($this, $outra);
    }

    final public function ou(Regra $outra): Regra
    {
        return new RegraOu($this, $outra);
    }
}

final class RegraE extends Regra
{
    public function __construct(private Regra $a, private Regra $b) {}

    public function motivos(mixed $x): array
    {
        return [...$this->a->motivos($x), ...$this->b->motivos($x)];
    }
}

final class RegraOu extends Regra
{
    public function __construct(private Regra $a, private Regra $b) {}

    public function motivos(mixed $x): array
    {
        $a = $this->a->motivos($x);
        $b = $this->b->motivos($x);

        return $a === [] || $b === [] ? [] : [implode(' e ', [...$a, ...$b])];
    }
}
```

```php frete.php
<?php

require 'regra.php';

final readonly class Pedido
{
    public function __construct(
        public int $centavos,
        public string $bairro,
        public bool $clienteVip = false,
        public bool $clienteDevendo = false,
    ) {}
}

final class CompraMinima extends Regra
{
    public function __construct(private int $centavos) {}

    public function motivos(mixed $x): array
    {
        $falta = $this->centavos - $x->centavos;

        return $falta <= 0 ? [] : ['faltam R$ ' . number_format($falta / 100, 2, ',', '.')];
    }
}

final class NoBairro extends Regra
{
    public function __construct(private string $bairro) {}

    public function motivos(mixed $x): array
    {
        return $x->bairro === $this->bairro ? [] : ["fora do {$this->bairro}"];
    }
}

final class ClienteVip extends Regra
{
    public function motivos(mixed $x): array
    {
        return $x->clienteVip ? [] : ['cliente comum'];
    }
}

final class SemDivida extends Regra
{
    public function motivos(mixed $x): array
    {
        return $x->clienteDevendo ? ['há uma conta em aberto'] : [];
    }
}

$freteGratis = (new CompraMinima(15000))
    ->e(new SemDivida())
    ->e((new NoBairro('Centro'))->ou(new ClienteVip()));

foreach ([
    'Marta' => new Pedido(16000, 'Lapa', clienteVip: true),
    'João' => new Pedido(16000, 'Lapa'),
    'Bia' => new Pedido(12500, 'Centro', clienteDevendo: true),
] as $quem => $pedido) {
    echo str_pad($quem, 6), $freteGratis->atende($pedido) ? 'frete grátis' : implode('; ', $freteGratis->motivos($pedido)), "\n";
}
```

Rodando com `php frete.php`:

```text saída
Marta frete grátis
João fora do Centro e cliente comum
Bia   faltam R$ 25,00; há uma conta em aberto
```

A definição de `$freteGratis` quase se lê em voz alta. E devolver os **motivos**, em vez de só `false`, vale ouro na tela: “faltam R$ 25,00”.

## Onde usar

- **Conferir** um objeto que está na mão, como acima.
- **Escolher** em uma lista: `array_filter($pedidos, $regra->atende(...))`.
- **Buscar no banco**: a mesma regra virando `WHERE`.

O terceiro é tentador e difícil. Com um milhão de pedidos, trazer todos para filtrar no PHP não dá. Então a regra ganha um segundo método, que monta o SQL, e você precisa garantir que os dois digam a **mesma coisa**. Um teste que compare os dois resultados é obrigatório. Muitas vezes, um método no [repositório](/conceitos/repository-em-php) resolve com menos.

## Quando não

Se a regra existe em um lugar e tem duas condições, isto é muita cerimônia:

```php
public function podeSerCancelado(): bool
{
    return ! $this->entregue && $this->criadoEm > new DateTimeImmutable('-1 day');
}
```

Um método com um bom nome, no próprio objeto, já dá quase todo o benefício. Passe para especificações quando as regras se **combinam** de vários jeitos, mudam por campanha ou precisam explicar a recusa.

Se o próprio Nino quer montar as regras em uma tela, a peça pode ser o `symfony/expression-language`, que avalia textos como `total > 150 and bairro == "Centro"` com segurança. Nunca `eval`.

## O que fica

- [ ] Cada regra tem um nome que o Nino entende.
- [ ] A recusa diz o motivo.
- [ ] Comecei com um método, e só depois passei a objetos.
- [ ] Se há versão em SQL, um teste compara as duas.

> [!nao] Parece com o Validator
>
> É a mesma família. O validador confere se os **dados** fazem sentido: e-mail com arroba. A especificação confere uma regra do **negócio** sobre um objeto que já é válido.

> [!atencao] Lembre assim
>
> Empilhe as peneiras. E olhe em qual a pedra ficou.
