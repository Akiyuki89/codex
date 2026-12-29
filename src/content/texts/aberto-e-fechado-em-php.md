> [!definicao]
>
> O **princípio aberto-fechado**, o O de SOLID, diz que uma classe deve estar aberta para ganhar comportamento novo e fechada para alteração. Em bom português: chegou um caso novo, você **acrescenta**, em vez de mexer no que funciona.

> [!analogia] A régua de tomadas
>
> Comprou uma luminária? Pluga na régua. Ninguém abre a parede, corta o fio e emenda. O eletricista pensou nisso **uma vez**, no lugar onde sempre aparece coisa nova. Mas ele não pôs uma régua em cada palmo da casa: no banheiro, perto do chuveiro, não tem nenhuma.

```animacao
regua-de-tomadas-php
```

## Antes

```php
function pagar(string $forma, int $centavos): string
{
    if ($forma === 'pix') {
        // 20 linhas
    } elseif ($forma === 'cartao') {
        // 40 linhas
    } elseif ($forma === 'boleto') {
        // 35 linhas
    }
}
```

Chega o vale-presente. Você abre a função de cem linhas, que cuida de dinheiro e está funcionando, para acrescentar mais trinta no meio.

## Depois

```php pagar.php
<?php

interface FormaDePagamento
{
    public function atende(string $forma): bool;

    public function pagar(int $centavos): string;
}

final class Pix implements FormaDePagamento
{
    public function atende(string $forma): bool
    {
        return $forma === 'pix';
    }

    public function pagar(int $centavos): string
    {
        return "QR code de $centavos centavos";
    }
}

final class Boleto implements FormaDePagamento
{
    public function atende(string $forma): bool
    {
        return $forma === 'boleto';
    }

    public function pagar(int $centavos): string
    {
        return $centavos < 500 ? 'recusado: mínimo de 5 reais' : "boleto de $centavos centavos";
    }
}

final readonly class Caixa
{
    /** @param iterable<FormaDePagamento> $formas */
    public function __construct(private iterable $formas) {}

    public function pagar(string $forma, int $centavos): string
    {
        foreach ($this->formas as $f) {
            if ($f->atende($forma)) {
                return $f->pagar($centavos);
            }
        }

        throw new InvalidArgumentException("Não aceitamos $forma");
    }
}

// O arquivo novo. Nada acima foi aberto.
final class ValePresente implements FormaDePagamento
{
    public function atende(string $forma): bool
    {
        return $forma === 'vale';
    }

    public function pagar(int $centavos): string
    {
        return "vale debitado em $centavos centavos";
    }
}

$caixa = new Caixa([new Pix(), new Boleto(), new ValePresente()]);

echo $caixa->pagar('pix', 6600), "\n";
echo $caixa->pagar('vale', 6600), "\n";
```

Rodando com `php pagar.php`:

```text saída
QR code de 6600 centavos
vale debitado em 6600 centavos
```

Cada forma tem o seu arquivo e o seu teste. O `Caixa` não sabe quantas existem. No Symfony, `#[AutowireIterator]` monta a lista sozinho. No Laravel, `tag()`.

## O `match` honesto

Às vezes, a lista é pequena e conhecida: três situações de pedido. Um enum com `match` é mais claro que quatro arquivos:

```php enum.php
<?php

enum Porte
{
    case Pequeno;
    case Medio;
    case Grande;

    public function centavosDeEmbalagem(): int
    {
        return match ($this) {
            self::Pequeno => 200,
            self::Medio => 350,
            self::Grande => 600,
        };
    }
}

echo Porte::Medio->centavosDeEmbalagem(), "\n";
```

Rodando com `php enum.php`:

```text saída
350
```

Você **abre** o arquivo para acrescentar um caso. E o PHPStan acusa todo `match` que esqueceu o novo. É outra segurança, tão boa quanto.

| Os casos… | Use |
| --- | --- |
| São fechados, e as operações crescem | Enum com `match` |
| Crescem, e cada um tem muito código | Interface, uma classe por caso |
| Vêm de outros times ou pacotes | Interface |

## O exagero

Prever cada variação possível enche o projeto de interfaces com uma classe só. O ponto certo aparece com o tempo: na **segunda** vez em que você abrir a mesma função para acrescentar um caso, ali vai uma régua.

## O que fica

- [ ] O último tipo novo entrou sem tocar nos antigos.
- [ ] As interfaces estão onde já houve variação.
- [ ] `match` sem `default`, para o PHPStan avisar.
- [ ] Nenhum `if` por tipo se repete pelo sistema.

> [!nao] Fechada quer dizer que nunca mais mexo?
>
> Não. Defeito se conserta, regra muda. O que se evita é abrir por causa de um caso que é **só mais um**.

> [!atencao] Lembre assim
>
> Pluga na régua. Mas uma régua só onde sempre chega coisa nova.
