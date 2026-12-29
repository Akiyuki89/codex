> [!definicao]
>
> **Reflexão** é o programa examinar a si mesmo enquanto roda: perguntar a uma classe quais métodos ela tem, que parâmetros eles pedem e de que tipo.

> [!analogia] Ler a lista de ingredientes
>
> Um cozinheiro comum decorou as receitas. Um muito esperto **lê o papel**: “pede farinha e dois ovos”. Vai à despensa, pega e prepara. Ele nunca viu aquela receita, e consegue fazer. Entregue outra, e ele lê outra. A reflexão é ler o papel: o código que não conhecia a sua classe descobre do que ela precisa.

```animacao
lista-de-ingredientes-php
```

## Perguntar

```php pergunta.php
<?php
declare(strict_types=1);

final class Entregas
{
    public function __construct(private string $cidade, private int $limite = 30) {}

    public function saiu(string $cliente): bool
    {
        return true;
    }
}

$classe = new ReflectionClass(Entregas::class);

echo $classe->getShortName(), $classe->isFinal() ? ' (final)' : '', "\n";

foreach ($classe->getMethods() as $metodo) {
    $parametros = array_map(
        fn (ReflectionParameter $p): string => $p->getType() . ' $' . $p->getName() . ($p->isOptional() ? '?' : ''),
        $metodo->getParameters(),
    );
    echo '  ', $metodo->name, '(', implode(', ', $parametros), ")\n";
}
```

Rodando com `php pergunta.php`:

```text saída
Entregas (final)
  __construct(string $cidade, int $limite?)
  saiu(string $cliente)
```

## Montar sozinho

Com isso dá para escrever, em vinte linhas, o coração de um framework: algo que cria um objeto **e tudo de que ele precisa**.

```php monta.php
<?php
declare(strict_types=1);

final class Relogio
{
    public function agora(): string
    {
        return '10h';
    }
}

final readonly class Avisos
{
    public function __construct(private Relogio $relogio) {}

    public function avisar(string $quem): string
    {
        return "{$this->relogio->agora()}: aviso para $quem";
    }
}

final readonly class Entregas
{
    public function __construct(private Avisos $avisos) {}

    public function saiu(string $cliente): string
    {
        return $this->avisos->avisar($cliente);
    }
}

function montar(string $classe): object
{
    $construtor = (new ReflectionClass($classe))->getConstructor();
    $pecas = [];

    foreach ($construtor?->getParameters() ?? [] as $parametro) {
        $tipo = $parametro->getType();
        if (!$tipo instanceof ReflectionNamedType || $tipo->isBuiltin()) {
            throw new LogicException("não sei montar \${$parametro->getName()} de $classe");
        }
        $pecas[] = montar($tipo->getName());
    }

    return new $classe(...$pecas);
}

echo montar(Entregas::class)->saiu('Marta'), "\n";
```

Rodando com `php monta.php`:

```text saída
10h: aviso para Marta
```

Ninguém escreveu `new Avisos(new Relogio())`. A função leu o construtor de `Entregas`, viu que pedia `Avisos`, foi ler `Avisos`, viu `Relogio`, e montou de dentro para fora. É [recursão](/conceitos/recursao-em-php) com reflexão. O Laravel e o Symfony fazem isso, com muito mais cuidado.

## Quem usa por você

| Ferramenta | Pergunta |
| --- | --- |
| Contêiner do framework | O que o construtor pede? |
| PHPUnit | Quais métodos têm `#[Test]`? |
| Rotas por atributo | Que caminho está nesta plaquinha? |
| ORM | De que tipo é esta propriedade? |

## Quando não usar

No seu código do dia a dia, quase nunca. É mais lento que chamar direto, e o editor não entende o que acontece. Uma [interface](/conceitos/interfaces-em-php) resolve a maioria das vontades de “descobrir o que o objeto sabe fazer”.

- [ ] Entendi o que o contêiner do framework faz
- [ ] Meu código de loja não tem `Reflection`

> [!nao] Objetos preguiçosos
>
> Desde o PHP 8.4, a reflexão cria objetos que só se montam **no primeiro uso**, com `newLazyGhost`. Os ORMs usam isso para não buscar o que ninguém pediu.

> [!atencao] Ler o `private` nos testes
>
> A reflexão consegue, e o teste passa a depender das entranhas. Teste pela porta da frente. Se não dá, a classe está escondendo outra que devia existir.
