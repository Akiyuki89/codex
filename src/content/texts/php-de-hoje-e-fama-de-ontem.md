> [!definicao]
>
> O **PHP moderno** é o PHP 8, com tipos, objetos bem definidos e ferramentas que acham erros antes de rodar. É a mesma linguagem de antes, escrita com outros hábitos.

> [!analogia] O bairro que mudou
>
> Vinte anos atrás, aquele bairro não tinha asfalto nem luz. Quem morou lá naquela época conta histórias, e são **verdadeiras**. Só que hoje há calçada, praça e metrô. Quem só ouviu as histórias nunca foi conferir. O PHP é esse bairro: a fama é de um lugar que existiu mesmo, e que mudou.

```animacao
bairro-que-mudou-php
```

## De onde veio a fama

O PHP cresceu rápido demais, pelas mãos de gente que estava começando. Era fácil pôr um site no ar, e fácil pôr um site **furado** no ar. Naquela época:

- O código, a página e o banco de dados ficavam **misturados** em um arquivo só
- Texto digitado pelo visitante ia direto para o banco, e virava porta de invasão
- Somar uma palavra com um número dava resultados estranhos, sem aviso
- Cada função tinha um nome em um estilo diferente

## O mesmo pedido, dos dois jeitos

O jeito antigo, que você ainda vai encontrar:

```php antigo.php
<?php
function total($itens, $desconto) {
    $t = 0;
    foreach ($itens as $i) { $t = $t + $i[1] * $i[2]; }
    return $t - $desconto;
}
echo total(array(array('rosa', 5, 12), array('lírio', 8, 3)), 10) . "\n";
```

O que é `$i[1]`? Preço? Quantidade? Só quem escreveu sabe. O de hoje:

```php atual.php
<?php
declare(strict_types=1);

final readonly class Item
{
    public function __construct(
        public string $flor,
        public int $preco,
        public int $quantidade,
    ) {}

    public function subtotal(): int
    {
        return $this->preco * $this->quantidade;
    }
}

function total(int $desconto, Item ...$itens): int
{
    return array_sum(array_map(fn (Item $item) => $item->subtotal(), $itens)) - $desconto;
}

echo total(10, new Item('rosa', preco: 5, quantidade: 12), new Item('lírio', preco: 8, quantidade: 3)), "\n";
```

Rodando com `php atual.php`:

```text saída
74
74
```

O resultado é o mesmo. A diferença aparece quando alguém erra. Se você passar uma **palavra** no lugar do preço, o segundo para e diz onde. O primeiro segue em frente com a conta errada.

Calma com o código novo: classes, tipos e aquela setinha são assunto dos próximos módulos.

## O que mudou, em ordem

| Quando | O que veio |
| --- | --- |
| 2012 | O **Composer**, que traz bibliotecas prontas |
| 2015 | PHP 7: cerca do dobro da velocidade, tipos em parâmetros e retorno |
| 2020 | PHP 8.0: `match`, argumentos com nome, atributos |
| 2021 | PHP 8.1: enums e propriedades que não mudam |
| 2024 | PHP 8.4: propriedades com regras próprias |
| 2025 | PHP 8.5: o operador pipe, `\|>` |
| 2026 | PHP 8.6: aplicação parcial e a classe `Duration` |

## Como reconhecer um tutorial velho

| Se aparecer | É sinal de |
| --- | --- |
| `mysql_query(...)` | Antes de 2015. A função foi **removida** |
| `array(1, 2)` em todo lugar | Antes de 2012. Hoje é `[1, 2]` |
| `md5($senha)` | Perigo: senha guardada de um jeito que não protege |
| Texto do visitante colado dentro do SQL | Perigo: é a falha mais famosa da web |

O `array(...)` só é antigo. Os outros três são motivo para fechar a página.

- [ ] Confiro a data antes de seguir um tutorial
- [ ] Sei citar três coisas que mudaram

> [!nao] Sistemas antigos existem
>
> Uma em cada quatro páginas com PHP ainda usa a versão 7 ou anterior, que não recebe mais correções. Saber cuidar de um sistema assim é uma habilidade que tem emprego.

> [!atencao] Discutir qual linguagem é melhor
>
> Quem contrata a floricultura quer o site no ar. Aprenda uma bem. A segunda vem mais rápido.
