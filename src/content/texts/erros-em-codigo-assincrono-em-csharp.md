> [!definicao]
>
> Quando um método `async` falha, a [exceção](/conceitos/try-catch-e-finally-em-csharp) não estoura na hora: ela fica **guardada dentro da Task**. O `await` abre a `Task` e, se houver um erro lá, lança. Quem nunca dá `await` nunca fica sabendo.

> [!analogia] A caixa de ovos
>
> Você pega a caixa na prateleira, fechada, e põe no carrinho. Um ovo está quebrado. A caixa não grita. Você só descobre **quando abre**, em casa. Quem confere antes de sair do mercado resolve ali mesmo. E quem guarda a caixa no fundo do armário sem abrir jura que está tudo bem, até o cheiro aparecer.

```animacao
caixa-de-ovos-cs
```

## O try fica em volta do await

```csharp caixa.cs
Task<int> caixa = PegarAsync();
Console.WriteLine("peguei a caixa, nada de estranho");

try
{
    int ovos = await caixa;
    Console.WriteLine($"{ovos} ovos");
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"ao abrir: {e.Message}");
}

Console.WriteLine($"a Task ficou com defeito: {caixa.IsFaulted}");

static async Task<int> PegarAsync()
{
    await Task.Delay(50);
    throw new InvalidOperationException("um ovo quebrado");
}
```

```bash
dotnet run caixa.cs
```

```text saída
peguei a caixa, nada de estranho
ao abrir: um ovo quebrado
a Task ficou com defeito: True
```

O método falhou enquanto corria, e a segunda linha do programa não notou. O erro saiu no `await`.

Agora o engano comum. Aqui falta o `await`, e o `try` não protege nada:

```csharp escapou.cs
try
{
    Task t = FalharAsync();
    Console.WriteLine("passou pelo try sem erro");
}
catch (Exception)
{
    Console.WriteLine("isto nunca aparece");
}

await Task.Delay(100);
Console.WriteLine("o programa segue, sem saber de nada");

static async Task FalharAsync() { await Task.Delay(20); throw new InvalidOperationException("quebrou"); }
```

```bash
dotnet run escapou.cs
```

```text saída
passou pelo try sem erro
o programa segue, sem saber de nada
```

O pedido falhou, e ninguém soube. Nem uma linha no log.

## Os três fins de uma Task

| `Status` | O que aconteceu | O que o `await` faz |
| --- | --- | --- |
| `RanToCompletion` | Deu certo | Entrega o resultado |
| `Faulted` | Uma exceção | Lança a exceção |
| `Canceled` | [Pediram para parar](/conceitos/cancelar-com-cancellationtoken-no-dotnet) | Lança `OperationCanceledException` |

## Várias falhas no WhenAll

`WhenAll` espera **todas** terminarem, mesmo que a primeira já tenha falhado. Se mais de uma falhou, o `await` lança só uma delas. As outras ficam na `Task`:

```csharp varias.cs
Task tudo = Task.WhenAll(
    LavarAsync("L1", false, 50),
    LavarAsync("L2", true, 50),
    LavarAsync("L3", true, 500));

try { await tudo; }
catch (Exception e)
{
    Console.WriteLine($"o await mostrou: {e.Message}");

    foreach (Exception cada in tudo.Exception!.InnerExceptions)
        Console.WriteLine($"  na Task: {cada.Message}");
}

static async Task LavarAsync(string maquina, bool falha, int ms)
{
    await Task.Delay(ms);
    if (falha) throw new InvalidOperationException($"{maquina} sem água");
}
```

```bash
dotnet run varias.cs
```

```text saída
o await mostrou: L2 sem água
  na Task: L2 sem água
  na Task: L3 sem água
```

Guarde a `Task` do `WhenAll` em uma variável, como `tudo`, para poder perguntar depois. `tudo.Exception` é uma `AggregateException`, a sacola onde cabem vários erros.

## Aproveitar o que deu certo

Às vezes uma falha não deve jogar fora as outras respostas. Trate **dentro** de cada tarefa:

```csharp aproveitar.cs
string[] lojas = ["centro", "praia", "serra"];

string[] linhas = await Task.WhenAll(lojas.Select(async loja =>
{
    try { return $"{loja}: {await EstoqueAsync(loja)} cabides"; }
    catch (InvalidOperationException e) { return $"{loja}: não respondeu ({e.Message})"; }
}));

foreach (string linha in linhas) Console.WriteLine(linha);

static async Task<int> EstoqueAsync(string loja)
{
    await Task.Delay(20);
    return loja == "praia" ? throw new InvalidOperationException("sem internet") : loja.Length * 10;
}
```

```bash
dotnet run aproveitar.cs
```

```text saída
centro: 60 cabides
praia: não respondeu (sem internet)
serra: 50 cabides
```

Outro caminho é `await tarefa.ConfigureAwait(ConfigureAwaitOptions.SuppressThrowing)`, que espera sem lançar. Depois você olha `tarefa.Status`.

## Disparar e esquecer

Às vezes você não quer esperar: mandar um aviso por e-mail não deve segurar o balcão. O nome disso é *fire and forget*. Se for mesmo necessário, o erro tem de ter **algum** lugar para ir:

```csharp esquecer.cs
Esquecer(AvisarAsync(), "aviso por e-mail");
Console.WriteLine("o balcão já atende o próximo");

await Task.Delay(150);

static async void Esquecer(Task t, string nome)
{
    try { await t; }
    catch (Exception e) { Console.WriteLine($"LOG falhou {nome}: {e.Message}"); }
}

static async Task AvisarAsync()
{
    await Task.Delay(30);
    throw new InvalidOperationException("servidor de e-mail fora do ar");
}
```

```bash
dotnet run esquecer.cs
```

```text saída
o balcão já atende o próximo
LOG falhou aviso por e-mail: servidor de e-mail fora do ar
```

Este é um dos raros `async void` aceitáveis, porque o `catch` pega tudo. Ainda assim, se o programa fechar no meio, o aviso se perde. Em uma API, prefira uma [fila em memória](/conceitos/fila-em-memoria-com-channels-no-aspnet) ou uma [tarefa hospedada](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet).

```ramos
Onde o erro vai aparecer?
Dei await na hora -> Ali mesmo, como no código comum
Guardei a Task e dei await depois -> No await
WhenAll com várias -> Um no await; todos em Exception
Nunca dei await -> Em lugar nenhum
```

> [!nao] finally e using também esperam
>
> Dentro de um `catch` ou `finally` pode haver `await`. E para fechar algo que precisa de espera, como uma conexão, existe `await using`, que chama `DisposeAsync`. É o [using](/conceitos/idisposable-e-a-instrucao-using-em-csharp) com paciência.

> [!atencao] .Result embrulha o erro
>
> Se em vez de `await` você escrever `.Result` ou `.Wait()`, o erro chega dentro de uma `AggregateException`, e o seu `catch (InvalidOperationException)` não pega. Esse é o menor dos problemas do `.Result`. Os maiores estão nas [armadilhas](/conceitos/armadilhas-async-void-result-e-deadlock-no-dotnet).
