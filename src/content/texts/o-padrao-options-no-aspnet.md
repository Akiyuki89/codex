> [!definicao]
>
> O **padrão Options** transforma uma seção da configuração em uma **classe C#**. Em vez de pescar textos pelo nome, você recebe um objeto com propriedades, tipos e regras já conferidas.

> [!analogia] A ficha da máquina
>
> Os ajustes da máquina de lavar estavam em bilhetes soltos: um diz "quarenta graus", outro diz "1200", sem dizer de quê. A Rute passou tudo para uma **ficha impressa**, com campos: temperatura, giros, tempo. Antes de abrir a loja, ela confere a ficha. Se alguém escreveu "quatrocentos graus", **a loja não abre**, e nenhuma roupa se perde.

```animacao
ficha-da-maquina-cs
```

## Da seção para a classe

```json appsettings.json
{
  "Lavagem": {
    "TemperaturaMaxima": 60,
    "PrecoPorPeca": 9.5,
    "HorarioDeCorte": "16:30"
  }
}
```

```csharp LavagemOptions.cs
using System.ComponentModel.DataAnnotations;

public class LavagemOptions
{
    [Range(20, 90)]
    public int TemperaturaMaxima { get; init; }

    [Range(0.01, 1000)]
    public decimal PrecoPorPeca { get; init; }

    public TimeOnly HorarioDeCorte { get; init; }
}
```

```csharp Program.cs
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOptions<LavagemOptions>()
    .BindConfiguration("Lavagem")
    .ValidateDataAnnotations()
    .ValidateOnStart();

var app = builder.Build();

app.MapGet("/preco/{pecas:int}", (int pecas, IOptions<LavagemOptions> opcoes) =>
    $"{pecas * opcoes.Value.PrecoPorPeca:C} (entregas até {opcoes.Value.HorarioDeCorte:HH:mm})\n");

app.Run();
```

```bash
curl -s localhost:5000/preco/4
```

```text saída
R$ 38,00 (entregas até 16:30)
```

O texto `"16:30"` virou um `TimeOnly` e o `9.5` virou `decimal`, sem você converter nada.

## Errado? Não liga

Se alguém definir 400 graus no servidor, o programa para na porta:

```bash
Lavagem__TemperaturaMaxima=400 dotnet run
```

```text saída
DataAnnotation validation failed for 'LavagemOptions' members: 'TemperaturaMaxima' with the error: 'The field TemperaturaMaxima must be between 20 and 90.'.
```

Sem o `ValidateOnStart`, a conferência só aconteceria no primeiro pedido, talvez às três da manhã.

## As três maneiras de receber

| Peça | Lê quando | Use em |
| --- | --- | --- |
| `IOptions<T>` | Uma vez, e guarda | A maioria dos casos |
| `IOptionsSnapshot<T>` | De novo a cada pedido | Ajuste que muda com o programa ligado |
| `IOptionsMonitor<T>` | Na hora, e pode avisar | Singletons e serviços de segundo plano |

Com `IOptionsSnapshot` e `IOptionsMonitor`, salvar o `appsettings.json` já vale no próximo pedido. `IOptionsSnapshot` é *scoped*, então não entra em um singleton: lá se usa `IOptionsMonitor`.

## Regra que envolve dois campos

Para conferências que os atributos não alcançam, use uma função:

```csharp trecho
builder.Services.AddOptions<LavagemOptions>()
    .BindConfiguration("Lavagem")
    .Validate(o => o.HorarioDeCorte < new TimeOnly(18, 0),
              "O horário de corte tem de ser antes de fechar a loja.")
    .ValidateOnStart();
```

> [!nao] Seção com nome errado
>
> `BindConfiguration("Lavajem")` não dá erro: a seção não existe e todos os campos ficam com zero. O `[Range]` denuncia o problema ao ligar. Sem validação, o preço seria zero, e a loja trabalharia de graça.

> [!atencao] Receber a classe direto
>
> Se `IOptions<T>` atrapalha a leitura, registre também `builder.Services.AddSingleton(s => s.GetRequiredService<IOptions<LavagemOptions>>().Value)` e peça `LavagemOptions` no construtor. Você perde a releitura ao vivo, e ganha classes de negócio sem nada de ASP.NET.
