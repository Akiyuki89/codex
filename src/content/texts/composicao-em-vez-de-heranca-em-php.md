> [!definicao]
>
> **Composição** é construir um objeto guardando outros dentro dele, e pedindo a eles o que sabem fazer. Em vez de **ser** uma impressora, o pedido **tem** uma.

> [!analogia] O regador de bico trocável
>
> Há regadores com o bico soldado: um fino, um largo, um comprido. Para fino **e** comprido, compra-se mais um. Em pouco tempo, há doze na parede. O Seu Nino comprou **um** regador com rosca, e uma caixinha de bicos. Fino, largo, comprido, o que vier. Furou o bico? Troca-se o bico.

```animacao
regador-de-bico-trocavel-php
```

## A árvore que explode

A loja manda recados. Alguns são urgentes. Alguns ficam registrados. Com herança:

```arvore
Recado
├── RecadoUrgente
├── RecadoRegistrado
└── RecadoUrgenteRegistrado  # e agora?
```

Chega “com cópia para o gerente”, e são oito classes. Cada novidade **dobra** a árvore.

## Peças que se encaixam

```php recados.php
<?php
declare(strict_types=1);

interface Avisador
{
    public function avisar(string $texto): void;
}

final class PorEmail implements Avisador
{
    public function avisar(string $texto): void
    {
        echo "e-mail: $texto\n";
    }
}

final readonly class Urgente implements Avisador
{
    public function __construct(private Avisador $dentro) {}

    public function avisar(string $texto): void
    {
        $this->dentro->avisar('URGENTE: ' . $texto);
    }
}

final readonly class Registrado implements Avisador
{
    public function __construct(private Avisador $dentro) {}

    public function avisar(string $texto): void
    {
        echo "(anotado no livro)\n";
        $this->dentro->avisar($texto);
    }
}

$comum = new PorEmail();
$tudo = new Registrado(new Urgente(new PorEmail()));

$comum->avisar('chegaram as rosas');
$tudo->avisar('a câmara fria parou');
```

Rodando com `php recados.php`:

```text saída
e-mail: chegaram as rosas
(anotado no livro)
e-mail: URGENTE: a câmara fria parou
```

Três classes, e **qualquer** combinação. A quarta peça não obriga a mexer nas outras. Cada uma guarda a próxima, faz a sua parte e passa adiante. Esse encaixe tem nome: **decorator**.

## A mãe que muda sem avisar

```php fragil.php
<?php
declare(strict_types=1);

class Lista
{
    protected array $itens = [];

    public function por(string $item): void
    {
        $this->itens[] = $item;
    }

    public function porVarios(array $itens): void
    {
        foreach ($itens as $item) {
            $this->por($item);
        }
    }
}

final class ListaContada extends Lista
{
    public int $total = 0;

    #[\Override]
    public function por(string $item): void
    {
        $this->total++;
        parent::por($item);
    }

    #[\Override]
    public function porVarios(array $itens): void
    {
        $this->total += count($itens);
        parent::porVarios($itens);
    }
}

$lista = new ListaContada();
$lista->porVarios(['rosa', 'lírio']);
echo $lista->total, "\n";
```

Rodando com `php fragil.php`:

```text saída
4
```

Dois itens, e contou **quatro**. A mãe, por dentro, chama `por`, que a filha tinha trocado. Para herdar com segurança, é preciso conhecer as **entranhas** da mãe. Com composição, você só conhece a porta da frente.

## Quando a herança é boa

- O framework pede: `extends TestCase`
- É de fato um tipo de: exceções próprias, `extends DomainException`
- A mãe foi **desenhada** para isso, com lacunas claras

- [ ] Digo “tem um” em voz alta, e soa certo
- [ ] As peças chegam prontas pelo construtor

> [!nao] Nada de extremo
>
> Composição demais também cansa: sete caixas para enviar um e-mail. Comece com uma classe só, e separe quando a segunda variação aparecer de verdade.

> [!atencao] `BaseService`, `BaseController`, `BaseRepository`
>
> Mães criadas “para o que for comum”. Viram um depósito de tudo, e todas as classes do sistema dependem delas.
