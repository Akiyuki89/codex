> [!definicao]
>
> Há dois jeitos de contar que não deu. A **exceção** interrompe tudo. O **resultado** é um valor comum, que a função devolve e quem chamou confere. A pergunta é: **isso é esperado?**

> [!analogia] O portão e a pergunta
>
> O Téo pergunta ao atacadista: “tem tulipa?”. Ouve “hoje não”. Nada de errado: é uma **resposta**, e ele compra lírio. Outro dia chega lá e o portão está arrombado. Isso não é resposta para pergunta nenhuma: ele para tudo e telefona. Tocar o alarme porque faltou tulipa seria ridículo. Dizer “hoje não” para o portão arrombado, pior ainda.

```animacao
portao-e-pergunta-php
```

## Quatro formas de dizer não

```php formas.php
<?php
declare(strict_types=1);

$precos = ['rosa' => 550];

function comFalse(array $p, string $f): int|false { return $p[$f] ?? false; }
function comNull(array $p, string $f): ?int { return $p[$f] ?? null; }
function comExcecao(array $p, string $f): int
{
    return $p[$f] ?? throw new DomainException("Não vendemos $f");
}

echo 'false: ', comFalse($precos, 'tulipa') + 100, "\n";
echo 'null:  ', comNull($precos, 'tulipa') ?? 'não temos', "\n";
try {
    comExcecao($precos, 'tulipa');
} catch (DomainException $e) {
    echo 'exceção: ', $e->getMessage(), "\n";
}
```

Rodando com `php formas.php`:

```text saída
false: 100
null:  não temos
exceção: Não vendemos tulipa
```

A primeira linha é uma armadilha: `false + 100` virou 100, e a tulipa custa um real. Muitas funções antigas do PHP ainda devolvem `false`, como `file_get_contents` e `strpos`. Confira sempre com `=== false`. Nas suas, prefira `null` ou exceção.

## Quando a recusa tem motivo

`null` só diz “não”. Às vezes interessa o **porquê**. Aí vale um objeto de resultado:

```php cupom.php
<?php
declare(strict_types=1);

enum MotivoDaRecusa: string
{
    case NaoExiste = 'Esse cupom não existe';
    case Vencido = 'Esse cupom venceu';
    case MinimoNaoAtingido = 'Válido para compras acima de R$ 100';
}

final readonly class ResultadoDoCupom
{
    private function __construct(
        public int $desconto,
        public ?MotivoDaRecusa $recusa,
    ) {}

    public static function aceito(int $desconto): self
    {
        return new self($desconto, null);
    }

    public static function recusado(MotivoDaRecusa $motivo): self
    {
        return new self(0, $motivo);
    }
}

function aplicar(string $cupom, int $centavos): ResultadoDoCupom
{
    return match (true) {
        $cupom === 'NATAL' => ResultadoDoCupom::recusado(MotivoDaRecusa::Vencido),
        $cupom !== 'MAES10' => ResultadoDoCupom::recusado(MotivoDaRecusa::NaoExiste),
        $centavos < 10000 => ResultadoDoCupom::recusado(MotivoDaRecusa::MinimoNaoAtingido),
        default => ResultadoDoCupom::aceito(intdiv($centavos, 10)),
    };
}

foreach ([['MAES10', 15000], ['MAES10', 9000], ['NATAL', 15000], ['OI', 15000]] as [$cupom, $total]) {
    $r = aplicar($cupom, $total);
    echo mb_str_pad($cupom, 8), $r->recusa?->value ?? "desconto de {$r->desconto} centavos", "\n";
}
```

Rodando com `php cupom.php`:

```text saída
MAES10  desconto de 1500 centavos
MAES10  Válido para compras acima de R$ 100
NATAL   Esse cupom venceu
OI      Esse cupom não existe
```

- O construtor é privado. Só há duas portas: aceito e recusado.
- O motivo é um enum: a lista está fechada, e o texto mora com ele.
- `?->` só segue adiante se não for nulo.

Cupom errado acontece **o dia inteiro**. Não é acidente, é parte do atendimento.

## Como decidir

```ramos
Isso é esperado?
Acontece todo dia, e quem chama precisa decidir | Devolva um resultado
Só há “achei” ou “não achei” | Devolva null
É raro, e quem está perto não sabe resolver | Lance uma exceção
O código foi usado do jeito errado | Lance uma exceção
```

| Situação | Melhor |
| --- | --- |
| Senha errada no login | Resultado |
| Buscar cliente por e-mail | `null` |
| Banco de dados fora do ar | Exceção |
| Quantidade negativa | Exceção |
| Formulário com três campos errados | Lista de erros |

O último merece atenção. A exceção para no **primeiro** erro, e o cliente corrige um campo de cada vez. Devolva todos juntos.

## O preço de cada um

Um resultado pode ser **ignorado**: basta não olhar. O PHP 8.5 trouxe um atributo que avisa:

```php ignorado.php
<?php
declare(strict_types=1);

#[\NoDiscard('a cobrança pode ter sido recusada')]
function cobrar(int $centavos): bool
{
    return $centavos < 50_000;
}

cobrar(90_000);

echo "Flores enviadas\n";
```

Rodando com `php ignorado.php`:

```text saída

Warning: The return value of function cobrar() should either be used or intentionally ignored by casting it as (void), a cobrança pode ter sido recusada in /t/php-08/lab/excecao-ou-resultado-em-php/ignorado.php on line 10
Flores enviadas
```

A exceção tem o defeito oposto: não aparece na assinatura da função. Quem chama só descobre lendo a documentação, ou na hora da queda. Anote com `@throws` no comentário.

## O que fica

- [ ] Não uso exceção para o que acontece todo dia.
- [ ] Não devolvo `false` misturado com número.
- [ ] Se há motivo, ele vai em um enum, e não em texto solto.
- [ ] Formulário devolve todos os erros de uma vez.

> [!nao] Sem religião
>
> Há quem queira resultado para tudo, e há quem lance exceção até para senha errada. O PHP e suas bibliotecas foram feitos com exceções. Use o resultado onde a recusa é rotina, e siga o costume da linguagem no resto.

> [!atencao] Lembre assim
>
> “Hoje não tem” é resposta. Portão arrombado é alarme.
