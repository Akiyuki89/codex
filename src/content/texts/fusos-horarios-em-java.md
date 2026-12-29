> [!definicao]
>
> Um **fuso horário** diz que horas são **naquele lugar**. Um `Instant` é o momento em si, sem lugar. `ZonedDateTime` junta os dois: o momento **e** o lugar de onde se olha.

> [!analogia] O gol da final
>
> O gol saiu. No **mundo inteiro**, foi o mesmo gol, no mesmo instante. Só que em São Paulo o relógio marcava 16h, em Lisboa 20h e, em Tóquio, já eram 4h da manhã **do dia seguinte**. Ninguém discute se foram três gols. Muda o **relógio da parede** de cada um.

```animacao
gol-da-final-java
```

## Um instante, três relógios

```java Gol.java
void main() {
    Instant gol = Instant.parse("2026-07-19T19:42:00Z");

    for (String lugar : List.of("America/Sao_Paulo", "Europe/Lisbon", "Asia/Tokyo")) {
        IO.println(lugar + ": " + gol.atZone(ZoneId.of(lugar)).toLocalDateTime());
    }
}
```

Rodando com `java Gol.java`:

```text saída
America/Sao_Paulo: 2026-07-19T16:42
Europe/Lisbon: 2026-07-19T20:42
Asia/Tokyo: 2026-07-20T04:42
```

O **`Z`** no fim quer dizer “no relógio de referência do mundo”, o **UTC**. Olhe Tóquio: já é dia 20.

## A receita que evita dor de cabeça

**Três passos**

```fluxo
Aconteceu algo: Instant.now()
Guarde no banco: em UTC
Vai mostrar? atZone(fuso da pessoa)
```

Seu computador está em São Paulo. O servidor, provavelmente, em **UTC**. Um `LocalDateTime.now()` no servidor, às 22h daqui, diz **1h da manhã de amanhã**. O pedido de hoje aparece no relatório de amanhã:

```java Servidor.java
void main() {
    Instant venda = Instant.parse("2026-12-30T01:15:00Z");
    var servidor = venda.atZone(ZoneId.of("UTC"));
    var cantina = venda.atZone(ZoneId.of("America/Sao_Paulo"));
    IO.println("No servidor: dia " + servidor.toLocalDate());
    IO.println("Na cantina:  dia " + cantina.toLocalDate());
}
```

Rodando com `java Servidor.java`:

```text saída
No servidor: dia 2026-12-30
Na cantina:  dia 2026-12-29
```

Por isso, `now()` sem dizer o fuso é suspeito em um servidor. Escreva `LocalDate.now(ZoneId.of("America/Sao_Paulo"))`.

## Lugar, e não número

| Escreva | Evite |
| --- | --- |
| `America/Sao_Paulo` | `-03:00` |
| `America/New_York` | `EST` |

O número é fixo. O lugar conhece a **história**: onde há horário de verão, quando começou, quando acabou. O Brasil tem quatro fusos, e não um, e desde 2019 não adianta o relógio no verão. Nova York ainda adianta:

```java Verao.java
void main() {
    var ny = ZoneId.of("America/New_York");
    var antes = ZonedDateTime.of(2026, 3, 8, 1, 30, 0, 0, ny);
    IO.println(antes);
    IO.println(antes.plusHours(1));
}
```

Rodando com `java Verao.java`:

```text saída
2026-03-08T01:30-05:00[America/New_York]
2026-03-08T03:30-04:00[America/New_York]
```

De 1h30, uma hora depois, para **3h30**. Naquela madrugada, 2h30 **não existiu**. O Java sabia.

## Compromissos no futuro

Para o que já **aconteceu**, `Instant`. Para o que **vai** acontecer, guarde a data, a hora e o **lugar**. Se o governo mudar as regras de horário até lá, “10h em São Paulo” continua sendo 10h em São Paulo. O instante calculado hoje ficaria errado.

- [ ] Guardo o passado em UTC
- [ ] Uso nomes de lugar
- [ ] Nenhum `now()` depende do fuso da máquina

> [!nao] Somar 3 horas na mão
>
> `hora.plusHours(-3)` funciona até o cliente estar no Acre, ou até a regra mudar. Deixe a conversão com o `ZoneId`.

> [!atencao] As regras mudam por decreto
>
> Países mudam de fuso com poucas semanas de aviso. A tabela vem com o JDK, e é mais um motivo para mantê-lo atualizado.
