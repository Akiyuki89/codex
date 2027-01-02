> [!definicao]
>
> Quando há várias `Task` em andamento, três métodos combinam a espera. **Task.WhenAll** espera **todas**. **Task.WhenAny** espera **a primeira**. **Task.WhenEach** entrega **uma por uma**, conforme terminam.

> [!analogia] O almoço de domingo
>
> Cada irmão vem de um bairro. Há três jeitos de tocar o almoço. Servir **quando todos chegarem**, e a comida espera pelo mais atrasado. Abrir a porta para **o primeiro**, porque só é preciso alguém para pôr a mesa. Ou **receber cada um** na hora em que toca a campainha, com um abraço e um copo d'água. Em nenhum deles você busca um irmão, volta, e só então sai para buscar o outro.

```animacao
almoco-de-domingo-cs
```

## WhenAll: todos na mesa

```csharp todos.cs
Task<string> ana = VirAsync("Ana", 300);
Task<string> beto = VirAsync("Beto", 100);
Task<string> caio = VirAsync("Caio", 200);

string[] mesa = await Task.WhenAll(ana, beto, caio);

Console.WriteLine($"na mesa: {string.Join(", ", mesa)}");

static async Task<string> VirAsync(string nome, int ms)
{
    await Task.Delay(ms);
    Console.WriteLine($"  chegou {nome}");
    return nome;
}
```

```bash
dotnet run todos.cs
```

```text saída
  chegou Beto
  chegou Caio
  chegou Ana
na mesa: Ana, Beto, Caio
```

Compare as duas ordens. Chegaram Beto, Caio e Ana. Na lista, estão **na ordem do pedido**: Ana, Beto, Caio. Você não precisa descobrir de quem é cada resultado.

Com uma lista, o casal é `Select` e `WhenAll`:

```csharp lista.cs
string[] pecas = ["camisa", "calça", "edredom"];

decimal[] precos = await Task.WhenAll(pecas.Select(PrecoAsync));

foreach ((string peca, decimal preco) in pecas.Zip(precos))
    Console.WriteLine($"{peca}: {preco:N2}");

static async Task<decimal> PrecoAsync(string peca)
{
    await Task.Delay(50);
    return peca switch { "camisa" => 9.50m, "calça" => 12m, _ => 42m };
}
```

```bash
dotnet run lista.cs
```

```text saída
camisa: 9,50
calça: 12,00
edredom: 42,00
```

## WhenAny: o primeiro que chegar

`WhenAny` devolve **a tarefa** vencedora, e não o resultado. Por isso há um segundo `await`:

```csharp primeiro.cs
Task<string> centro = ConsultarAsync("loja do centro", 400);
Task<string> praia = ConsultarAsync("loja da praia", 100);

Task<string> vencedora = await Task.WhenAny(centro, praia);

Console.WriteLine($"respondeu antes: {await vencedora}");
Console.WriteLine($"a outra terminou? {centro.IsCompleted}");

static async Task<string> ConsultarAsync(string loja, int ms) { await Task.Delay(ms); return loja; }
```

```bash
dotnet run primeiro.cs
```

```text saída
respondeu antes: loja da praia
a outra terminou? False
```

A perdedora **continua rodando**. Ninguém a mandou parar. Se ela gasta algo, peça para parar com um [CancellationToken](/conceitos/cancelar-com-cancellationtoken-no-dotnet).

Muita gente usa `WhenAny` com um `Task.Delay` para fazer um prazo. Para uma tarefa só, há coisa pronta:

```csharp prazo.cs
Task<string> lenta = ConsultarAsync(2000);

try
{
    Console.WriteLine(await lenta.WaitAsync(TimeSpan.FromMilliseconds(200)));
}
catch (TimeoutException)
{
    Console.WriteLine("desisti de esperar");
}

static async Task<string> ConsultarAsync(int ms) { await Task.Delay(ms); return "resposta"; }
```

```bash
dotnet run prazo.cs
```

```text saída
desisti de esperar
```

## WhenEach: a campainha

Quer mostrar cada resultado assim que ele fica pronto? `Task.WhenEach`, que existe desde o .NET 9, entrega as tarefas na ordem de **chegada**:

```csharp campainha.cs
Task<string>[] irmaos = [VirAsync("Ana", 300), VirAsync("Beto", 100), VirAsync("Caio", 200)];

await foreach (Task<string> chegou in Task.WhenEach(irmaos))
    Console.WriteLine($"entra, {await chegou}!");

static async Task<string> VirAsync(string nome, int ms) { await Task.Delay(ms); return nome; }
```

```bash
dotnet run campainha.cs
```

```text saída
entra, Beto!
entra, Caio!
entra, Ana!
```

O `await foreach` é um laço que espera entre um item e outro. Ele tem artigo próprio, o de [streams assíncronos](/conceitos/streams-assincronos-iasyncenumerable-no-dotnet).

Antes do .NET 9, fazia-se isso com um `WhenAny` dentro de um `while`, tirando a vencedora da lista. Você ainda vai ver esse código.

## Qual dos três

| Pergunta | Use | O que volta |
| --- | --- | --- |
| Preciso de todos os resultados? | `WhenAll` | Um array, na ordem do pedido |
| Serve o primeiro? | `WhenAny` | A `Task` que terminou |
| Quero tratar cada um assim que sair? | `WhenEach` | As `Task`, na ordem de chegada |
| Uma tarefa só, com prazo? | `WaitAsync` | O resultado, ou `TimeoutException` |

## Mil de uma vez é demais

`WhenAll` não limita nada. Com mil itens, saem mil pedidos no mesmo instante, e o servidor do outro lado recusa ou cai. Para pôr um teto, use `Parallel.ForEachAsync`:

```csharp teto.cs
int agora = 0, maximo = 0;
Lock trava = new();

ParallelOptions opcoes = new() { MaxDegreeOfParallelism = 4 };

await Parallel.ForEachAsync(Enumerable.Range(1, 40), opcoes, async (pedido, parar) =>
{
    lock (trava) { agora++; maximo = Math.Max(maximo, agora); }
    await Task.Delay(20, parar);
    lock (trava) { agora--; }
});

Console.WriteLine($"ao mesmo tempo, no máximo: {maximo}");
```

```bash
dotnet run teto.cs
```

```text saída
ao mesmo tempo, no máximo: 4
```

O `lock` protege os contadores, e o assunto aparece [mais adiante](/conceitos/lock-monitor-e-o-tipo-lock-no-dotnet). Outra forma de limitar é o [SemaphoreSlim](/conceitos/semaphoreslim-mutex-e-readerwriterlockslim-no-dotnet).

```ramos
Posso disparar tudo junto?
São poucas, e uma não depende da outra -> Sim, com WhenAll
São centenas -> Só com limite
Uma usa o resultado da outra -> Não. Um await depois do outro
Todas usam o mesmo DbContext do EF Core -> Não. Ele atende uma operação por vez
```

> [!nao] Select é preguiçoso
>
> `pecas.Select(PrecoAsync)` sozinho não chama nada, por causa da [execução adiada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp). Quem percorre é o `WhenAll`. Se você precisa guardar as tarefas e usá-las duas vezes, termine com `.ToArray()`. Sem isso, cada passada **dispara tudo de novo**.

> [!atencao] O await dentro do foreach
>
> `foreach (var p in pecas) await PrecoAsync(p);` está certo e faz **uma por vez**. Com cem itens de 50 ms, são cinco segundos. Se eles não dependem um do outro, é tempo jogado fora. Procure por esse par quando uma tela demorar sem motivo.
