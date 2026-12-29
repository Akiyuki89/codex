> [!definicao]
>
> **Formatar** é transformar um valor em um texto bonito para gente: com vírgula, ponto, cifrão ou alinhado. O valor não muda; muda a aparência.

> [!analogia] O caderno e o cartaz
>
> No caderno, o Seu Nino anota `1990`. No cartaz da vitrine, escreve **R$ 19,90** com letra caprichada. O cartaz é para o cliente ler, e o caderno é para somar. Se ele anotasse “R$ 19,90” no caderno, teria de apagar o cifrão toda vez que fosse fazer conta. Cada um no seu lugar.

```animacao
caderno-e-cartaz-php
```

## Dinheiro

```php reais.php
<?php

$centavos = 123450;

echo number_format($centavos / 100, 2, ',', '.'), "\n";
echo 'R$ ' . number_format(5, 2, ',', '.'), "\n";
```

Rodando com `php reais.php`:

```text saída
1.234,50
R$ 5,00
```

Leia os quatro na ordem: o número, **quantas** casas, o sinal dos decimais e o sinal dos milhares. Sem os dois últimos, sai no jeito americano: `1,234.50`.

## Um texto com lacunas

`sprintf` recebe um modelo e os valores, na ordem, e **devolve** o texto. `printf` faz o mesmo e já escreve.

```php modelo.php
<?php

$linha = sprintf('Pedido %05d: %d %s(s) para %s', 42, 12, 'rosa', 'Marta');
echo $linha, "\n";

printf("Média: %.1f, ocupação: %d%%\n", 8.456, 75);
```

Rodando com `php modelo.php`:

```text saída
Pedido 00042: 12 rosa(s) para Marta
Média: 8.5, ocupação: 75%
```

| Lacuna | Recebe |
| --- | --- |
| `%s` | Um texto |
| `%d` | Um inteiro |
| `%.2f` | Um número com 2 casas |
| `%05d` | Inteiro com 5 lugares, completando com zeros |
| `%-10s` | Texto alinhado à esquerda em 10 lugares |
| `%10s` | O mesmo, à direita |
| `%%` | O sinal de porcentagem |

## Alinhar uma tabela no terminal

```php tabela.php
<?php

$itens = [['Rosa', 12, 500], ['Lírio', 3, 800], ['Girassol', 5, 700]];

foreach ($itens as [$flor, $quantidade, $centavos]) {
    echo mb_str_pad($flor, 10),
        str_pad((string) $quantidade, 4, ' ', STR_PAD_LEFT),
        str_pad(number_format($quantidade * $centavos / 100, 2, ',', '.'), 10, ' ', STR_PAD_LEFT),
        "\n";
}
```

Rodando com `php tabela.php`:

```text saída
Rosa        12     60,00
Lírio        3     24,00
Girassol     5     35,00
```

Usei `mb_str_pad` no nome por causa do acento de “Lírio”: o `%-10s` conta bytes, e a linha sairia torta.

## Do jeito do país

A extensão `intl` conhece os costumes de cada lugar:

```php pais.php
<?php

$moeda = new NumberFormatter('pt_BR', NumberFormatter::CURRENCY);
echo $moeda->formatCurrency(1234.5, 'BRL'), "\n";

$data = new IntlDateFormatter('pt_BR', IntlDateFormatter::FULL, IntlDateFormatter::NONE, 'America/Sao_Paulo');
echo $data->format(new DateTimeImmutable('2026-05-10 09:00', new DateTimeZone('America/Sao_Paulo'))), "\n";
```

Rodando com `php pais.php`:

```text saída
R$ 1.234,50
domingo, 10 de maio de 2026
```

Se o sistema atende mais de um país, é o caminho certo.

- [ ] Guardo o número puro e formato só na tela
- [ ] Tabelas com acento usam `mb_str_pad`

> [!nao] A ordem das lacunas
>
> Em `sprintf('%2$s, %1$s', 'Marta', 'Silva')`, o número diz qual valor usar. Ajuda em traduções, onde a ordem das palavras muda.

> [!atencao] Fazer conta com o que já foi formatado
>
> `'1.234,50' * 2` dá 2,468, e um aviso. O ponto virou decimal, e a vírgula interrompeu a leitura. Formatado é para os olhos.
