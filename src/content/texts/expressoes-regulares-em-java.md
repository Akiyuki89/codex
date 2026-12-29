> [!definicao]
>
> Uma **expressão regular**, ou *regex*, é um **molde** de texto. `\d{2}/\d{2}` quer dizer “dois números, uma barra, dois números”. O Java usa o molde para conferir, procurar ou trocar.

> [!analogia] O retrato falado
>
> Você não sabe o **nome** de quem procura. Mas descreve: “alto, de boné, com uma mochila **de qualquer cor**”. Quem recebe a descrição olha a multidão e aponta **todos** que combinam. Descreveu mal, aponta gente demais. A regex é um retrato falado de texto.

```animacao
retrato-falado-java
```

## Conferir

```java Conferir.java
import java.util.regex.Pattern;

static final Pattern CELULAR = Pattern.compile("\\(\\d{2}\\) 9\\d{4}-\\d{4}");

void main() {
    for (String t : List.of("(11) 91234-5678", "(11) 1234-5678", "ligue (11) 91234-5678")) {
        IO.println(t + " -> " + CELULAR.matcher(t).matches());
    }
}
```

Rodando com `java Conferir.java`:

```text saída
(11) 91234-5678 -> true
(11) 1234-5678 -> false
ligue (11) 91234-5678 -> false
```

`matches` exige que o texto **inteiro** combine. Por isso o terceiro falhou.

E por que **duas** barras? No texto do Java, `\\` escreve uma. A regex é `\d`; no código, `"\\d"`.

## O vocabulário

| Escrito | Significa |
| --- | --- |
| `\d` | Um algarismo |
| `\p{L}` | Uma letra, com ou sem acento |
| `\s` | Um espaço, tab ou quebra |
| `.` | Qualquer caractere |
| `[aeiou]` | Um destes |
| `[^;]` | Qualquer um, **menos** este |
| `x+`, `x*`, `x?` | Um ou mais; zero ou mais; talvez |
| `x{3}` | Exatamente três |
| `( )` | Capture este pedaço |
| `\.` | Um ponto de verdade |

## Achar pedaços

```java Achar.java
import java.util.regex.Pattern;

void main() {
    String recado = "Bia deve R$ 12,50 e Rui deve R$ 7,00 até sexta";
    var molde = Pattern.compile("(?<quem>\\p{L}+) deve R\\$ (?<quanto>\\d+,\\d{2})");

    var achados = molde.matcher(recado);
    while (achados.find()) {
        IO.println(achados.group("quem") + " -> " + achados.group("quanto"));
    }
}
```

Rodando com `java Achar.java`:

```text saída
Bia -> 12,50
Rui -> 7,00
```

`find` anda pelo texto e para em cada combinação. Os parênteses com **nome** tiram o que interessa. O `$` tem significado especial na regex, daí a barra na frente.

## Trocar

```java Trocar.java
void main() {
    IO.println("29/12/2026".replaceAll("(\\d{2})/(\\d{2})/(\\d{4})", "$3-$2-$1"));
    IO.println("a   b    c".replaceAll("\\s+", " "));
}
```

Rodando com `java Trocar.java`:

```text saída
2026-12-29
a b c
```

`$1`, `$2` e `$3` são os pedaços capturados, na ordem.

## Quando não usar

Para uma vírgula ou uma palavra fixa, `contains`, `startsWith` e `split` são mais claros. Para data, `LocalDate.parse`: a regex aceitaria 99/99/2026. Para e-mail, confira só que há um `@` no meio e **mande uma mensagem de confirmação**.

- [ ] Testei textos que devem passar **e** que não devem
- [ ] O `Pattern` é constante
- [ ] Usei `\p{L}`, por causa dos acentos

> [!nao] Regex que ninguém lê
>
> Passou de uma linha? Quebre em duas conferências, ou escreva um comentário com um exemplo do que ela aceita.

> [!atencao] Regex que trava
>
> Moldes como `(a+)+` podem levar **minutos** com um texto escolhido por má-fé. Chama-se ReDoS. Limite o tamanho do texto antes de conferir e evite repetição dentro de repetição.
