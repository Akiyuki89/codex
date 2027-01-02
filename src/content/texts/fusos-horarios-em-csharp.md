> [!definicao]
>
> Um **fuso horário** é uma região que segue a mesma hora. **UTC** é a hora de referência do mundo, sem horário de verão. São Paulo fica a três horas dela: quando são 19h em UTC, são 16h lá. No C#, quem converte é o tipo **TimeZoneInfo**.

> [!analogia] A ligação para a tia em Lisboa
>
> São nove da noite no Recife, e você liga para a tia. Ela atende com voz de sono: lá é **meia-noite**. O momento é **um só**: vocês estão falando juntos. Os relógios na parede é que mostram números diferentes. E no meio do ano a conta muda, porque Lisboa adianta o relógio no verão e o Recife não. Quem decora "são três horas" erra durante todo o verão de lá.

```animacao
ligacao-para-lisboa-cs
```

## Converter

```csharp converter.cs
DateTimeOffset criado = new(2027, 1, 20, 19, 30, 0, TimeSpan.Zero);

foreach (string nome in new[] { "America/Sao_Paulo", "America/Manaus", "Europe/Lisbon", "Asia/Tokyo" })
{
    TimeZoneInfo fuso = TimeZoneInfo.FindSystemTimeZoneById(nome);
    DateTimeOffset local = TimeZoneInfo.ConvertTime(criado, fuso);
    Console.WriteLine($"{nome,-18} {local:dd/MM HH:mm zzz}");
}
```

```bash
dotnet run converter.cs
```

```text saída
America/Sao_Paulo  20/01 16:30 -03:00
America/Manaus     20/01 15:30 -04:00
Europe/Lisbon      20/01 19:30 +00:00
Asia/Tokyo         21/01 04:30 +09:00
```

Um instante, quatro relógios. Em Tóquio já era o dia seguinte, e por isso "pedidos de hoje" depende de **hoje onde**.

Os nomes no formato `America/Sao_Paulo` são da lista mundial de fusos, e o .NET os aceita em Linux, macOS e Windows.

## A regra de ouro

**Do acontecimento à tela**

```fluxo
Aconteceu | Pegue DateTimeOffset.UtcNow
Gravou | No banco, sempre em UTC
Comparou e ordenou | Em UTC, sem conversão
Mostrou | Converta para o fuso de quem está lendo
```

Converter só na **ponta** evita a pergunta "esta hora aqui já foi convertida?".

## A distância não é fixa

```csharp verao.cs
TimeZoneInfo lisboa = TimeZoneInfo.FindSystemTimeZoneById("Europe/Lisbon");
TimeZoneInfo sp = TimeZoneInfo.FindSystemTimeZoneById("America/Sao_Paulo");

foreach (int mes in new[] { 1, 7 })
{
    DateTimeOffset t = new(2027, mes, 20, 12, 0, 0, TimeSpan.Zero);
    TimeSpan diferenca = lisboa.GetUtcOffset(t) - sp.GetUtcOffset(t);
    Console.WriteLine($"mês {mes}: {diferenca.TotalHours} horas entre Lisboa e São Paulo");
}

DateTimeOffset antigo = new(2018, 12, 20, 12, 0, 0, TimeSpan.Zero);
Console.WriteLine($"São Paulo em dezembro de 2018: {sp.GetUtcOffset(antigo).TotalHours}");
Console.WriteLine($"São Paulo em dezembro de 2026: {sp.GetUtcOffset(antigo.AddYears(8)).TotalHours}");
```

```bash
dotnet run verao.cs
```

```text saída
mês 1: 3 horas entre Lisboa e São Paulo
mês 7: 4 horas entre Lisboa e São Paulo
São Paulo em dezembro de 2018: -2
São Paulo em dezembro de 2026: -3
```

O Brasil acabou com o horário de verão em 2019, e a distância de dezembro mudou. O `TimeZoneInfo` conhece essa **história**. Quem escreve `-3` à mão erra nas datas antigas, e errará nas futuras se a lei mudar.

## A hora que não existe

Quando o relógio adianta, uma hora some. Quando atrasa, outra acontece duas vezes:

```csharp sumiu.cs
TimeZoneInfo lisboa = TimeZoneInfo.FindSystemTimeZoneById("Europe/Lisbon");

DateTime pulada = new(2027, 3, 28, 1, 30, 0);
DateTime repetida = new(2027, 10, 31, 1, 30, 0);

Console.WriteLine($"28/03 às 1h30 não existe: {lisboa.IsInvalidTime(pulada)}");
Console.WriteLine($"31/10 às 1h30 acontece duas vezes: {lisboa.IsAmbiguousTime(repetida)}");

foreach (TimeSpan d in lisboa.GetAmbiguousTimeOffsets(repetida)) Console.WriteLine($"  {d}");
```

```bash
dotnet run sumiu.cs
```

```text saída
28/03 às 1h30 não existe: True
31/10 às 1h30 acontece duas vezes: True
  00:00:00
  01:00:00
```

Uma tarefa marcada para 1h30 pode **não rodar** em um dia e rodar **duas vezes** em outro. Se a sua lavanderia tem filial na Europa, marque tarefas noturnas em UTC, ou fora desse intervalo.

## Compromisso no futuro é diferente

"Guarde em UTC" vale para o que **já aconteceu**. Para uma reunião em Lisboa daqui a dois anos, às 10h, guarde `10h` **e** `Europe/Lisbon`. Se a lei de lá mudar, a reunião continua às dez do relógio da parede, que é o que as pessoas combinaram. Um UTC calculado hoje estaria errado.

| O que é | Guarde |
| --- | --- |
| Já aconteceu: pedido, pagamento, log | Instante em UTC |
| Compromisso futuro com hora marcada | Data e hora locais, e o nome do fuso |
| Só um dia | [DateOnly](/conceitos/datetime-datetimeoffset-e-dateonly-em-csharp) |
| Onde a pessoa está | O **nome** do fuso, no cadastro dela |

```ramos
De onde vem o fuso de quem lê?
Site ou aplicativo -> O navegador ou o celular informa. Guarde o nome
Relatório da empresa -> O fuso da matriz, escrito na configuração
Não sei -> Mostre o fuso ao lado da hora
```

> [!nao] Uma biblioteca inteira só para isso
>
> O pacote gratuito NodaTime separa em tipos diferentes a hora local, o instante e o fuso, e recusa as misturas. Vale em sistemas com agenda, turnos e vários países.

> [!atencao] O servidor está em outro fuso
>
> `DateTime.Now` no servidor dá a hora **dele**, quase sempre UTC. "Pedidos de hoje" calculado assim vira o dia às 21h de São Paulo, e o que foi vendido à noite cai no dia seguinte. Converta o agora para o fuso da loja antes de tirar a data.
