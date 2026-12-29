> [!definicao]
>
> Um **`DateTimeFormatter`** é um **molde** com letras que diz como escrever uma data, ou como ler uma. `dd/MM/uuuu` produz `29/12/2026`.

> [!analogia] O carimbo de data
>
> O carimbo da secretaria tem rodinhas: uma para o dia, outra para o mês, outra para o ano. O **dia** é o mesmo, mas o carimbo americano põe o mês primeiro. Quem recebe “03/04” precisa saber **qual carimbo** foi usado. Senão, a prova de 3 de abril vira 4 de março.

```animacao
carimbo-de-data-java
```

## Escrever

```java Escrever.java
import java.time.format.*;

void main() {
    var festa = LocalDateTime.of(2026, 12, 29, 15, 5);
    var br = Locale.of("pt", "BR");

    IO.println(festa.format(DateTimeFormatter.ofPattern("dd/MM/uuuu HH:mm")));
    IO.println(festa.format(DateTimeFormatter.ofPattern("EEEE, d 'de' MMMM", br)));
    IO.println(festa.format(DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG).withLocale(br)));
    IO.println(festa);
}
```

Rodando com `java Escrever.java`:

```text saída
29/12/2026 15:05
terça-feira, 29 de dezembro
29 de dezembro de 2026
2026-12-29T15:05
```

O texto entre aspas simples, `'de'`, é copiado como está. E o `Locale` diz o idioma: sem ele, o dia da semana sai na língua do servidor.

## As letras

| Letra | É | Exemplo |
| --- | --- | --- |
| `d` / `dd` | Dia | 5 / 05 |
| `MM` / `MMMM` | **Mês** | 12 / dezembro |
| `uuuu` | Ano | 2026 |
| `EEEE` | Dia da semana | terça-feira |
| `HH` | Hora, 0 a 23 | 15 |
| `mm` | **Minuto** | 05 |

`MM` e `mm` trocados é um clássico: a data mostra os **minutos** no lugar do mês, e só parece certa às vezes.

## Ler

```java Ler.java
import java.time.format.*;

Optional<LocalDate> ler(String texto) {
    var molde = DateTimeFormatter.ofPattern("dd/MM/uuuu").withResolverStyle(ResolverStyle.STRICT);
    try {
        return Optional.of(LocalDate.parse(texto.strip(), molde));
    } catch (DateTimeParseException _) {
        return Optional.empty();
    }
}

void main() {
    for (String t : List.of("29/12/2026", "2026-12-29", "31/02/2026", "ontem")) {
        IO.println(t + " -> " + ler(t));
    }
}
```

Rodando com `java Ler.java`:

```text saída
29/12/2026 -> Optional[2026-12-29]
2026-12-29 -> Optional.empty
31/02/2026 -> Optional.empty
ontem -> Optional.empty
```

O `STRICT` é o que recusou **31 de fevereiro**. Sem ele, viraria 28, caladinho.

## Entre programas

Para gravar em arquivo, mandar em JSON ou guardar em texto, **não invente formato**. O padrão ISO é o que `toString()` já dá e o que `parse` lê sem molde:

```java
LocalDate.parse("2026-12-29")
```

Ele tem outra vantagem: em ordem alfabética, as datas ficam **em ordem de tempo**. O `29/12/2026`, não.

**Para quem é?**

```fluxo
Para uma pessoa: molde do país dela
Para outro programa: ISO
Veio de uma pessoa: molde, STRICT, e trate o erro
```

- [ ] Conferi maiúsculas e minúsculas
- [ ] Passei o `Locale` quando há nomes
- [ ] Uso `STRICT` para ler

> [!nao] yyyy com STRICT
>
> Nesse modo, `yyyy` exige também a era (antes ou depois de Cristo) e falha com uma mensagem confusa. Use `uuuu`.

> [!atencao] SimpleDateFormat
>
> É a classe antiga, ainda comum em tutoriais. Se duas partes do programa a usam ao mesmo tempo, as datas **saem trocadas**, sem erro. O `DateTimeFormatter` pode ser compartilhado à vontade.
