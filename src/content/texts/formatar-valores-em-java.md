> [!definicao]
>
> **Formatar** é escolher como um valor **aparece**: quantas casas, com vírgula ou ponto, alinhado de que lado. O valor guardado não muda.

> [!analogia] Roupa para a foto
>
> No dia da foto da escola, o Rui vai de **camisa passada e cabelo penteado**. Em casa, ele está de bermuda. É o **mesmo Rui**. Formatar é vestir o número para a foto: 7.5 vira “R$ 7,50”. Por baixo da roupa, continua 7.5.

```animacao
roupa-para-a-foto-java
```

## O molde

```java Molde.java
void main() {
    String linha = String.format("%s custa %.2f e restam %d", "Coxinha", 7.5, 12);
    IO.println(linha);
}
```

Rodando com `java Molde.java`:

```text saída
Coxinha custa 7.50 e restam 12
```

Cada `%` é uma **lacuna**, preenchida na ordem:

| Lacuna | Recebe | Exemplo |
| --- | --- | --- |
| `%s` | Texto, ou qualquer coisa | `Coxinha` |
| `%d` | Inteiro | `12` |
| `%.2f` | Quebrado, com 2 casas | `7.50` |
| `%n` | Nada: pula de linha | |
| `%%` | Nada: mostra um `%` | |

Saiu `7.50`, com ponto, porque o computador do teste está em inglês. No seu, pode sair vírgula. Melhor não depender da sorte.

## Escolher o idioma

```java Brasil.java
import java.text.NumberFormat;

void main() {
    var brasil = Locale.of("pt", "BR");

    IO.println(String.format(brasil, "%.2f", 1234.5));
    IO.println(String.format(brasil, "%,.2f", 1234.5));

    var reais = NumberFormat.getCurrencyInstance(brasil);
    IO.println(reais.format(new BigDecimal("1234.50")));
}
```

Rodando com `java Brasil.java`:

```text saída
1234,50
1.234,50
R$ 1.234,50
```

`Locale` é o par idioma e país. A vírgula em `%,.2f` pede o separador de milhar. E o `NumberFormat` põe até o **R$**, aceitando [BigDecimal](/conceitos/bigdecimal-em-java).

## Alinhar em colunas

```java Colunas.java
void main() {
    var br = Locale.of("pt", "BR");
    IO.print(String.format(br, "%-14s %3s %8s%n", "ITEM", "QTD", "PREÇO"));
    IO.print(String.format(br, "%-14s %3d %8.2f%n", "Coxinha", 2, 15.0));
    IO.print(String.format(br, "%-14s %3d %8.2f%n", "Suco de uva", 10, 50.0));
    IO.print(String.format("Senha: %03d%n", 7));
}
```

Rodando com `java Colunas.java`:

```text saída
ITEM           QTD    PREÇO
Coxinha          2    15,00
Suco de uva     10    50,00
Senha: 007
```

- `%-14s` reserva 14 espaços e encosta à **esquerda**, por causa do sinal de menos
- `%8.2f` reserva 8 e encosta à **direita**, bom para números
- `%03d` completa com **zeros**

## Atalhos

`"Mesa %d".formatted(4)` faz o mesmo que `String.format`. `System.out.printf("Mesa %d%n", 4)` formata e já mostra.

## Quando o molde não bate

```java Errado.java
void main() {
    IO.println(String.format("%d itens", "três"));
}
```

Rodando com `java Errado.java`:

```text saída
Exception in thread "main" java.util.IllegalFormatConversionException: d != java.lang.String
```

Em português: “a lacuna `d` não aceita String”. Esse erro só aparece ao **executar**, então teste a linha.

- [ ] Sei usar `%s`, `%d` e `%.2f`
- [ ] Informo o `Locale` quando mostro números a pessoas
- [ ] Alinho colunas com o tamanho antes da letra

> [!nao] Guardar o valor já formatado
>
> `"R$ 7,50"` não soma com nada. Guarde o número e formate só na hora de mostrar.

> [!atencao] O R$ vem com um espaço diferente
>
> Entre `R$` e o número há um espaço que não quebra a linha. Ele parece um espaço comum, e uma comparação com `"R$ 1.234,50"` digitado por você dá falso.
