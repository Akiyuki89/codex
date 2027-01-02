> [!definicao]
>
> Cada `Task<T>` é um objeto criado na memória. **ValueTask<T>** é um embrulho mais leve: se o resultado **já está pronto**, ela o carrega direto, sem criar objeto. Se for preciso esperar, ela leva uma `Task` dentro e funciona igual.

> [!analogia] O remédio na prateleira
>
> Na farmácia, quase todo mundo pede o mesmo analgésico. Ele está **na prateleira**: a atendente entrega na hora, e ninguém preenche papel. Só quando o remédio vem do depósito é que ela faz uma **ficha de encomenda**, para você voltar com ela. Fazer ficha para entregar o que já está na mão seria desperdício de papel. Agora, com dois clientes por dia, a economia de papel não muda a vida de ninguém.

```animacao
remedio-na-prateleira-cs
```

## O papel gasto à toa

Um método que consulta uma memória antes de ir ao banco quase sempre responde na hora. Vamos contar os bytes que mil consultas criam:

```csharp farmacia.cs
Dictionary<string, decimal> prateleira = new() { ["analgésico"] = 9.50m };

Medir("Task", () => { for (int i = 0; i < 1000; i++) ComTask("analgésico").GetAwaiter().GetResult(); });
Medir("ValueTask", () => { for (int i = 0; i < 1000; i++) ComValueTask("analgésico").GetAwaiter().GetResult(); });

async Task<decimal> ComTask(string nome)
{
    if (prateleira.TryGetValue(nome, out decimal preco)) return preco;
    await Task.Delay(100);
    return 0;
}

async ValueTask<decimal> ComValueTask(string nome)
{
    if (prateleira.TryGetValue(nome, out decimal preco)) return preco;
    await Task.Delay(100);
    return 0;
}

static void Medir(string nome, Action acao)
{
    acao();
    long antes = GC.GetAllocatedBytesForCurrentThread();
    acao();
    Console.WriteLine($"{nome}: {GC.GetAllocatedBytesForCurrentThread() - antes} bytes");
}
```

```bash
dotnet run -c Release farmacia.cs
```

```text saída
Task: 81360 bytes
ValueTask: 0 bytes
```

Os dois métodos são iguais, fora o tipo de retorno. Com `Task`, cada chamada criou um objeto, mesmo com o preço na mão. Com `ValueTask`, nenhum.

Os métodos do laço usam `GetAwaiter().GetResult()` só para medir, porque já se sabe que a resposta está pronta. Não copie isso para o seu código. O motivo está nas [armadilhas](/conceitos/armadilhas-async-void-result-e-deadlock-no-dotnet).

Objetos criados são serviço para o [coletor de lixo](/conceitos/o-coletor-de-lixo-do-dotnet). Mil não fazem diferença. Milhões por minuto, fazem.

## Usar é igual

```csharp usar.cs
Dictionary<string, decimal> prateleira = [];

Console.WriteLine(await PrecoAsync("xarope"));
Console.WriteLine(await PrecoAsync("xarope"));

ValueTask<decimal> PrecoAsync(string nome)
{
    return prateleira.TryGetValue(nome, out decimal preco)
        ? new ValueTask<decimal>(preco)
        : new ValueTask<decimal>(EncomendarAsync(nome));
}

async Task<decimal> EncomendarAsync(string nome)
{
    Console.WriteLine("  (veio do depósito)");
    await Task.Delay(50);
    return prateleira[nome] = 22m;
}
```

```bash
dotnet run usar.cs
```

```text saída
  (veio do depósito)
22
22
```

Quem chama escreve `await` e pronto. Aqui aparecem as duas formas de criar: com um **valor** pronto ou com uma **Task** dentro. Na prática, o mais comum é escrever `async ValueTask<decimal>` e deixar o compilador escolher.

## As três proibições

A leveza tem um custo. Um `ValueTask` pode ser **reaproveitado** por quem o criou, logo depois do primeiro `await`. Por isso:

| Não faça | Por quê |
| --- | --- |
| Dois `await` no mesmo `ValueTask` | Na segunda vez, ele pode já ser de outra operação |
| Guardar em um campo ou lista | Mesmo motivo |
| `.Result` antes de terminar | Não há garantia de que ele espere |

Precisa de alguma dessas coisas? Converta uma vez, e use a `Task`:

```csharp converter.cs
Task<int> guardada = ContarAsync().AsTask();

Console.WriteLine(await guardada + await guardada);

int[] juntas = await Task.WhenAll(ContarAsync().AsTask(), ContarAsync().AsTask());
Console.WriteLine(juntas.Length);

static async ValueTask<int> ContarAsync()
{
    await Task.Delay(20);
    return 21;
}
```

```bash
dotnet run converter.cs
```

```text saída
42
2
```

O `WhenAll` só aceita `Task`, e a conversão resolve.

## Quando vale

```ramos
Task ou ValueTask?
É um método comum, que vai ao banco ou à rede -> Task
Quase sempre responde da memória e é chamado o tempo todo -> ValueTask
Uma interface da biblioteca já pede ValueTask -> ValueTask
Não medi nada -> Task
```

Você vai encontrar `ValueTask` pronto em vários lugares do .NET: no `DisposeAsync`, no `await foreach`, no `Parallel.ForEachAsync` e nos [Channels](/conceitos/channels-a-esteira-entre-tarefas-no-dotnet). Em todos, um `await` na hora é o uso certo.

> [!nao] O .NET já guarda alguns prontos
>
> `Task.CompletedTask` é uma `Task` terminada que todos dividem, sem criar nada. Resultados `bool`, `null` e alguns números pequenos também têm uma `Task` guardada. Por isso um método que devolve `Task<bool>` raramente ganha com a troca.

> [!atencao] Trocar tudo por ValueTask
>
> O `ValueTask` é maior para copiar e tem regras que o compilador não cobra com um erro. Trocado em toda parte, deixa o código mais frágil e, onde há espera de verdade, até um pouco mais caro. Meça primeiro, com o [BenchmarkDotNet](/conceitos/medir-com-benchmarkdotnet).
