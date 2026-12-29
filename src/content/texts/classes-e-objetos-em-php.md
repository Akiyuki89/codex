> [!definicao]
>
> Uma **classe** descreve um tipo de coisa: que dados ela tem e o que sabe fazer. Um **objeto** é uma coisa concreta, feita a partir dessa descrição.

> [!analogia] A forma de gesso
>
> Para fazer vasos de cimento, o Seu Nino tem uma **forma de gesso**. A forma não segura flor nenhuma. Ela diz como todo vaso será: a altura, a boca, o furo embaixo. De uma forma saem cem vasos. Um vai com rosa, outro com cacto, e quebrar um não quebra os outros. A classe é a forma, e cada `new` é um vaso.

```animacao
forma-de-gesso-php
```

## O array que não se explica

Até aqui, um pedido era um array:

```php
$pedido = ['cliente' => 'Marta', 'total' => 80];
echo $pedido['clinete']; // erro de digitação: só um aviso, ao rodar
```

Nada diz quais chaves existem, nem de que tipo são. A classe diz.

## O molde e as peças

```php vaso.php
<?php
declare(strict_types=1);

class Vaso
{
    public string $flor = 'vazio';
    public int $agua = 0;

    public function regar(int $ml): void
    {
        $this->agua += $ml;
    }
}

$a = new Vaso();
$a->flor = 'rosa';
$a->regar(200);

$b = new Vaso();
$b->flor = 'cacto';

echo "$a->flor: $a->agua ml\n";
echo "$b->flor: $b->agua ml\n";
```

Rodando com `php vaso.php`:

```text saída
rosa: 200 ml
cacto: 0 ml
```

| Parte | Quer dizer |
| --- | --- |
| `class Vaso` | O molde. O nome começa com maiúscula |
| `public string $flor` | Todo vaso tem uma flor: é uma **propriedade** |
| `function regar` | Todo vaso sabe ser regado: é um **método** |
| `new Vaso()` | Faça um vaso |
| `->` | “deste objeto”. Depois da seta, **sem** cifrão |
| `$this` | “Eu mesmo”: o objeto em que o método foi chamado |

Regar o primeiro não molhou o segundo.

## Copiar a variável não copia o objeto

Aqui os objetos são diferentes dos arrays:

```php mesmo.php
<?php
declare(strict_types=1);

class Vaso
{
    public string $flor = 'vazio';
}

$a = new Vaso();
$b = $a;
$b->flor = 'lírio';

echo $a->flor, "\n";
var_dump($a === $b);
var_dump(new Vaso() === new Vaso());
var_dump(new Vaso() == new Vaso());
```

Rodando com `php mesmo.php`:

```text saída
lírio
bool(true)
bool(false)
bool(true)
```

`$b = $a` não fez outro vaso. Fez outra **etiqueta** apontando para o mesmo vaso. Passar um objeto a uma função funciona igual: se ela mexer, você vê a mudança.

`===` pergunta “é o **mesmo** vaso?”. `==` pergunta “são vasos **iguais**?”.

## Quando criar uma classe

Um array com cinco chaves, usado em dez lugares. Três variáveis que andam sempre juntas. Funções que recebem todas o mesmo array como primeiro parâmetro. Os três são uma classe pedindo para nascer.

- [ ] Sei apontar o molde e as peças
- [ ] Sei que duas variáveis podem ser o mesmo objeto

> [!nao] Um arquivo para cada classe
>
> `Vaso` mora em `Vaso.php`. É o combinado de toda a comunidade, e o carregamento automático do Composer depende dele.

> [!atencao] Classe para tudo
>
> Uma função que soma o frete não precisa de molde. Se não há dados para guardar, uma função basta.
