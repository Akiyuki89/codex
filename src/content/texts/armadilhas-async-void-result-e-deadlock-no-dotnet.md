> [!definicao]
>
> Três enganos causam quase todos os problemas com `async`. **async void** é um método que ninguém consegue esperar. **.Result** e **.Wait()** esperam **prendendo** a thread. E **deadlock** é o travamento em que dois lados esperam um pelo outro, para sempre.

> [!analogia] O telefone ocupado
>
> A loja tem **uma linha** de telefone. Rute liga para o fornecedor e ouve: "já retorno com o preço". Em vez de desligar, ela **fica na linha**, esperando. O fornecedor descobre o preço e liga de volta. Dá ocupado. Ele tenta de novo. Ocupado. Ela espera a resposta, e a resposta espera a linha. Os dois ficariam ali até o fim do mundo. A saída era desligar e atender quando tocasse.

```animacao
telefone-ocupado-cs
```

## Armadilha 1: .Result na thread da tela

Em um programa com janela, só uma thread mexe na tela, e a continuação de cada `await` volta para ela. Não há janela aqui, então montamos uma imitação: um balcão com **uma** atendente e uma fila.

```csharp linha.cs
using System.Collections.Concurrent;

Balcao balcao = new();

Console.WriteLine(balcao.Atender(() =>
{
    Task<decimal> preco = PrecoAsync();
    return preco.Wait(1000) ? $"preço: {preco.Result}" : "TRAVOU";
}));

static async Task<decimal> PrecoAsync()
{
    await Task.Delay(50);
    return 42m;
}

class Balcao : SynchronizationContext
{
    private readonly BlockingCollection<Action> _fila = [];

    public Balcao() => new Thread(() =>
    {
        SetSynchronizationContext(this);
        foreach (Action a in _fila.GetConsumingEnumerable()) a();
    }) { IsBackground = true }.Start();

    public override void Post(SendOrPostCallback d, object? estado) => _fila.Add(() => d(estado));

    public string Atender(Func<string> pedido)
    {
        TaskCompletionSource<string> resposta = new();
        _fila.Add(() => resposta.SetResult(pedido()));
        return resposta.Task.Result;
    }
}
```

```bash
dotnet run linha.cs
```

```text saída
TRAVOU
```

A espera era de 50 ms, e um segundo não foi suficiente. Veja por quê:

**Como se trava**

```fluxo
A atendente chama PrecoAsync | O método começa e pausa no Delay
Ela faz Wait | Fica parada, sem olhar a fila
O Delay acaba | O resto do método entra na fila dela
A fila não anda | Quem atenderia está parada no Wait
Ninguém cede | Um espera o outro
```

Com `Wait(1000)` ela desistiu depois de um segundo. Com `.Result`, que não tem prazo, a janela congelaria até alguém fechar o programa.

A classe `Balcao` é só a montagem da cena. Você não escreve isso: WPF, Windows Forms e MAUI trazem a deles.

## A saída certa

Usar `await`, e não prender ninguém:

```csharp
decimal preco = await PrecoAsync();   // libera a thread enquanto espera
```

Se você escreve uma **biblioteca**, pode proteger quem vai usá-la. `ConfigureAwait(false)` diz "não preciso voltar para a mesma thread":

```csharp
await Task.Delay(50).ConfigureAwait(false);
```

Com essa linha no lugar da outra, o exemplo de cima responde 42, porque a continuação não entra na fila da atendente. Em uma API ASP.NET Core não há esse porteiro, e o `ConfigureAwait(false)` não faz diferença. Muitas equipes não o usam nas aplicações, só nas bibliotecas.

## Armadilha 2: .Result no servidor

No ASP.NET Core, a cena acima não trava. O problema é outro: cada `.Result` prende uma thread, parada. Chegam duzentos pedidos, e são duzentas threads esperando. O .NET cria novas **devagar**, e a API inteira fica lenta com o processador quase parado. O artigo sobre [threads presas](/conceitos/pool-threads-presas-e-assincrono-de-ponta-a-ponta-no-dotnet) mostra isso com medidas.

`.Result`, `.Wait()` e `.GetAwaiter().GetResult()` são a mesma armadilha com três nomes.

## Armadilha 3: async void

Um método `async void` não devolve `Task`. Ninguém pode esperá-lo, e ninguém pega o erro dele:

```csharp vazio.cs
try
{
    AvisarAsync();
}
catch (Exception)
{
    Console.WriteLine("isto nunca aparece");
}

await Task.Delay(500);
Console.WriteLine("nem isto");

static async void AvisarAsync()
{
    await Task.Delay(50);
    throw new InvalidOperationException("sem internet");
}
```

```bash
dotnet run vazio.cs
```

```text saída
Unhandled exception. System.InvalidOperationException: sem internet
```

O `try` não pegou, e o **programa inteiro caiu**. Em uma API, isso derruba o servidor por causa de um aviso que falhou. Devolva `Task`, sempre. A exceção é o tratador de um clique de botão, que a biblioteca da tela obriga a ser `void`. Nesse, ponha um `try` em volta de tudo.

## Armadilha 4: o async void disfarçado

Você não escreveu `async void`, mas passou uma lambda `async` para quem espera uma `Action`:

```csharp disfarce.cs
List<int> pedidos = [1, 2, 3];
int salvos = 0;

pedidos.ForEach(async p =>
{
    await Task.Delay(50);
    salvos++;
});

Console.WriteLine($"com ForEach: {salvos} salvos");

await Task.Delay(300);
salvos = 0;

foreach (int p in pedidos)
{
    await Task.Delay(50);
    salvos++;
}

Console.WriteLine($"com foreach e await: {salvos} salvos");
```

```bash
dotnet run disfarce.cs
```

```text saída
com ForEach: 0 salvos
com foreach e await: 3 salvos
```

`List.ForEach` e `Parallel.ForEach` não conhecem `Task`. Use o `foreach` comum ou o `Parallel.ForEachAsync`, do artigo sobre [várias tarefas](/conceitos/varias-tarefas-whenall-whenany-e-wheneach-no-dotnet).

## Resumo das trocas

| Se você viu | Troque por |
| --- | --- |
| `tarefa.Result`, `tarefa.Wait()` | `await tarefa` |
| `Task.WaitAll(...)` | `await Task.WhenAll(...)` |
| `Thread.Sleep(...)` em método async | `await Task.Delay(...)` |
| `async void Salvar()` | `async Task SalvarAsync()` |
| `lista.ForEach(async ...)` | `foreach` com `await` |

```ramos
Estou em um método que não pode ser async. E agora?
Posso mudar a assinatura dele -> Mude. É o melhor caminho
É um construtor -> Crie um método estático CriarAsync, que faz o await e devolve o objeto
É o Main -> Ele pode ser async Task
Não há saída, é uma biblioteca antiga -> GetAwaiter().GetResult(), sabendo o custo, e longe de telas
```

> [!nao] Os analisadores ajudam
>
> O compilador já avisa quando falta um `await`. O pacote `Microsoft.VisualStudio.Threading.Analyzers` vai além e aponta `.Result`, `async void` e afins enquanto você digita. Veja como tratar [avisos como erros](/conceitos/analisadores-e-avisos-como-erros-no-dotnet).

> [!atencao] "Comigo funciona com .Result"
>
> Funciona no console, no teste e com poucos usuários. O travamento aparece na janela, e a lentidão, no dia de movimento. Quando alguém reclamar que "trava às vezes", procure por `.Result` no projeto antes de qualquer outra coisa.
