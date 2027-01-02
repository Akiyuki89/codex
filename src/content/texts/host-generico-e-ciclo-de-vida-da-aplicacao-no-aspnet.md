> [!definicao]
>
> O **host** é a parte do .NET que **liga as peças na ordem certa**, mantém o programa de pé e o desliga com cuidado. O `WebApplication` que você usa desde a primeira API é um host com um servidor web dentro.

> [!analogia] Quem abre e fecha a loja
>
> De manhã, alguém acende a luz, liga a caldeira, espera aquecer e **só então** vira a placa para "aberto". À noite, vira a placa primeiro, **termina a roupa que está na máquina** e por último apaga a luz. Se alguém puxar o disjuntor, a roupa fica pela metade, molhada. O host é quem tem a chave.

```animacao
abre-e-fecha-a-loja-cs
```

## Os momentos da vida

```csharp Program.cs
var app = WebApplication.Create(args);
var vida = app.Lifetime;

vida.ApplicationStarted.Register(() => Console.WriteLine("> placa: aberto"));
vida.ApplicationStopping.Register(() => Console.WriteLine("> placa: fechado, terminando as máquinas"));
vida.ApplicationStopped.Register(() => Console.WriteLine("> luz apagada"));

Console.WriteLine("> acendendo a luz");

app.MapGet("/", () => "oi");
app.MapPost("/fechar", () => vida.StopApplication());

app.Run();

Console.WriteLine("> porta trancada");
```

```bash
curl -s -X POST localhost:5000/fechar
```

```text saída
> acendendo a luz
> placa: aberto
> placa: fechado, terminando as máquinas
> luz apagada
> porta trancada
```

A última linha mostra que `app.Run()` **segura** o programa. O que vem depois só roda ao desligar.

O endereço `/fechar` está aqui para o exemplo. Em um servidor de verdade, ninguém de fora deve poder desligar nada.

## Quem manda parar

| Situação | O que chega ao programa |
| --- | --- |
| Você aperta Ctrl+C | Sinal `SIGINT` |
| O Docker ou o Kubernetes troca a versão | Sinal `SIGTERM` |
| O próprio código pede | `StopApplication()` |
| A máquina desliga de repente, ou `kill -9` | Nada: não dá tempo de reagir |

Nos três primeiros, o host para de aceitar pedidos novos e espera os que estão no meio, por até **30 segundos**. Dá para mudar:

```csharp trecho
builder.Services.Configure<HostOptions>(o =>
    o.ShutdownTimeout = TimeSpan.FromSeconds(60));
```

Como aproveitar bem esse prazo está em [Desligamento gracioso](/conceitos/desligamento-gracioso-no-aspnet).

## O mesmo host, sem web

Um programa que só processa uma fila, sem atender ninguém pela rede, usa o host também. Ele ganha configuração, logs e injeção de dependência iguais:

```csharp contador/Program.cs
var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddHostedService<Contador>();
builder.Logging.SetMinimumLevel(LogLevel.Warning);

await builder.Build().RunAsync();

class Contador(IHostApplicationLifetime vida) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken parar)
    {
        for (var i = 1; i <= 3; i++)
        {
            Console.WriteLine($"cesto {i} processado");
            await Task.Delay(100, parar);
        }
        vida.StopApplication();
    }
}
```

```xml contador/Contador.csproj
<Project Sdk="Microsoft.NET.Sdk.Worker">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.Extensions.Hosting" Version="10.*" />
  </ItemGroup>
</Project>
```

O resultado:

```text saída
cesto 1 processado
cesto 2 processado
cesto 3 processado
```

O `dotnet new worker` cria esse projeto para você. O trabalho de segundo plano tem [artigo próprio](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet).

> [!nao] Trabalho pesado antes do Run
>
> Preparar cache por dois minutos antes do `app.Run()` deixa a porta fechada todo esse tempo, e o orquestrador pode achar que o programa morreu e reiniciá-lo em círculo. Ligue rápido e avise que ainda não está pronto com um [health check](/conceitos/health-checks-no-aspnet).

> [!atencao] `Main` continua existindo
>
> O arquivo `Program.cs` é um programa C# comum. Você pode ter `if`, `try` e `return` nele, e é comum embrulhar tudo em um `try` para anotar no log o erro que impediu a aplicação de ligar.
