> [!definicao]
>
> Um **Channel** é uma fila feita para tarefas assíncronas. De um lado, alguém **escreve**. Do outro, alguém **lê**. Se está vazia, o leitor espera sem prender thread. Se está cheia, quem escreve espera. Os livros chamam esse arranjo de **produtor e consumidor**.

> [!analogia] A janela da cozinha
>
> Entre a cozinha e o salão há uma **janela com lugar para três pratos**. O cozinheiro põe, o garçom tira. Nenhum precisa esperar pelo outro na mesma hora. Se a janela está vazia, o garçom descansa até ouvir o sininho. Se está **cheia**, o cozinheiro para de cozinhar, e isso é bom: pratos prontos empilhados no chão não ajudam ninguém. No fim da noite, a cozinha avisa: "**saiu o último**".

```animacao
janela-da-cozinha-cs
```

## Cozinha e salão

```csharp janela.cs
using System.Threading.Channels;

Channel<string> janela = Channel.CreateBounded<string>(3);

Task cozinha = CozinharAsync(janela.Writer);
Task salao = ServirAsync(janela.Reader);

await Task.WhenAll(cozinha, salao);

static async Task CozinharAsync(ChannelWriter<string> saida)
{
    foreach (string prato in new[] { "sopa", "peixe", "pudim" })
    {
        await Task.Delay(50);
        await saida.WriteAsync(prato);
    }

    saida.Complete();
}

static async Task ServirAsync(ChannelReader<string> entrada)
{
    await foreach (string prato in entrada.ReadAllAsync())
        Console.WriteLine($"servi {prato}");

    Console.WriteLine("a cozinha fechou");
}
```

```bash
dotnet run janela.cs
```

```text saída
servi sopa
servi peixe
servi pudim
a cozinha fechou
```

O canal tem **duas pontas**, `Writer` e `Reader`. Entregue a cada um só a ponta dele: a cozinha não consegue tirar pratos, e o salão não consegue pôr.

`ReadAllAsync` é uma [sequência assíncrona](/conceitos/streams-assincronos-iasyncenumerable-no-dotnet). O laço acaba quando alguém chama `Complete` **e** a fila esvazia.

## Cheia: quem produz espera

```csharp cheia.cs
using System.Threading.Channels;

Channel<int> janela = Channel.CreateBounded<int>(3);

for (int prato = 1; prato <= 3; prato++) await janela.Writer.WriteAsync(prato);

Task quarto = janela.Writer.WriteAsync(4).AsTask();
await Task.Delay(50);
Console.WriteLine($"o quarto coube? {quarto.IsCompleted}");

int servido = await janela.Reader.ReadAsync();
await quarto;
Console.WriteLine($"saiu o {servido}, e o quarto coube");
```

```bash
dotnet run cheia.cs
```

```text saída
o quarto coube? False
saiu o 1, e o quarto coube
```

Essa freada tem nome: **contrapressão** (*backpressure*). Sem ela, um produtor rápido encheria a memória até o programa cair.

| Como criar | Comportamento |
| --- | --- |
| `CreateBounded<T>(100)` | Cabem 100. Cheia, quem escreve espera |
| `CreateUnbounded<T>()` | Sem limite. Só quando a entrada é controlada |
| `CreateUnboundedPrioritized<T>()` | Sai primeiro o de maior prioridade |

Com limite, dá para escolher outra reação. `FullMode = BoundedChannelFullMode.DropOldest`, por exemplo, joga fora o mais antigo. Serve para a posição do entregador no mapa, em que só a última importa. Para pedidos, nunca.

## Vários leitores

Cada item é entregue a **um** leitor. Pôr mais garçons divide o trabalho:

```csharp garcons.cs
using System.Collections.Concurrent;
using System.Threading.Channels;

Channel<int> janela = Channel.CreateBounded<int>(10);
ConcurrentBag<int> servidos = [];

Task[] garcons = [.. Enumerable.Range(1, 4).Select(async _ =>
{
    await foreach (int prato in janela.Reader.ReadAllAsync())
    {
        await Task.Delay(5);
        servidos.Add(prato);
    }
})];

for (int prato = 1; prato <= 100; prato++) await janela.Writer.WriteAsync(prato);
janela.Writer.Complete();

await Task.WhenAll(garcons);

Console.WriteLine($"{servidos.Count} servidos, {servidos.Distinct().Count()} diferentes");
```

```bash
dotnet run garcons.cs
```

```text saída
100 servidos, 100 diferentes
```

Nenhum prato foi servido duas vezes, e nenhum ficou na janela. Não há um `lock` no código. Com vários leitores, porém, a **ordem** de término não é garantida.

Se precisa que **todos** recebam o mesmo aviso, um canal não serve: seria um para cada ouvinte, ou o [SignalR](/conceitos/signalr-no-aspnet).

## Quando a cozinha quebra

O produtor pode avisar que parou por um **erro**. O leitor recebe o que já estava pronto e depois a exceção:

```csharp quebrou.cs
using System.Threading.Channels;

Channel<string> janela = Channel.CreateUnbounded<string>();

await janela.Writer.WriteAsync("sopa");
janela.Writer.Complete(new InvalidOperationException("acabou o gás"));

try
{
    await foreach (string prato in janela.Reader.ReadAllAsync()) Console.WriteLine($"servi {prato}");
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"cozinha parou: {e.Message}");
}
```

```bash
dotnet run quebrou.cs
```

```text saída
servi sopa
cozinha parou: acabou o gás
```

Por isso o `Complete` fica no `finally` do produtor, ou no `catch`, com o erro. Se ele não for chamado, os leitores esperam **para sempre**.

## Canal ou outra coisa

```ramos
Por onde passo o trabalho?
Entre tarefas do mesmo programa -> Channel
Uma coleção que já está completa na memória -> Parallel.ForEachAsync
Não pode se perder se o servidor reiniciar -> RabbitMQ, Kafka ou uma tabela no banco
Entre programas ou servidores -> Uma fila de mensagens de verdade
```

O canal vive na **memória**. O programa fechou, os pratos da janela sumiram. Para o que não pode se perder, veja [RabbitMQ](/conceitos/rabbitmq-com-dotnet).

> [!nao] O par com a API
>
> O uso clássico no servidor: o endpoint recebe o pedido, escreve no canal e responde na hora. Um serviço de segundo plano lê e trabalha com calma. O artigo sobre [fila em memória](/conceitos/fila-em-memoria-com-channels-no-aspnet) monta isso inteiro.

> [!atencao] TryWrite que ninguém confere
>
> `TryWrite` não espera: se a fila está cheia, ele devolve `false` e **não guarda** o item. Quem ignora a resposta perde pedidos em silêncio, só nos dias cheios. Use `await WriteAsync`, ou trate o `false`.
