> [!definicao]
>
> Um **comentário** é um texto que o PHP ignora, escrito para pessoas. O **PHPDoc** é um comentário com um formato combinado, que o editor e outras ferramentas sabem ler.

> [!analogia] A etiqueta no vaso
>
> No vaso há uma etiqueta: “**pouca água**: a raiz desta apodrece”. Isso ajuda, porque olhando ninguém adivinha. Se a etiqueta dissesse “planta verde em vaso marrom”, não serviria para nada. E se dissesse “regar todo dia”, porque era de outra planta, **mataria** a flor. Pior que não ter etiqueta é ter a errada.

```animacao
etiqueta-no-vaso-php
```

## As formas

```php comentarios.php
<?php

// Uma linha
echo "Aberto\n"; // também vale depois da ordem

/*
  Várias linhas,
  até fechar.
*/

// echo "Isto não roda\n";
```

Rodando com `php comentarios.php`:

```text saída
Aberto
```

Existe também o `#`, que faz o mesmo que `//`. Cuidado com `#[`: grudado no colchete, ele vira **atributo**, que é outra coisa.

## Recado bom e recado ruim

| Comentário | Presta? |
| --- | --- |
| `// soma 1` acima de `$total++` | Não. Está escrito ali |
| `// o fornecedor arredonda para baixo; combinado em 12/03` | **Sim** |
| `// NÃO tirar o sleep: a impressora trava` | **Sim** |
| `// João mexeu aqui em 2019` | Não. O Git já guarda isso |

Muitas vezes, um nome melhor dispensa o recado. Em vez de `$d = 3; // dias até murchar`, escreva `$diasAteMurchar = 3;`.

## PHPDoc

Fica logo **acima** de uma função ou classe, e começa com duas estrelas:

```php entrega.php
<?php
declare(strict_types=1);

/**
 * Calcula o frete da entrega.
 *
 * A partir de R$ 100 em flores é grátis: promoção do Seu Nino.
 *
 * @param list<int> $precos preços dos itens, em reais
 *
 * @throws InvalidArgumentException se a distância for negativa
 */
function frete(array $precos, int $km): int
{
    if ($km < 0) {
        throw new InvalidArgumentException("distância inválida: $km");
    }

    return array_sum($precos) >= 100 ? 0 : 5 + $km;
}

echo frete([40, 30], 3), ' ', frete([80, 30], 3), "\n";
```

Rodando com `php entrega.php`:

```text saída
8 0
```

Pare o mouse sobre `frete` no editor, e a explicação aparece.

## O que escrever e o que não escrever

Antes do PHP 7, não havia tipos no código, e tudo ia para o PHPDoc. Hoje, `int $km` já diz que é um inteiro. **Repetir** isso em `@param int $km` só cria um lugar a mais para ficar errado.

| Escreva | Porque |
| --- | --- |
| `list<int>` | O PHP só sabe dizer `array`, e não **de quê** |
| `@throws` | A assinatura não mostra que erro pode sair |
| A regra do negócio | Só gente sabe |
| `@deprecated` | “Não use mais; use aquele outro” |

O `list<int>` não é só enfeite: ferramentas como o PHPStan conferem, e acusam se você passar uma lista de textos.

- [ ] Cada comentário meu conta algo que o código não mostra
- [ ] Apaguei os que só repetiam

> [!nao] Comentário não vai para o navegador
>
> O visitante não vê `// ...`, porque o PHP o ignora. Já o comentário do **HTML**, `<!-- ... -->`, vai junto com a página. Não escreva ali nada que não diria na calçada.

> [!atencao] Código morto “por garantia”
>
> Vinte linhas comentadas, para o caso de precisar. Ninguém nunca precisa, e todo mundo tem medo de apagar. O Git guarda. Apague.
