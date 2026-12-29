> [!definicao]
>
> Uma **classe abstrata** é um molde incompleto. Traz o que é comum e declara o que falta, e só as filhas que completarem podem virar objetos.

> [!analogia] O formulário com campos obrigatórios
>
> A prefeitura tem um modelo de contrato para feirantes. Metade já vem impressa: horário, limpeza, multa. A outra metade são **campos obrigatórios**: “produto: ____”. O modelo sozinho não vale como contrato: não dá para assinar um papel com lacunas. Cada feirante preenche o seu, e o texto comum é igual para todos.

```animacao
contrato-de-feirante-php
```

## Metade pronta

```php relatorio.php
<?php
declare(strict_types=1);

abstract class Relatorio
{
    final public function gerar(): string
    {
        $linhas = array_map($this->linha(...), $this->dados());

        return $this->titulo() . "\n" . implode("\n", $linhas) . "\nTotal de linhas: " . count($linhas) . "\n";
    }

    abstract protected function titulo(): string;

    /** @return list<array<string, mixed>> */
    abstract protected function dados(): array;

    protected function linha(array $dado): string
    {
        return '- ' . implode(', ', $dado);
    }
}

final class EstoqueBaixo extends Relatorio
{
    protected function titulo(): string
    {
        return 'Comprar esta semana';
    }

    protected function dados(): array
    {
        return [['rosa', 3], ['lírio', 1]];
    }
}

echo (new EstoqueBaixo())->gerar();
```

Rodando com `php relatorio.php`:

```text saída
Comprar esta semana
- rosa, 3
- lírio, 1
Total de linhas: 2
```

A mãe sabe **a ordem** das coisas: título, linhas, total. A filha só diz qual título e quais dados. Há três tipos de método ali:

| Método | A filha |
| --- | --- |
| `abstract` | É **obrigada** a escrever |
| Comum, como `linha` | Pode trocar, se quiser |
| `final`, como `gerar` | Não pode mexer |

Essa receita tem nome: **template method**.

## O que acontece se faltar

```php falta.php
<?php

abstract class Relatorio
{
    abstract protected function titulo(): string;
}

final class Vendas extends Relatorio {}
```

Rodando com `php falta.php`:

```text saída
Fatal error: Class Vendas contains 1 abstract method and must therefore be declared abstract or implement the remaining method (Relatorio::titulo) in falta.php on line 8
```

O erro aparece ao **carregar** a classe, antes de qualquer uso. E `new Relatorio()` também é recusado.

## Abstrata ou interface?

| | Classe abstrata | Interface |
| --- | --- | --- |
| Traz código pronto | Sim | Não |
| Guarda dados | Sim | Não |
| Quantas por classe | **Uma** | Quantas quiser |
| Diz | “é um tipo de” | “sabe fazer” |

Comece pela [interface](/conceitos/interfaces-em-php). Se três classes que a cumprem repetem o mesmo trecho, aí sim vale uma mãe comum, ou uma classe auxiliar que as três usem.

- [ ] Há código de verdade na mãe, e não só lacunas
- [ ] As lacunas são poucas

> [!nao] Onde você vai encontrar
>
> O `Controller` e o `Model` do Laravel, o `TestCase` do PHPUnit e o `Command` do Symfony são assim: você herda e preenche.

> [!atencao] Dez lacunas
>
> Cada relatório novo precisa de dez métodos, e metade devolve vazio. Muitos pedaços variáveis pedem peças separadas, passadas por parâmetro.
