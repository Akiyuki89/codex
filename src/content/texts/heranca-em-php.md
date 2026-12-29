> [!definicao]
>
> **Herança** é criar uma classe a partir de outra. A filha já nasce com as propriedades e os métodos da mãe, e pode acrescentar ou trocar alguns.

> [!analogia] A receita da família
>
> A avó tem uma receita de adubo. A mãe usa **a mesma**, com mais casca de ovo. A filha usa a da mãe, sem o sal. Funciona, e ninguém reescreveu tudo. Mas, no dia em que a avó muda a receita dela, **as três** mudam, e a filha descobre quando as plantas murcham. Herança economiza letras e amarra destinos.

```animacao
receita-da-familia-php
```

## Mãe e filha

```php plantas.php
<?php
declare(strict_types=1);

class Planta
{
    public function __construct(
        public readonly string $nome,
        protected int $diasSemAgua = 0,
    ) {}

    public function passarDia(): void
    {
        $this->diasSemAgua++;
    }

    public function precisaDeAgua(): bool
    {
        return $this->diasSemAgua >= 2;
    }
}

final class Cacto extends Planta
{
    #[\Override]
    public function precisaDeAgua(): bool
    {
        return $this->diasSemAgua >= 20;
    }
}

foreach ([new Planta('samambaia'), new Cacto('mandacaru')] as $planta) {
    foreach (range(1, 5) as $dia) {
        $planta->passarDia();
    }
    echo $planta->nome, ': ', $planta->precisaDeAgua() ? 'regar' : 'tudo bem', "\n";
}
```

Rodando com `php plantas.php`:

```text saída
samambaia: regar
mandacaru: tudo bem
```

O cacto não tem `passarDia` escrito, e mesmo assim funciona: veio da mãe. Ele só trocou a regra da água. Trocar um método da mãe se chama **sobrescrever**.

E o laço de baixo não pergunta que planta é. Chama `precisaDeAgua()`, e cada uma responde **do seu jeito**. Isso tem um nome comprido: polimorfismo.

## protected

`$diasSemAgua` é `protected`: fechada para fora, aberta para as filhas. Com `private`, o cacto não a enxergaria.

## Aproveitar a versão da mãe

```php parent.php
<?php
declare(strict_types=1);

class Etiqueta
{
    public function __construct(protected string $nome) {}

    public function texto(): string
    {
        return $this->nome;
    }
}

final class EtiquetaDePresente extends Etiqueta
{
    public function __construct(string $nome, private string $para)
    {
        parent::__construct($nome);
    }

    #[\Override]
    public function texto(): string
    {
        return parent::texto() . " para $this->para";
    }
}

echo (new EtiquetaDePresente('Rosas', 'Marta'))->texto(), "\n";
```

Rodando com `php parent.php`:

```text saída
Rosas para Marta
```

Se a filha tem o próprio construtor, precisa chamar o da mãe. O PHP não faz isso sozinho.

## O #[Override] pega erros

```php erro.php
<?php

class Planta
{
    public function precisaDeAgua(): bool
    {
        return true;
    }
}

class Cacto extends Planta
{
    #[\Override]
    public function precisaDeÁgua(): bool
    {
        return false;
    }
}
```

Rodando com `php erro.php`:

```text saída
Fatal error: Cacto::precisaDeÁgua() has #[\Override] attribute, but no matching parent method exists in erro.php on line 14
```

Um acento a mais, e o método não substituía nada. Sem o atributo, ninguém saberia.

## A pergunta antes de herdar

“Um cacto **é uma** planta?” Sim. “Um pedido **é um** banco de dados?” Não, ele **usa** um. Se a resposta não for um “é” sem hesitar, use [composição](/conceitos/composicao-em-vez-de-heranca-em-php).

- [ ] A filha funciona em todo lugar onde a mãe funciona
- [ ] No máximo um nível

> [!nao] `final` por costume
>
> Escreva `final class` em tudo que não foi pensado para ter filhas. Tirar a palavra depois é fácil. Descobrir que alguém herdou e você não pode mais mexer é que é difícil.

> [!atencao] Herdar para aproveitar um método
>
> `class Pedido extends Email`, porque precisava do `enviar()`. Agora todo pedido tem assunto e anexo.
