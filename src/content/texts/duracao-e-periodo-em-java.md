> [!definicao]
>
> **`Duration`** mede tempo de **relógio**: horas, minutos, segundos. **`Period`** mede tempo de **calendário**: anos, meses, dias. E **`ChronoUnit`** conta em **uma unidade** só.

> [!analogia] O bolo e o aluguel
>
> O bolo assa por **40 minutos**, seja em que mês for. O aluguel vence **todo mês**, e um mês pode ter 28, 30 ou 31 dias. Ninguém diz “seu aluguel vence a cada 2.592.000 segundos”. São dois jeitos de medir o tempo, e misturá-los queima o bolo ou atrasa o aluguel.

```animacao
bolo-e-aluguel-java
```

## Os dois

```java Medir.java
void main() {
    var entrou = LocalTime.of(9, 45);
    var saiu = LocalTime.of(12, 10);
    Duration forno = Duration.between(entrou, saiu);
    IO.println(forno + " = " + forno.toHours() + "h" + forno.toMinutesPart());

    var nasceu = LocalDate.of(2015, 8, 20);
    var hoje = LocalDate.of(2026, 12, 29);
    Period vida = Period.between(nasceu, hoje);
    IO.println(vida + " = " + vida.getYears() + " anos e " + vida.getMonths() + " meses");
}
```

Rodando com `java Medir.java`:

```text saída
PT2H25M = 2h25
P11Y4M9D = 11 anos e 4 meses
```

O texto estranho é o formato internacional: `PT2H25M` são 2 horas e 25 minutos; `P11Y4M9D`, 11 anos, 4 meses e 9 dias. O `P` é de período, e o `T` separa a parte do relógio.

Cuidado com `toMinutes()` e `toMinutesPart()`. O primeiro daria **145**, o total. O segundo dá só o que passa das horas.

## Quantos dias faltam?

`Period` responde “1 mês e 10 dias”. Para “quantos dias **ao todo**”:

```java Faltam.java
import java.time.temporal.ChronoUnit;

void main() {
    var hoje = LocalDate.of(2026, 12, 29);
    var aulas = LocalDate.of(2027, 2, 8);
    IO.println(Period.between(hoje, aulas));
    IO.println(ChronoUnit.DAYS.between(hoje, aulas) + " dias");
    IO.println(ChronoUnit.WEEKS.between(hoje, aulas) + " semanas completas");
}
```

Rodando com `java Faltam.java`:

```text saída
P1M10D
41 dias
5 semanas completas
```

Quem usa `periodo.getDays()` achando que é o total diz “faltam 10 dias”, e erra por um mês.

| Pergunta | Use |
| --- | --- |
| Quanto demorou? | `Duration` |
| Qual a idade? | `Period`, `getYears()` |
| Quantos dias até…? | `ChronoUnit.DAYS.between` |
| Vence em 3 meses | `data.plusMonths(3)` |
| Medir a velocidade do código | `System.nanoTime()` |

## Um dia tem 24 horas?

Quase sempre. Na madrugada em que o relógio adianta, o dia tem **23**:

```java Dia23.java
void main() {
    var ny = ZoneId.of("America/New_York");
    var sabado = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, ny);
    IO.println("mais 1 dia:    " + sabado.plusDays(1).toLocalTime());
    IO.println("mais 24 horas: " + sabado.plusHours(24).toLocalTime());
}
```

Rodando com `java Dia23.java`:

```text saída
mais 1 dia:    12:00
mais 24 horas: 13:00
```

“Amanhã no mesmo horário” é `plusDays`. “Daqui a 24 horas exatas”, como a validade de um código, é `plusHours`.

- [ ] Relógio ou calendário? Escolhi
- [ ] Não confundi `getDays()` com o total
- [ ] Calculo idade com `Period`

> [!nao] Dividir dias por 365
>
> Para a idade, erra perto do aniversário, por causa dos anos bissextos. `Period` acerta sempre.

> [!atencao] O fim não entra
>
> `between(dia 1, dia 5)` dá **4**. Se uma hospedagem conta o primeiro e o último dia, some 1, e escreva no código por quê.
