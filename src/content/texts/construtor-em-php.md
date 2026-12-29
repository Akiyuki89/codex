> [!definicao]
>
> O **construtor** é o método que roda quando o objeto é criado. Ele recebe o que é obrigatório e garante que o objeto já nasça em ordem.

> [!analogia] Matricular a muda
>
> Nenhuma muda entra na estufa sem **etiqueta**: espécie, data e origem. O fiscal da porta não aceita “depois eu escrevo”. Parece rigor demais, até o dia em que duzentas mudas estão lá dentro e uma não tem nome. O construtor é esse fiscal: ou a muda entra com tudo, ou **não entra**.

```animacao
matricular-a-muda-php
```

## O jeito longo

```php
class Encomenda
{
    public string $cliente;
    public int $rosas;

    public function __construct(string $cliente, int $rosas)
    {
        $this->cliente = $cliente;
        $this->rosas = $rosas;
    }
}
```

Cada nome aparece **quatro** vezes.

## O jeito curto

Ponha `public` (ou `private`) no próprio parâmetro, e o PHP faz o resto:

```php encomenda.php
<?php
declare(strict_types=1);

final class Encomenda
{
    public function __construct(
        public string $cliente,
        public int $rosas = 12,
        public ?string $recado = null,
    ) {
        if ($rosas < 1) {
            throw new InvalidArgumentException('Peça pelo menos uma rosa.');
        }
        $this->cliente = trim($cliente);
    }
}

$a = new Encomenda('  Marta ');
$b = new Encomenda(cliente: 'João', recado: 'Parabéns!', rosas: 24);

echo "[$a->cliente] $a->rosas\n";
echo "$b->cliente, $b->rosas, $b->recado\n";

try {
    new Encomenda('Bia', 0);
} catch (InvalidArgumentException $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php encomenda.php`:

```text saída
[Marta] 12
João, 24, Parabéns!
Peça pelo menos uma rosa.
```

Isso se chama **promoção de propriedades**. O corpo do construtor fica livre para conferir e arrumar.

Se a conferência falha, o objeto **não chega a existir**. Então, em qualquer lugar do sistema, uma `Encomenda` tem pelo menos uma rosa. Ninguém precisa conferir de novo.

## Esqueceu um argumento

```php falta.php
<?php
declare(strict_types=1);

final class Encomenda
{
    public function __construct(public string $cliente, public int $rosas) {}
}

new Encomenda('Marta');
```

Rodando com `php falta.php`:

```text saída
Fatal error: Uncaught ArgumentCountError: Too few arguments to function Encomenda::__construct(), 1 passed in falta.php on line 9 and exactly 2 expected in falta.php:6
```

## Outros jeitos de nascer

Um só construtor por classe. Para outras origens, use métodos `static` com nome:

```php origem.php
<?php
declare(strict_types=1);

final class Encomenda
{
    public function __construct(public string $cliente, public int $rosas) {}

    public static function deFormulario(array $post): self
    {
        return new self(trim($post['cliente'] ?? ''), (int) ($post['rosas'] ?? 0));
    }
}

echo Encomenda::deFormulario(['cliente' => ' Rui ', 'rosas' => '6'])->cliente, "\n";
```

Rodando com `php origem.php`:

```text saída
Rui
```

O nome conta de onde veio. `self` é “esta classe”.

## O que não fazer ali

Consultar o banco, ler um arquivo, enviar e-mail. Criar um objeto deve ser barato e sem surpresa. Se ele **precisa** de um banco para trabalhar, receba a conexão pronta como parâmetro.

- [ ] Não existe objeto meu pela metade
- [ ] Mais de um argumento? Uso os nomes

> [!nao] E o destrutor?
>
> `__destruct` roda quando o objeto deixa de ser usado. É raro precisar. O PHP limpa tudo sozinho no fim do pedido.

> [!atencao] Dez parâmetros
>
> A classe faz coisas demais, ou alguns andam juntos: rua, número e CEP são um `Endereco`.
