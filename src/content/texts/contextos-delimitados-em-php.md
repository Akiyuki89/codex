> [!definicao]
>
> Um **contexto delimitado** é uma parte do sistema em que as palavras e as regras têm um sentido só. Do outro lado da fronteira, a mesma palavra pode significar outra coisa, com outra classe.

> [!analogia] A manga
>
> Na feira, manga é fruta. No ateliê, é parte da camisa. Ninguém se confunde, porque sabe **onde** está. O problema começa se alguém montar um catálogo único de “manga”, com sabor, tamanho do punho, safra e tipo de costura. Não serve para a feira nem para o ateliê.

```animacao
manga-fruta-e-camisa-php
```

## A flor de todo mundo

```php
class Flor extends Model
{
    // vitrine:  nome, foto, descricao, preco, destaque
    // compras:  fornecedor_id, preco_custo, multiplo_minimo, prazo
    // estoque:  balde, quantidade, colhida_em, validade_dias
    // fiscal:   ncm, cfop, aliquota
    // ... 62 colunas
}
```

Mudar a validade pode quebrar a vitrine. Metade dos campos vem vazia, conforme quem criou. E o teste da vitrine precisa preencher NCM.

## Cada um com a sua

```php contextos.php
<?php

namespace Nino\Vitrine {
    final readonly class Flor
    {
        public function __construct(public string $codigo, public string $nome, public int $centavos, public string $foto) {}
    }
}

namespace Nino\Estoque {
    final class Flor
    {
        /** @param array<string, int> $baldes dia da colheita => quantidade */
        public function __construct(public readonly string $codigo, private array $baldes, private int $duraDias) {}

        public function boasEm(\DateTimeImmutable $dia): int
        {
            $limite = $dia->modify("-{$this->duraDias} days")->format('Y-m-d');

            return array_sum(array_filter($this->baldes, fn (string $colhida): bool => $colhida >= $limite, ARRAY_FILTER_USE_KEY));
        }
    }
}

namespace {
    $naVitrine = new Nino\Vitrine\Flor('ROSA-V', 'Rosa vermelha', 550, 'rosa.webp');
    $noBalde = new Nino\Estoque\Flor('ROSA-V', ['2027-05-01' => 30, '2027-05-06' => 25], duraDias: 5);

    echo $naVitrine->nome, ': ', $noBalde->boasEm(new DateTimeImmutable('2027-05-09')), " boas para o dia 9\n";
}
```

Rodando com `php contextos.php`:

```text saída
Rosa vermelha: 25 boas para o dia 9
```

Duas classes `Flor`, em namespaces diferentes, sem conflito. A da vitrine não tem ideia do que é balde. A do estoque não sabe o preço. O que as liga é o **código** `ROSA-V`.

## Como achar a fronteira

- **A palavra muda de sentido.** “Pedido” no balcão e na compra do atacado.
- **Muda quem decide.** O Nino manda na vitrine, e a contadora, no fiscal.
- **Muda o ritmo.** A vitrine muda toda semana, e o fiscal, quando sai uma lei.
- **Não precisam concordar no mesmo segundo.** Se a foto nova demora um minuto para aparecer, tudo bem.

Já dois dados que **precisam** estar certos juntos, sempre, pertencem ao mesmo contexto.

## O mapa

| Contexto | Trata de | Entrega aos outros |
| --- | --- | --- |
| Vitrine | O que se vende e por quanto | Código, nome, preço |
| Encomendas | O que a cliente pediu | “Encomenda feita” |
| Estoque | O que há e até quando dura | Quantas boas em um dia |
| Entrega | Rotas e entregadores | “Entregue às 15h” |

```ramos
Quem pergunta a quem
Encomendas
Vitrine: quanto custa a ROSA-V?
Estoque: separe 12 para o dia 9
Entrega: leve a 42 no dia 9
```

Um mapa desses, desenhado com o time em uma parede, vale mais que muito diagrama de classes.

## Como um fala com o outro

Do mais acoplado ao menos:

1. Ler a tabela do outro. **Evite**: ele nunca mais muda uma coluna em paz.
2. Chamar uma classe pública do outro, que devolve dados simples.
3. Ouvir um evento que o outro publica.
4. Guardar uma **cópia** do que precisa. Encomendas guarda o nome e o preço da rosa no dia da compra.

O quarto parece errado a quem aprendeu a nunca repetir dado. Mas o preço de ontem e o preço de hoje são fatos diferentes.

## É um servidor para cada?

Não. Contexto é uma divisão de **modelo**. Pode ser uma pasta. Começar por pastas e, muito depois, separar um deles em outro servidor é o caminho com menos arrependimento.

## Quantos?

Uma loja pequena tem três ou quatro. Se você desenhou quinze para um time de duas pessoas, está cortando fino demais, e cada tarefa atravessa cinco fronteiras.

## O que fica

- [ ] Nenhuma classe serve a três áreas da empresa.
- [ ] Sei dizer de que cada contexto trata, em uma frase.
- [ ] Entre eles passam códigos e dados simples.
- [ ] Um não lê a tabela do outro.

> [!nao] E o que é igual em todos, como `Dinheiro`?
>
> Uma pequena parte compartilhada é aceitável, desde que estável. O DDD a chama de *shared kernel*. Quanto menor, melhor: mudar ali exige combinar com todos.

> [!atencao] Lembre assim
>
> Na feira é fruta. No ateliê é da camisa.
