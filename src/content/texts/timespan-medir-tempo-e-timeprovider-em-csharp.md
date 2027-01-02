> [!definicao]
>
> **TimeSpan** é uma **duração**: quanto tempo, e não quando. **Stopwatch** é o cronômetro, para medir o que o programa gasta. **TimeProvider** é um **relógio que se pode trocar**, para testar hoje uma regra que só vale daqui a três dias.

> [!analogia] O ovo cozido
>
> Para o ovo, ninguém pergunta que horas são. Pergunta-se **quanto falta**: sete minutos. Usa-se o **cronômetro**, e não o relógio da cozinha, que alguém pode acertar no meio. E imagine uma aula de culinária: a professora não espera sete minutos na frente da turma. Ela tem um relógio de **brinquedo**, gira o ponteiro com o dedo e mostra o que acontece depois.

```animacao
ovo-de-sete-minutos-cs
```

## Duração

```csharp duracao.cs
TimeSpan lavagem = TimeSpan.FromMinutes(95);

Console.WriteLine(lavagem);
Console.WriteLine($"{lavagem.Hours}h{lavagem.Minutes}");
Console.WriteLine(lavagem.TotalMinutes);
Console.WriteLine(lavagem.Minutes);

DateTimeOffset entrou = new(2027, 1, 20, 9, 0, 0, TimeSpan.Zero);
DateTimeOffset saiu = new(2027, 1, 22, 11, 30, 0, TimeSpan.Zero);
TimeSpan ficou = saiu - entrou;

Console.WriteLine(ficou);
Console.WriteLine($"{ficou.Days} dias e {ficou.Hours} horas, ou {ficou.TotalHours} horas");
Console.WriteLine(ficou > TimeSpan.FromDays(2) ? "atrasou" : "no prazo");
Console.WriteLine(entrou + lavagem * 2);
```

```bash
dotnet run duracao.cs
```

```text saída
01:35:00
1h35
95
35
2.02:30:00
2 dias e 2 horas, ou 50,5 horas
atrasou
20/01/2027 12:10:00 +00:00
```

O texto se lê `dias.horas:minutos:segundos`. E atenção aos pares:

| | Quer dizer | Em 95 minutos |
| --- | --- | --- |
| `Minutes` | Só o **pedaço** dos minutos | 35 |
| `TotalMinutes` | A duração **inteira** em minutos | 95 |

Usar `Hours` no lugar de `TotalHours` faz uma espera de dois dias e duas horas virar "2 horas".

## Cronômetro

```csharp cronometro.cs
using System.Diagnostics;

long inicio = Stopwatch.GetTimestamp();
Thread.Sleep(120);
TimeSpan gasto = Stopwatch.GetElapsedTime(inicio);

Console.WriteLine($"passou de 110 ms? {gasto.TotalMilliseconds > 110}");

Stopwatch relogio = Stopwatch.StartNew();
Thread.Sleep(20);
relogio.Stop();
Console.WriteLine($"passou de 15 ms? {relogio.ElapsedMilliseconds > 15}");
```

```bash
dotnet run cronometro.cs
```

```text saída
passou de 110 ms? True
passou de 15 ms? True
```

Por que não `DateTime.Now - antes`? Porque o relógio da máquina é **acertado** de tempos em tempos pela internet. Se isso acontecer no meio, a medida pode dar até negativa. O cronômetro só anda para a frente.

Ele serve para ter uma ideia. Para comparar duas formas de escrever um código, use o [BenchmarkDotNet](/conceitos/medir-com-benchmarkdotnet).

## O relógio que atrapalha o teste

A regra da Rute: depois de **três dias** pronta, a roupa paga taxa de guarda. O código ingênuo usa a hora direto:

```csharp
public bool CobraGuarda => DateTimeOffset.UtcNow - ProntaEm > TimeSpan.FromDays(3);
```

Como testar? Esperar três dias não dá. A saída é **receber** o relógio, em vez de olhar a parede:

```csharp guarda.cs
RelogioDeMentira relogio = new(new(2027, 1, 20, 9, 0, 0, TimeSpan.Zero));
Peca peca = new(relogio);

Console.WriteLine($"no mesmo dia: {peca.CobraGuarda}");

relogio.Adiantar(TimeSpan.FromDays(4));
Console.WriteLine($"quatro dias depois: {peca.CobraGuarda}");

Peca deVerdade = new(TimeProvider.System);
Console.WriteLine($"com o relógio real: {deVerdade.CobraGuarda}");

class Peca(TimeProvider relogio)
{
    private readonly DateTimeOffset _prontaEm = relogio.GetUtcNow();

    public bool CobraGuarda => relogio.GetUtcNow() - _prontaEm > TimeSpan.FromDays(3);
}

class RelogioDeMentira(DateTimeOffset agora) : TimeProvider
{
    private DateTimeOffset _agora = agora;
    public override DateTimeOffset GetUtcNow() => _agora;
    public void Adiantar(TimeSpan quanto) => _agora += quanto;
}
```

```bash
dotnet run guarda.cs
```

```text saída
no mesmo dia: False
quatro dias depois: True
com o relógio real: False
```

`TimeProvider` é uma [classe abstrata](/conceitos/classes-abstratas-em-csharp) do próprio .NET, desde a versão 8. `TimeProvider.System` é o relógio de verdade. O de mentira gira o ponteiro com o dedo, e quatro dias passam em um instante.

Não é preciso escrever o seu: o pacote `Microsoft.Extensions.TimeProvider.Testing` traz o `FakeTimeProvider`, que também controla esperas e temporizadores. Ele aparece em [testar tempo e sorte](/conceitos/testar-tempo-sorte-e-codigo-assincrono-no-dotnet).

## Qual ferramenta

| Pergunta | Use |
| --- | --- |
| Que dia ou hora é? | `TimeProvider`, ou `DateTimeOffset.UtcNow` |
| Quanto tempo entre dois momentos? | Subtração, que dá `TimeSpan` |
| Quanto este trecho demorou? | `Stopwatch` |
| Repetir a cada cinco minutos | `PeriodicTimer` |
| Desistir depois de dez segundos | [CancellationTokenSource](/conceitos/cancelar-com-cancellationtoken-no-dotnet) com prazo |

```ramos
Recebo o relógio ou uso UtcNow?
Há uma regra que depende do tempo -> Receba TimeProvider
Uma hora escrita em um log -> UtcNow serve
Há testes que às vezes falham perto da meia-noite -> Receba TimeProvider
```

> [!nao] Um dia nem sempre tem 24 horas
>
> `data.AddDays(1)` em UTC soma 24 horas exatas. No fuso de um lugar com horário de verão, o "mesmo horário amanhã" pode estar a 23 ou 25 horas. Para "amanhã às 9h", some no dia do calendário e converta depois, como em [fusos](/conceitos/fusos-horarios-em-csharp).

> [!atencao] TimeSpan.Parse("24:00:00")
>
> Parece um dia, e é lido como **24 dias**: quando a hora passa de 23, o primeiro número vira dia. E `"24:00"`, sem os segundos, lança erro. Ao ler durações de um arquivo, diga o formato com `ParseExact`, ou guarde um número com a unidade no nome: `minutosDeEspera`.
