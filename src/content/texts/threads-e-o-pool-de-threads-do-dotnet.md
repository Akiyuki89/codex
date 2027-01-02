> [!definicao]
>
> Uma **thread** é uma linha de execução: um trabalhador que segue as instruções uma por uma. Todo programa começa com uma. O **pool de threads** é um grupo de trabalhadores prontos, que o .NET empresta a quem precisa e recebe de volta.

> [!analogia] O ponto de táxi
>
> Ninguém compra um carro para ir ao dentista e o joga fora na volta. Há um **ponto de táxi**. Você pega o primeiro da fila, faz a corrida, e ele **volta para o ponto**, pronto para o próximo. Se a fila esvazia, a central chama mais alguns, devagar, porque carro a mais só engarrafa a rua. O pool é o ponto. `Task.Run` é levantar a mão.

```animacao
ponto-de-taxi-cs
```

## Uma thread à mão

```csharp maquina.cs
Thread maquina = new(() =>
{
    Console.WriteLine($"  rodando em: {Thread.CurrentThread.Name}");
    Thread.Sleep(50);
    Console.WriteLine("  terminei");
});

maquina.Name = "máquina 1";
maquina.Start();
maquina.Join();

Console.WriteLine("todos em casa");
```

```bash
dotnet run maquina.cs
```

```text saída
  rodando em: máquina 1
  terminei
todos em casa
```

`Start` põe para rodar, e `Join` espera acabar, de braços cruzados. Sem o `Join`, a última linha poderia sair antes das outras.

Isto é o mais baixo que se vai. Em código novo você quase não escreve `new Thread`, e sim:

```csharp emprestada.cs
int soma = await Task.Run(() =>
{
    Console.WriteLine($"  do pool? {Thread.CurrentThread.IsThreadPoolThread}");
    return Enumerable.Range(1, 1000).Sum();
});

Console.WriteLine(soma);
```

```bash
dotnet run emprestada.cs
```

```text saída
  do pool? True
500500
```

`Task.Run` devolve resultado, repassa o erro e aceita `await`. Uma `Thread` não faz nenhuma das três coisas.

## Os mesmos carros, muitas corridas

```csharp corridas.cs
using System.Collections.Concurrent;

ConcurrentDictionary<int, int> corridasPorTaxi = new();

Task[] corridas = [.. Enumerable.Range(1, 10_000).Select(_ => Task.Run(() =>
    corridasPorTaxi.AddOrUpdate(Environment.CurrentManagedThreadId, 1, (_, n) => n + 1)))];

await Task.WhenAll(corridas);

Console.WriteLine($"corridas: {corridasPorTaxi.Values.Sum()}");
Console.WriteLine($"menos de 100 táxis? {corridasPorTaxi.Count < 100}");
```

```bash
dotnet run corridas.cs
```

```text saída
corridas: 10000
menos de 100 táxis? True
```

Dez mil trabalhos, e um punhado de threads. Se cada um criasse a sua, seriam dez mil criadas e destruídas, cada uma com a sua reserva de memória.

Quantas o pool usa? Ele começa com uma por **processador lógico** e ajusta, observando se o trabalho anda. Você não precisa configurar.

## Quantas mãos a máquina tem

Ter mais threads do que processadores não acelera contas. Se há oito processadores e cinquenta threads, elas se revezam, e cada troca custa um pouco.

| Tipo de trabalho | Quantas threads ajudam |
| --- | --- |
| Conta pesada | Cerca de uma por processador |
| Espera de rede ou banco | Nenhuma a mais: use `await` |

`Environment.ProcessorCount` diz quantos processadores o programa enxerga. Em um contêiner com limite de CPU, ele respeita o limite.

## Quem segura o programa aberto

```csharp fecha.cs
Thread demorada = new(() =>
{
    Thread.Sleep(3000);
    Console.WriteLine("isto não aparece");
});

demorada.IsBackground = true;
demorada.Start();

Console.WriteLine("fim do programa");
```

```bash
dotnet run fecha.cs
```

```text saída
fim do programa
```

Com `IsBackground = true`, a thread é de **segundo plano**: o programa fecha sem esperá-la. As do pool são todas assim. Uma `Thread` comum, sem essa linha, seguraria o programa por três segundos.

## Quando criar a sua

```ramos
Preciso de uma thread?
Espero rede, banco ou arquivo -> Não. Use await
Uma conta pesada, com uma tela aberta -> Task.Run
Muitas contas iguais -> Parallel ou PLINQ
Um trabalho que dura o programa inteiro, sem await -> Uma Thread própria, ou Task com LongRunning
Uma rotina dentro da API -> BackgroundService
```

O último caso tem um [artigo próprio](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet). Ocupar uma thread do pool para sempre é como alugar um táxi do ponto por um ano: os outros passageiros sentem falta.

## Cada thread tem a sua pilha

As variáveis locais de um método ficam na [pilha](/conceitos/stack-heap-e-boxing-em-csharp) da thread que o executa, e ninguém mais mexe nelas. Os objetos ficam na memória comum, e qualquer thread com a referência pode alterá-los. É aí que nascem os problemas dos próximos artigos, a começar pela [condição de corrida](/conceitos/condicao-de-corrida-em-csharp).

> [!nao] Não conte com o ThreadStatic
>
> Existe como guardar um valor por thread, com `ThreadLocal<T>`. Em código com `await`, ele engana, porque a continuação pode cair em outra thread. Para levar um valor junto com o fluxo assíncrono, use `AsyncLocal<T>`. É assim que o .NET leva o número de rastreamento de um pedido.

> [!atencao] Thread.Abort não existe mais
>
> Códigos antigos matavam uma thread com `Abort`. No .NET atual, ele lança `PlatformNotSupportedException`. Matar alguém no meio do serviço deixava arquivos abertos e dados pela metade. Peça para parar com um [CancellationToken](/conceitos/cancelar-com-cancellationtoken-no-dotnet).
