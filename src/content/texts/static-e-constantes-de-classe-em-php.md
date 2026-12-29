> [!definicao]
>
> O que é **static** pertence à **classe**, e não a cada objeto. Usa-se com dois pares de dois-pontos, `Classe::nome`, sem precisar de `new`.

> [!analogia] O que está escrito na forma
>
> Cada vaso tem a sua flor e a sua água. Mas “cabe 3 litros” está gravado **na forma**: vale para todos, e dá para ler sem fabricar nenhum. O problema é pendurar na forma uma coisa que **muda**, como “último cliente”. Aí dois funcionários escrevem ao mesmo tempo, e um apaga o outro.

```animacao
escrito-na-forma-php
```

## Constantes de classe

```php vaso.php
<?php
declare(strict_types=1);

final class Vaso
{
    public const int LITROS = 3;

    public static function paraCacto(): self
    {
        return new self('cacto', self::LITROS - 2);
    }

    public function __construct(
        public readonly string $flor,
        public readonly int $terra = self::LITROS,
    ) {}
}

echo Vaso::LITROS, "\n";

$vaso = Vaso::paraCacto();
echo "$vaso->flor com $vaso->terra litro\n";
```

Rodando com `php vaso.php`:

```text saída
3
cacto com 1 litro
```

`self::` é “desta classe”. Uma constante também pode ser `private`. O `int` no meio é o tipo dela.

## O melhor uso: fábricas com nome

`Vaso::paraCacto()` conta a intenção melhor que `new Vaso('cacto', 1)`. É o jeito de ter vários “construtores”. O PHP faz isso também: `DateTimeImmutable::createFromFormat(...)`.

## O pior uso: guardar coisas

```php contador.php
<?php
declare(strict_types=1);

final class Contador
{
    private static int $vendas = 0;

    public static function vender(): int
    {
        return ++self::$vendas;
    }
}

echo Contador::vender(), ' ', Contador::vender(), "\n";
```

Rodando com `php contador.php`:

```text saída
1 2
```

A mesma chamada deu respostas diferentes. Qualquer lugar do sistema pode ter mexido, e nada na chamada avisa. Nos testes, um atrapalha o outro. É uma variável global com roupa nova.

E no PHP há uma surpresa a mais: ao fim do pedido, volta a zero. Já em servidores que ficam ligados, como o Octane, **não volta**, e o dado de um visitante aparece para outro.

## self ou static

```php tarde.php
<?php
declare(strict_types=1);

class Planta
{
    public static function comSelf(): self
    {
        return new self();
    }

    public static function comStatic(): static
    {
        return new static();
    }
}

class Rosa extends Planta {}

echo get_class(Rosa::comSelf()), ' ', get_class(Rosa::comStatic()), "\n";
```

Rodando com `php tarde.php`:

```text saída
Planta Rosa
```

`self` é a classe **onde está escrito**. `static` é a classe **por onde chamaram**. Só faz diferença com herança. Em uma classe `final`, use `self`.

## Funções soltas ou métodos static?

Uma classe `Util` com trinta métodos `static` é uma pasta de funções disfarçada. Funciona. Só não dá para trocar uma delas nos testes. Se a operação fala com o mundo lá fora (banco, e-mail, relógio), faça um objeto comum e passe-o por parâmetro.

- [ ] Meus `static` são constantes ou fábricas
- [ ] Nenhuma propriedade `static` guarda dados de um visitante

> [!nao] `::class`
>
> `Vaso::class` dá o nome completo da classe em texto. O editor o renomeia junto, ao contrário de `'Vaso'` entre aspas.

> [!atencao] `Banco::consultar()` em todo lugar
>
> Fácil de escrever, e agora cem classes dependem do banco sem dizer. Você só descobre ao tentar testar uma.
