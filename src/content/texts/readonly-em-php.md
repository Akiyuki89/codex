> [!definicao]
>
> Uma propriedade **readonly** recebe um valor uma única vez, normalmente no construtor. Depois disso, ninguém a altera, nem a própria classe.

> [!analogia] A nota fiscal
>
> Nota emitida não se rasura. Saiu com valor errado? **Cancela-se e emite-se outra**. Parece burocracia, mas é por isso que ela vale: quem a recebe em março tem a certeza de que é a mesma de janeiro. Se alguém pudesse riscar o valor depois, toda nota precisaria ser conferida todos os dias.

```animacao
nota-sem-rasura-php
```

## Uma vez só

```php nota.php
<?php
declare(strict_types=1);

final readonly class Nota
{
    public function __construct(
        public int $numero,
        public int $centavos,
    ) {}
}

$nota = new Nota(1042, 8000);
echo $nota->numero, ' ', $nota->centavos, "\n";

try {
    $nota->centavos = 1;
} catch (Error $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php nota.php`:

```text saída
1042 8000
Cannot modify readonly property Nota::$centavos
```

`readonly class` põe a regra em **todas** as propriedades. Se quiser em só uma, escreva na linha dela: `public readonly int $numero`.

## O que se ganha

Você passa a nota para uma função de outra pessoa. Com um objeto comum, precisaria perguntar: “ela mexeu em alguma coisa?”. Com este, a resposta é sempre **não**. O total que estava certo na linha 10 está certo na linha 300.

## Mudar é criar outro

```php outra.php
<?php
declare(strict_types=1);

final readonly class Nota
{
    public function __construct(public int $numero, public int $centavos) {}

    public function comDesconto(int $porCento): self
    {
        return new self($this->numero, intdiv($this->centavos * (100 - $porCento), 100));
    }
}

$cheia = new Nota(1042, 8000);
$menor = $cheia->comDesconto(10);

echo $cheia->centavos, ' ', $menor->centavos, "\n";
```

Rodando com `php outra.php`:

```text saída
8000 7200
```

As duas existem. O nome `comDesconto` avisa que vem uma nova. Com muitas propriedades, o PHP 8.5 tem um atalho, no artigo sobre [clonar com mudanças](/conceitos/clonar-com-mudancas-em-php).

## O limite

```php dentro.php
<?php
declare(strict_types=1);

final class Cliente
{
    public function __construct(public string $nome) {}
}

final readonly class Nota
{
    public function __construct(public Cliente $cliente) {}
}

$nota = new Nota(new Cliente('Marta'));
$nota->cliente->nome = 'Outra pessoa';

echo $nota->cliente->nome, "\n";
```

Rodando com `php dentro.php`:

```text saída
Outra pessoa
```

A nota não trocou de cliente. O **cliente** é que mudou de nome. O `readonly` prende a etiqueta, e não o que está do outro lado. Para proteger tudo, o que está dentro também precisa ser `readonly`.

## Quando não usar

Coisas que têm vida própria e mudam: um pedido que é pago, um estoque que baixa. Para elas, `private(set)` é melhor. Readonly combina com **valores** e com mensagens que passam de mão em mão: dinheiro, endereço, período, dados de um formulário.

- [ ] Dados que só viajam são `readonly class`
- [ ] Métodos que “mudam” devolvem um objeto novo

> [!nao] Valor inicial
>
> Até o PHP 8.5, uma propriedade readonly não podia ter valor padrão na declaração. O 8.6 passou a permitir. No construtor promovido, sempre pôde.

> [!atencao] Readonly no banco
>
> Entidades de ORMs como o Eloquent são alteradas o tempo todo. Forçar `readonly` nelas é brigar com a ferramenta.
