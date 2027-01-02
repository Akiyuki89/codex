> [!definicao]
>
> **`[LoggerMessage]`** é um atributo que você põe em um método vazio. O compilador **escreve o corpo** dele: confere se o nível está ligado e, só então, monta a mensagem. O registro fica mais barato, e o modelo da mensagem é conferido na compilação.

> [!analogia] O embrulho que ninguém pediu
>
> A cada venda, o balconista embrulha um brinde, e só **depois** pergunta: "quer levar?". Quase todos dizem não, e o papel vai para o lixo. O esperto pergunta **antes**. Em uma venda, tanto faz. Em cem mil por dia, é um caminhão de papel.

```animacao
embrulho-sem-pedido-cs
```

## Medir o papel jogado fora

O nível `Debug` está **desligado** aqui. Nada vai sair na tela. Quanto se gasta mesmo assim?

```csharp medir.cs
#:package Microsoft.Extensions.Logging@10.*
using Microsoft.Extensions.Logging;

using var fabrica = LoggerFactory.Create(b => b.SetMinimumLevel(LogLevel.Information));
ILogger log = fabrica.CreateLogger("Cestos");
const int Vezes = 100_000;

Medir("com cifrão       ", i => log.LogDebug($"cesto {i} com {i * 2} peças"));
Medir("com chaves       ", i => log.LogDebug("cesto {Cesto} com {Pecas} peças", i, i * 2));
Medir("LoggerMessage    ", i => log.CestoPronto(i, i * 2));

static void Medir(string nome, Action<int> registrar)
{
    registrar(0);
    var antes = GC.GetAllocatedBytesForCurrentThread();
    for (var i = 1000; i < 1000 + Vezes; i++) registrar(i);
    Console.WriteLine($"{nome} {(GC.GetAllocatedBytesForCurrentThread() - antes) / (double)Vezes,6:0} bytes por chamada");
}

static partial class Registros
{
    [LoggerMessage(EventId = 20, Level = LogLevel.Debug, Message = "cesto {Cesto} com {Pecas} peças")]
    public static partial void CestoPronto(this ILogger log, int cesto, int pecas);
}
```

O resultado:

```text saída
com cifrão            80 bytes por chamada
com chaves            88 bytes por chamada
LoggerMessage          0 bytes por chamada
```

Nenhuma das três escreveu nada. As duas primeiras gastaram memória em **cada** chamada: uma montou o texto inteiro, a outra criou a lista de argumentos e embrulhou os dois números. A terceira perguntou antes.

## Como usar em uma classe

Com o construtor primário, o método nem precisa receber o log:

```csharp trecho
partial class Pedidos(ILogger<Pedidos> log)
{
    public void Abrir(int id, string cliente) => PedidoAberto(id, cliente);

    [LoggerMessage(Level = LogLevel.Information, Message = "Pedido {Id} aberto por {Cliente}")]
    partial void PedidoAberto(int id, string cliente);

    [LoggerMessage(Level = LogLevel.Error, Message = "Pedido {Id} não foi cobrado")]
    partial void CobrancaFalhou(Exception erro, int id);          // a exceção não entra na mensagem
}
```

## O que o compilador confere

```csharp errado.cs
#:package Microsoft.Extensions.Logging.Abstractions@10.*
using Microsoft.Extensions.Logging;

Console.WriteLine("nem chega aqui");

static partial class Registros
{
    [LoggerMessage(Level = LogLevel.Information, Message = "cesto {Cesto} pronto")]
    public static partial void CestoPronto(this ILogger log, int numero);
}
```

O resultado:

```text saída
errado.cs(9,66): warning SYSLIB1015: Argument 'numero' is not referenced from the logging message (https://learn.microsoft.com/dotnet/fundamentals/syslib-diagnostics/syslib1015)
errado.cs(8,6): error SYSLIB1014: Template 'Cesto' is not provided as argument to the logging method (https://learn.microsoft.com/dotnet/fundamentals/syslib-diagnostics/syslib1014)
…/obj/debug/Microsoft.Extensions.Logging.Generators/Microsoft.Extensions.Logging.Generators.LoggerMessageGenerator/LoggerMessage.g.cs(22,106): error CS0103: The name 'Cesto' does not exist in the current context
```

O nome na mensagem não bate com o do parâmetro. Com `LogInformation` comum, isso só aparece como um campo vazio no dia em que você precisa dele.

## Quando compensa

```ramos
Onde está este log?
Em um laço, ou em todo pedido da API -> LoggerMessage
Em biblioteca usada por outros -> LoggerMessage
Em um comando que roda dez vezes por dia -> LogInformation com chaves
```

Há outro ganho, que não aparece na medição: **todas as mensagens em um lugar só**. Fica mais fácil padronizar os nomes e achar quem registra o quê.

## A conta cara

Se o argumento já é caro de calcular, nem o gerador salva: ele é calculado **antes** da chamada.

```csharp trecho
if (log.IsEnabled(LogLevel.Debug))
    CestoDetalhado(JsonSerializer.Serialize(cesto));
```

> [!nao] CA1848 e CA2254
>
> São avisos opcionais do analisador. O primeiro sugere `LoggerMessage`. O segundo reclama de mensagem montada com `$`. Ligue o **segundo** em todo projeto: ele aponta logs que perderam os campos.

> [!atencao] Um número para cada mensagem
>
> O `EventId` ajuda a criar alertas: "avise se o evento 20 passar de cem por minuto". O texto muda com o tempo. O número, não.
