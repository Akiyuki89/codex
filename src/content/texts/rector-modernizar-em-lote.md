> [!definicao]
>
> O **Rector** é uma ferramenta que **altera** o seu código seguindo regras: troca a escrita antiga pela nova, em todos os arquivos. É o “localizar e substituir” de quem entende a linguagem.

> [!analogia] A troca das lâmpadas
>
> O prédio tem 300 lâmpadas antigas. O zelador pode trocar uma por semana, quando se lembrar. Ou contrata a equipe que passa em **todos** os andares no sábado, com a mesma lâmpada nova. Antes, ele escolhe um andar e olha: ficou bom? A equipe é rápida, inclusive para **errar em 300 lugares**. Por isso o andar de teste.

```animacao
troca-das-lampadas-php
```

## O código de 2015

```php src/Pedido.php
<?php

namespace Floricultura;

class Pedido
{
    /** @var int */
    private $numero;

    /** @var string */
    private $cliente;

    public function __construct(int $numero, string $cliente)
    {
        $this->numero = $numero;
        $this->cliente = $cliente;
    }

    public function situacao(string $codigo): string
    {
        switch ($codigo) {
            case 'a':
                return 'Aberto';
            case 'p':
                return 'Pago';
            default:
                return 'Desconhecido';
        }
    }

    public function urgente(string $observacao): bool
    {
        return strpos($observacao, 'urgente') !== false;
    }

    public function etiqueta(): string
    {
        return $this->numero . ' - ' . $this->cliente;
    }
}
```

Funciona. Só que hoje o PHP diz o mesmo com metade das linhas.

## Dizer aonde quer chegar

```php rector.php
<?php

declare(strict_types=1);

use Rector\Config\RectorConfig;

return RectorConfig::configure()
    ->withPaths([__DIR__ . '/src'])
    ->withPhpSets(php84: true);
```

## Olhar antes

```bash
vendor/bin/rector process --dry-run
```

`--dry-run` (“ensaio a seco”) mostra o que faria e não toca em nada. O fim do relatório diz quais regras agiram:

```text saída
Applied rules:
 * ClassPropertyAssignToConstructorPromotionRector
 * StrContainsRector
 * ChangeSwitchToMatchRector
 * ReadOnlyPropertyRector
 [OK] 1 file would have been changed (dry-run) by Rector
```

## Aplicar

```text saída
<?php

namespace Floricultura;

class Pedido
{
    public function __construct(
        private readonly int $numero,
        private readonly string $cliente,
    ) {
    }

    public function situacao(string $codigo): string
    {
        return match ($codigo) {
            'a' => 'Aberto',
            'p' => 'Pago',
            default => 'Desconhecido',
        };
    }

    public function urgente(string $observacao): bool
    {
        return str_contains($observacao, 'urgente');
    }

    public function etiqueta(): string
    {
        return $this->numero . ' - ' . $this->cliente;
    }
}
```

- As propriedades foram para dentro do construtor.
- O `switch` virou `match`.
- `strpos(...) !== false` virou `str_contains`.

O comportamento é o mesmo. Em um projeto de mil arquivos, isso seria um mês de trabalho chato e cheio de descuidos.

## A ordem segura

**Uma passada de cada vez**

```fluxo
Testes | Passam antes de começar
Uma regra ou um conjunto | --dry-run e leitura
Aplicar | Rector, depois o formatador
Testes e análise | De novo
Commit | Só dessa mudança
```

O Rector não liga para espaços: rode o Pint em seguida.

:::perigo
Sem testes, o Rector é uma equipe rápida no escuro. Se o projeto não tem nenhum, comece por testes simples nas partes que dão dinheiro, e só depois modernize.
:::

## Subir de versão aos poucos

| Passo | Configuração |
| --- | --- |
| Do 7.4 ao 8.0 | `withPhpSets(php80: true)` |
| Depois, ao 8.4 | `withPhpSets(php84: true)` |
| Código que não serve para nada | `withPreparedSets(deadCode: true)` |
| Laravel ou Symfony | Conjuntos próprios de cada um |

Cada conjunto inclui os anteriores. Em projeto grande, suba uma versão, publique, espere uma semana e suba outra.

O Rector também tem `withTypeCoverageLevel(0)`: comece no zero e aumente um por vez, e ele vai preenchendo os tipos que consegue **provar**.

## O que ele não faz

- Não conhece a sua regra de negócio.
- Não conserta arquitetura ruim: ela só fica escrita de forma moderna.
- Não vê código montado em texto, nem dentro de HTML complicado.

## O que fica

- [ ] Rodo `--dry-run` e **leio**.
- [ ] Um tipo de mudança por commit.
- [ ] Testes e PHPStan antes e depois.
- [ ] Deixo o Rector ligado no servidor de testes, para o código velho não voltar.

> [!nao] Posso escrever as minhas regras?
>
> Pode. Se a sua equipe trocou `Mailer::enviar()` por `Correio::mandar()` em 400 lugares, uma regra de vinte linhas resolve. Vale a pena a partir de umas dezenas de ocorrências.

> [!atencao] Lembre assim
>
> Um andar de teste, e então o prédio inteiro. Nunca o contrário.
