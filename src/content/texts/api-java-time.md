> [!definicao]
>
> O pacote **`java.time`** tem um tipo para cada ideia de tempo: **`LocalDate`** é um dia, **`LocalTime`** é uma hora, **`LocalDateTime`** é dia e hora, e **`Instant`** é um instante exato, igual no mundo todo.

> [!analogia] O bolo de aniversário
>
> “Meu aniversário é **29 de dezembro**.” Não tem hora, e não muda se você viajar para o Japão. “A cantina abre às **10h**”: não tem dia. “A festa é **dia 29 às 15h**”: tem os dois. E “o foguete decola **agora**, já!” é um instante, e o mundo inteiro está vivendo o mesmo. Quatro perguntas diferentes, quatro tipos.

```animacao
bolo-de-aniversario-java
```

## Criar

```java Criar.java
void main() {
    LocalDate aniversario = LocalDate.of(2026, 12, 29);
    LocalTime abre = LocalTime.of(10, 0);
    LocalDateTime festa = LocalDateTime.of(2026, 12, 29, 15, 30);

    IO.println(aniversario + " | " + abre + " | " + festa);
    IO.println(aniversario.getDayOfWeek() + ", dia " + aniversario.getDayOfYear() + " do ano");
}
```

Rodando com `java Criar.java`:

```text saída
2026-12-29 | 10:00 | 2026-12-29T15:30
TUESDAY, dia 363 do ano
```

Ano, mês, dia: do **maior para o menor**. O `T` no meio de `festa` só separa a data da hora. É o formato internacional, ISO 8601.

Para o dia de hoje: `LocalDate.now()`. Para agora: `LocalDateTime.now()`.

## Fazer contas

```java Contas.java
void main() {
    var dia = LocalDate.of(2026, 1, 31);
    IO.println(dia.plusDays(1));
    IO.println(dia.plusMonths(1));
    IO.println(dia.minusYears(2).isLeapYear());
    IO.println(dia.isBefore(LocalDate.of(2026, 2, 1)));
    IO.println(dia.withDayOfMonth(1));
}
```

Rodando com `java Contas.java`:

```text saída
2026-02-01
2026-02-28
true
true
2026-01-01
```

Repare no segundo: 31 de janeiro mais **um mês** deu 28 de fevereiro. Não existe 31 de fevereiro, então ele para no último dia. É uma escolha sensata, e é bom saber que ela existe.

## Não muda sozinho

```java Muda.java
void main() {
    var prazo = LocalDate.of(2026, 12, 29);
    prazo.plusDays(7);
    IO.println(prazo);
    prazo = prazo.plusDays(7);
    IO.println(prazo);
}
```

Rodando com `java Muda.java`:

```text saída
2026-12-29
2027-01-05
```

Como a String: devolve **outro**. Esquecer de guardar é o erro número um aqui.

## Qual usar

| Informação | Tipo |
| --- | --- |
| Nascimento, feriado, vencimento | `LocalDate` |
| Horário de abertura | `LocalTime` |
| Compromisso no lugar onde se está | `LocalDateTime` |
| “Quando este pedido foi gravado” | `Instant` |
| Reunião com gente de outros países | `ZonedDateTime` |

O penúltimo merece atenção: para **registrar o que aconteceu**, use `Instant`. O motivo está no próximo artigo.

- [ ] Escolhi o tipo pela pergunta
- [ ] Guardo o resultado das contas
- [ ] Não uso `Date` nem `Calendar`

> [!nao] Nascimento com hora
>
> Guardar aniversário como data e hora dá “nasceu no dia anterior” quando o servidor está em outro fuso. Aniversário é `LocalDate`.

> [!atencao] Data inventada não passa
>
> `LocalDate.of(2026, 2, 30)` cai com `DateTimeException`. As classes antigas aceitavam e viravam 2 de março, em silêncio.
