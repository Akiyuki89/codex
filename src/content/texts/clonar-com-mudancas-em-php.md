> [!definicao]
>
> **Clonar** é criar outro objeto igual a um que já existe. Desde o PHP 8.5, dá para dizer na mesma linha **o que muda** na cópia.

> [!analogia] A muda de galho
>
> Corta-se um galho da roseira, planta-se, e nasce **outra** roseira, igual à primeira. A de origem continua ali. E dá para enxertar na hora: a mesma roseira, com flor de outra cor. Só um detalhe: se as duas estiverem amarradas na **mesma estaca**, e alguém puxar a estaca, as duas se inclinam.

```animacao
muda-de-galho-php
```

## Copiar e mudar

```php arranjo.php
<?php
declare(strict_types=1);

final readonly class Arranjo
{
    public function __construct(
        public string $flor,
        public string $cor = 'branca',
        public int $quantidade = 12,
    ) {}

    public function naCor(string $cor): self
    {
        return clone($this, ['cor' => $cor]);
    }
}

$base = new Arranjo('rosa');
$azul = $base->naCor('azul');

echo "$base->cor, $azul->cor, $azul->quantidade\n";
var_dump($base === $azul);
```

Rodando com `php arranjo.php`:

```text saída
branca, azul, 12
bool(false)
```

O original não foi tocado, a quantidade veio junto e a classe é `readonly`. Antes do 8.5, era preciso reescrever `new self($this->flor, $cor, $this->quantidade)`, e, ao acrescentar uma propriedade, lembrar de cada um desses lugares.

## Quem pode

Em uma propriedade `readonly`, só a própria classe altera, e isso vale também no clone. Por isso o `clone` está **dentro** do método `naCor`. É melhor assim: o nome conta a intenção.

## A estaca compartilhada

```php estaca.php
<?php
declare(strict_types=1);

final class Endereco
{
    public function __construct(public string $rua) {}
}

final class Cliente
{
    public function __construct(public string $nome, public Endereco $endereco) {}
}

$marta = new Cliente('Marta', new Endereco('Rua das Acácias'));
$irma = clone $marta;
$irma->nome = 'Bia';
$irma->endereco->rua = 'Avenida Nova';

echo "$marta->nome: {$marta->endereco->rua}\n";
```

Rodando com `php estaca.php`:

```text saída
Marta: Avenida Nova
```

A Marta mudou de casa sem saber. O clone copiou a **etiqueta** do endereço, e as duas apontam para o mesmo objeto. Isso é uma cópia **rasa**.

## Copiar também o de dentro

O método `__clone` roda na cópia, logo depois de ela nascer:

```php profundo.php
<?php
declare(strict_types=1);

final class Endereco
{
    public function __construct(public string $rua) {}
}

final class Cliente
{
    public function __construct(public string $nome, public Endereco $endereco) {}

    public function __clone(): void
    {
        $this->endereco = clone $this->endereco;
    }
}

$marta = new Cliente('Marta', new Endereco('Rua das Acácias'));
$irma = clone $marta;
$irma->endereco->rua = 'Avenida Nova';

echo $marta->endereco->rua, "\n";
```

Rodando com `php profundo.php`:

```text saída
Rua das Acácias
```

Há um caminho mais simples: faça de `Endereco` uma classe `readonly`. Se ninguém pode mudá-lo, compartilhar não faz mal.

- [ ] Sei o que o meu objeto guarda por dentro
- [ ] Métodos que devolvem cópia têm nome de resultado: `naCor`, `comDesconto`

> [!nao] Arrays não têm esse problema
>
> Um array dentro do objeto é copiado junto, porque arrays são por valor. Só os **objetos** dentro dele continuam compartilhados.

> [!atencao] O construtor não roda no clone
>
> Se ele confere valores, a cópia com mudanças **escapa** da conferência. Confira no método que clona, ou em um hook `set`.
