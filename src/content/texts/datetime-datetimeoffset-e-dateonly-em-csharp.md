> [!definicao]
>
> O C# tem vários tipos para tempo, porque há várias perguntas. **DateOnly** guarda um **dia**. **TimeOnly**, uma **hora do dia**. **DateTimeOffset**, um **instante** único no mundo. **DateTime** é o mais antigo e guarda dia e hora, sem garantir de que lugar.

> [!analogia] O convite sem cidade
>
> Chega um convite: "festa no dia 20, **às 16h**". Você mora no Recife, e sua prima em Lisboa recebeu o mesmo. Para quem mora na cidade da festa, está claro. Para a prima, que vai assistir por vídeo, falta uma informação: 16h **de onde**? Já o convite de aniversário, "nasceu em **20 de janeiro**", não precisa de hora nem de cidade. Nem todo "quando" é igual.

```animacao
convite-sem-cidade-cs
```

## Só o dia, só a hora

```csharp dia.cs
DateOnly entrega = new(2027, 1, 29);

Console.WriteLine(entrega);
Console.WriteLine(entrega.AddDays(3));
Console.WriteLine(entrega.DayOfWeek);
Console.WriteLine(new DateOnly(2027, 1, 31).AddMonths(1));
Console.WriteLine(entrega.DayNumber - new DateOnly(2027, 1, 1).DayNumber);

TimeOnly abre = new(8, 0);
TimeOnly fecha = new(18, 30);
TimeOnly agora = new(12, 15);

Console.WriteLine(agora.IsBetween(abre, fecha));
Console.WriteLine(fecha - abre);
```

```bash
dotnet run dia.cs
```

```text saída
29/01/2027
01/02/2027
Friday
28/02/2027
28
True
10:30:00
```

- Somar 3 dias a 29 de janeiro atravessou o mês sozinho.
- 31 de janeiro mais um mês deu 28 de fevereiro, porque dia 31 não há.
- `DayNumber` conta os dias desde o ano 1. A diferença entre dois é a quantidade de dias.

Uma data **não muda**. `entrega.AddDays(3)` devolve outra, e quem ignora o resultado não altera nada.

## O instante

```csharp instante.cs
DateTimeOffset recife = new(2027, 1, 20, 16, 0, 0, TimeSpan.FromHours(-3));
DateTimeOffset lisboa = new(2027, 1, 20, 19, 0, 0, TimeSpan.Zero);

Console.WriteLine(recife);
Console.WriteLine(lisboa);
Console.WriteLine(recife == lisboa);
Console.WriteLine(recife.UtcDateTime);
```

```bash
dotnet run instante.cs
```

```text saída
20/01/2027 16:00:00 -03:00
20/01/2027 19:00:00 +00:00
True
20/01/2027 19:00:00
```

O `-03:00` é a distância até o **UTC**, a hora de referência do mundo. Com ela, os dois convites são comparáveis, e são o mesmo momento. Falta pouco para entender [fusos horários](/conceitos/fusos-horarios-em-csharp), que têm artigo próprio.

## Por que DateTime confunde

Um `DateTime` tem um campo escondido, o `Kind`, que pode dizer "local", "UTC" ou "não sei". E a comparação o ignora:

```csharp confunde.cs
DateTime local = new(2027, 1, 20, 16, 0, 0, DateTimeKind.Local);
DateTime utc = new(2027, 1, 20, 16, 0, 0, DateTimeKind.Utc);
DateTime semDizer = new(2027, 1, 20, 16, 0, 0);

Console.WriteLine(local == utc);
Console.WriteLine($"{local.Kind} {utc.Kind} {semDizer.Kind}");
```

```bash
dotnet run confunde.cs
```

```text saída
True
Local Utc Unspecified
```

Ele disse que são iguais, e há três horas entre os dois, na máquina em que isto rodou. `DateTime` ainda aparece em todo lugar, e não é errado usá-lo. É preciso que a equipe combine: **sempre UTC**.

## Qual usar

| O que você guarda | Tipo |
| --- | --- |
| Aniversário, vencimento, feriado | `DateOnly` |
| Horário de funcionamento | `TimeOnly` |
| Quando o pedido foi criado | `DateTimeOffset`, com `UtcNow` |
| Uma duração, como 42 minutos | [TimeSpan](/conceitos/timespan-medir-tempo-e-timeprovider-em-csharp) |
| Reunião futura em certa cidade | Dia, hora e o **nome do fuso** |

## Escrever e ler

```csharp texto.cs
using System.Globalization;

DateTimeOffset d = new(2027, 1, 5, 14, 7, 0, TimeSpan.FromHours(-3));

Console.WriteLine($"{d:dd/MM/yyyy HH:mm}");
Console.WriteLine($"{d:dddd, d 'de' MMMM}");
Console.WriteLine($"{d:yyyy-MM-dd}");
Console.WriteLine($"{d:O}");

Console.WriteLine(DateOnly.ParseExact("05/01/2027", "dd/MM/yyyy"));
Console.WriteLine(DateOnly.TryParse("31/02/2027", out _));
Console.WriteLine(DateOnly.Parse("01/05/2027", new CultureInfo("en-US")));
```

```bash
dotnet run texto.cs
```

```text saída
05/01/2027 14:07
terça-feira, 5 de janeiro
2027-01-05
2027-01-05T14:07:00.0000000-03:00
05/01/2027
False
05/01/2027
```

- `MM` é mês, `mm` é **minuto**. Trocar os dois é o erro mais comum.
- `HH` vai de 0 a 23; `hh`, de 1 a 12.
- `O` é o formato para **máquinas**: sem ambiguidade, com o fuso. Use em arquivos e APIs.
- A última linha leu `01/05` como **5 de janeiro**, porque nos Estados Unidos o mês vem antes. Ao ler texto, diga sempre o formato ou a cultura.

```ramos
Que tipo eu escolho?
A hora não importa -> DateOnly
Importa o momento em que algo aconteceu -> DateTimeOffset em UTC
O banco ou a biblioteca só aceita DateTime -> DateTime em UTC, sempre
```

> [!nao] DateTime.Now ou UtcNow
>
> `Now` é a hora da máquina onde o programa roda. No seu computador, é a sua. No servidor, costuma ser UTC, e o "agora" pula três horas entre testar e publicar. Para registrar acontecimentos, `DateTimeOffset.UtcNow`.

> [!atencao] Dia que vira véspera
>
> Guardar um aniversário como `DateTime` à meia-noite e convertê-lo de fuso transforma 20 de janeiro, 0h, em **19 de janeiro**, 21h. O cliente recebe os parabéns no dia errado. Se só o dia importa, `DateOnly` impede a conversão.
