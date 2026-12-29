> [!definicao]
>
> Uma **interface** diz **o que** uma classe sabe fazer, sem dizer **como**. Quem escreve `implements` promete ter todos os métodos listados.

> [!analogia] A vaga de entregador
>
> O anúncio diz: “precisa saber **levar um pacote até um endereço**”. Não pede moto, nem bicicleta. Aparecem a Dora, com a caminhonete, um rapaz de bicicleta e uma empresa. O Seu Nino entrega o pacote a qualquer um, porque todos cumprem **o anúncio**. Se tivesse pedido “a Dora”, a loja pararia nas férias dela.

```animacao
vaga-de-entregador-php
```

## O contrato

```php avisos.php
<?php
declare(strict_types=1);

interface Avisador
{
    public function avisar(string $para, string $texto): void;
}

final class AvisoPorEmail implements Avisador
{
    public function avisar(string $para, string $texto): void
    {
        echo "[e-mail para $para] $texto\n";
    }
}

final class AvisoPorSms implements Avisador
{
    public function avisar(string $para, string $texto): void
    {
        echo "[sms para $para] ", mb_substr($texto, 0, 20), "\n";
    }
}

final readonly class Entregas
{
    public function __construct(private Avisador $avisador) {}

    public function saiu(string $cliente): void
    {
        $this->avisador->avisar($cliente, 'Suas flores estão a caminho!');
    }
}

(new Entregas(new AvisoPorEmail()))->saiu('Marta');
(new Entregas(new AvisoPorSms()))->saiu('João');
```

Rodando com `php avisos.php`:

```text saída
[e-mail para Marta] Suas flores estão a caminho!
[sms para João] Suas flores estão a 
```

`Entregas` não sabe que existe e-mail nem SMS. Conhece só o **anúncio**. Amanhã chega o WhatsApp: você escreve uma classe nova, e `Entregas` não muda uma letra.

## O ganho que aparece nos testes

```php teste.php
<?php
declare(strict_types=1);

interface Avisador
{
    public function avisar(string $para, string $texto): void;
}

final class AvisadorDeMentira implements Avisador
{
    public array $enviados = [];

    public function avisar(string $para, string $texto): void
    {
        $this->enviados[] = $para;
    }
}

$falso = new AvisadorDeMentira();
$falso->avisar('Marta', 'oi');

echo count($falso->enviados), ' aviso para ', $falso->enviados[0], "\n";
```

Rodando com `php teste.php`:

```text saída
1 aviso para Marta
```

Para conferir que a Marta foi avisada, ninguém precisa mandar um e-mail de verdade.

## Esqueceu um método

```php falta.php
<?php

interface Avisador
{
    public function avisar(string $para, string $texto): void;
}

final class Pombo implements Avisador {}
```

Rodando com `php falta.php`:

```text saída
Fatal error: Class Pombo contains 1 abstract method and must therefore be declared abstract or implement the remaining method (Avisador::avisar) in falta.php on line 8
```

## As que já vêm no PHP

| Interface | Quem assina pode |
| --- | --- |
| `Countable` | Ser usado em `count($x)` |
| `IteratorAggregate` | Ser percorrido com `foreach` |
| `Stringable` | Virar texto |
| `JsonSerializable` | Dizer como vira JSON |
| `Throwable` | Ser lançado como erro |

## Quando não criar

Uma interface com **uma** classe que a cumpre, e nenhuma outra em vista, só acrescenta um arquivo para abrir. Crie quando houver duas, ou quando a classe falar com o mundo lá fora: banco, e-mail, relógio, pagamento. Aí a segunda é a de mentira, dos testes.

- [ ] O parâmetro pede a interface, e não a classe
- [ ] O contrato tem poucos métodos

> [!nao] Contratos pequenos
>
> Dois de um método são melhores que um de doze. Quem só envia não deveria ser obrigado a escrever `receber()` com um erro dentro.

> [!atencao] `IAvisador` e `AvisadorImpl`
>
> O prefixo não ajuda ninguém. O contrato leva o nome bom, `Avisador`, e as classes dizem **como**: `AvisoPorEmail`.
