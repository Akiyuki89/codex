> [!definicao]
>
> O ASP.NET atende os pedidos com um **grupo de threads**, o *thread pool*. Com `await`, a thread é **devolvida** enquanto o banco pensa. Com `.Result`, ela fica **parada, segurando o lugar**. Com gente suficiente, acabam as threads, e a API para de atender, mesmo sem trabalhar.

> [!analogia] Os garçons no balcão da cozinha
>
> Dezesseis garçons. Um anota o pedido, leva à cozinha, e **volta ao salão**: dá conta de dez mesas. No outro restaurante, cada um fica **de pé na porta da cozinha** até o prato sair. Com dezesseis pratos no fogo, ninguém atende a porta. O salão está cheio, os garçons estão parados, e nada anda.

```animacao
garcons-na-cozinha-cs
```

## Ver acontecer

As duas rotas esperam 200 ms, como quem chama um banco. Uma prende a thread. A outra, não.

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();

app.MapGet("/presa", () => { Banco().Wait(); return "ok"; });              // ✘ espera parada
app.MapGet("/solta", async () => { await Banco(); return "ok"; });         // ✔ devolve a thread
app.MapGet("/threads", () => $"{ThreadPool.ThreadCount} threads");
app.Run();

static Task Banco() => Task.Delay(200);
```

```bash
carga() {
  inicio=$(date +%s%N)
  curl -s --parallel --parallel-immediate --parallel-max 300 -o /dev/null -w '%{time_total}\n' "localhost:5000/$1?[1-300]" > tempos.txt
  fim=$(date +%s%N)
  sort -n tempos.txt | awk -v n="$1" -v t=$(( (fim - inicio) / 1000000 )) '{a[NR]=$1} END {printf "%s: 300 pedidos em %5d ms, o mais lento em %.1f s\n", n, t, a[NR]}'
  curl -s localhost:5000/threads; echo
}
curl -s -o /dev/null localhost:5000/solta
carga solta
carga presa
```

```text saída
solta: 300 pedidos em   246 ms, o mais lento em 0.2 s
17 threads
presa: 300 pedidos em  2126 ms, o mais lento em 2.1 s
74 threads
```

O trabalho era **o mesmo**: esperar 200 ms. A rota presa levou várias vezes mais, e fez o pool crescer. Ele começa com uma thread por núcleo, e cria outras **aos poucos**, porque muitas threads também pesam.

Em produção, a fila não para de chegar. O pool nunca alcança, e a API fica fora do ar com o processador em 10%.

## Onde se esconde

| Código | Conserto |
| --- | --- |
| `tarefa.Result`, `.Wait()` | `await tarefa` |
| `tarefa.GetAwaiter().GetResult()` | `await tarefa` |
| `Thread.Sleep` | `await Task.Delay` |
| `db.Pedidos.ToList()` | `await db.Pedidos.ToListAsync()` |
| `File.ReadAllText` | `await File.ReadAllTextAsync` |
| `lock` em volta de algo demorado | `SemaphoreSlim` com `WaitAsync` |

O `await` precisa ir **de ponta a ponta**. Um único `.Result` no meio da corrente desfaz o trabalho de todos.

## Task.Run não resolve

```csharp trecho
app.MapGet("/x", async () => await Task.Run(() => banco.ConsultaSincrona()));   // ✘ prende outra thread
```

Você tirou o garçom da porta, e pôs **outro garçom** no lugar. Em uma API, `Task.Run` quase nunca ajuda. Serve em programas com janela, para não congelar a tela.

## Como confirmar

**O diagnóstico**

```fluxo
Tudo lento, processador baixo -> dotnet-counters -> Fila e número de threads subindo -> dotnet-dump, clrstack -all -> Centenas paradas no mesmo lugar
```

No `dotnet-counters`, olhe `thread_pool.queue.length` e `thread_pool.thread.count`. Threads que sobem uma ou duas por segundo, sem parar, são a assinatura desse problema.

## O outro pool

As **conexões** com o banco também são um grupo, com cem lugares no padrão do Npgsql. Quem esquece um `await using` **não devolve** a sua, e a centésima primeira espera 15 segundos e falha. Por isso, menos tempo com a conexão aberta vale mais que um pool maior. Nunca chame um serviço lento **no meio** de uma transação.

> [!nao] O remendo
>
> `ThreadPool.SetMinThreads(200, 200)` na partida faz o pool começar maior. Alivia enquanto você conserta. Cada thread gasta memória, e o defeito continua lá.

> [!atencao] Chamar código antigo sem async
>
> Às vezes, a biblioteca só tem a versão parada. Limite quantas rodam juntas, com um `SemaphoreSlim`, para ela não levar a API inteira. E abra um pedido para quem a mantém.
