> [!definicao]
>
> **Assíncrono** em uma página: as formas que você vai escrever toda semana, e as que nunca deve.

> [!analogia] A lista na porta da cozinha
>
> "Panela no fogo? Ponha o despertador e vá picar cebola." Uma linha, e ninguém fica olhando a água ferver.

## As formas

```csharp async.cs
#:property PublishAot=false
using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Threading.Channels;
var r = Stopwatch.StartNew();

// uma depois da outra
await Lavar("camisa"); await Lavar("calça");
Marca("em fila");

// juntas
string[] prontas = await Task.WhenAll(Lavar("camisa"), Lavar("calça"), Lavar("meia"));
Marca($"juntas, {prontas.Length}");

// a que terminar primeiro, conforme ficam prontas
await foreach (var t in Task.WhenEach(Lavar("lenta", 120), Lavar("rápida", 40))) Console.WriteLine($"   chegou: {await t}");
Marca("conforme chegam");

// muitas, no máximo 3 por vez
await Parallel.ForEachAsync(Enumerable.Range(1, 9), new ParallelOptions { MaxDegreeOfParallelism = 3 }, async (i, c) => await Lavar($"{i}", 50, c));
Marca("9, de 3 em 3");

// prazo
try { await Lavar("teimosa", 5000).WaitAsync(TimeSpan.FromMilliseconds(80)); } catch (TimeoutException) { Marca("desistiu"); }

// cancelar
using var parar = new CancellationTokenSource(TimeSpan.FromMilliseconds(60));
try { await Lavar("outra", 5000, parar.Token); } catch (OperationCanceledException) { Marca("cancelou"); }

// um por vez, com await dentro (lock não deixa)
var trava = new SemaphoreSlim(1);
await trava.WaitAsync(); try { await Lavar("seda", 20); } finally { trava.Release(); }

// produzir aos poucos
await foreach (var n in Contar(3)) Console.Write($"{n} ");
Console.WriteLine();

// fila entre dois lados
var canal = Channel.CreateBounded<int>(10);
var produtor = Task.Run(async () => { for (var i = 0; i < 3; i++) await canal.Writer.WriteAsync(i); canal.Writer.Complete(); });
var soma = 0; await foreach (var n in canal.Reader.ReadAllAsync()) soma += n;
Console.WriteLine($"soma da fila: {soma}");

static async Task<string> Lavar(string peca, int ms = 100, CancellationToken c = default) { await Task.Delay(ms, c); return peca; }
static async IAsyncEnumerable<int> Contar(int ate, [EnumeratorCancellation] CancellationToken c = default)
{
    for (var i = 1; i <= ate; i++) { await Task.Delay(5, c); yield return i; }
}
void Marca(string o) { Console.WriteLine($"{o,-20} ~{Math.Round(r.ElapsedMilliseconds / 10.0) * 10} ms"); r.Restart(); }
```

O resultado:

```text saída
em fila              ~210 ms
juntas, 3            ~100 ms
   chegou: rápida
   chegou: lenta
conforme chegam      ~120 ms
9, de 3 em 3         ~160 ms
desistiu             ~80 ms
cancelou             ~60 ms
1 2 3 
soma da fila: 3
```

## O que devolver

| Assinatura | Quando |
| --- | --- |
| `Task` | Não há resultado |
| `Task<T>` | Há resultado |
| `ValueTask<T>` | Quase sempre já está pronto. Espere **uma vez** só |
| `IAsyncEnumerable<T>` | Vários, aos poucos |
| `void` | Só evento de tela. Um erro derruba o programa |

## Troque

| Em vez de | Escreva |
| --- | --- |
| `t.Result`, `t.Wait()` | `await t` |
| `Thread.Sleep(100)` | `await Task.Delay(100)` |
| `Task.WaitAll(a, b)` | `await Task.WhenAll(a, b)` |
| `Task.Run` dentro de uma API | O método com `Async` no nome |
| `foreach` com `await`, sem dependência | `WhenAll` ou `ForEachAsync` |
| `_ = Mandar()` | Uma fila com quem trate o erro |

## Erros em grupo

`WhenAll` espera **todas**, mesmo que uma falhe, e o `await` mostra só a **primeira** exceção. As outras ficam em `tarefa.Exception.InnerExceptions`.

## ConfigureAwait

Em ASP.NET, não muda nada: pode esquecer. Em **biblioteca** que outros vão usar em programas com janela, escreva `ConfigureAwait(false)`.

> [!atencao] DbContext não divide
>
> Duas consultas no mesmo `DbContext`, com `WhenAll`, dão exceção. Uma de cada vez, ou um contexto para cada uma.
