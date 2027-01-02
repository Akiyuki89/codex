> [!definicao]
>
> **Task** é um objeto que representa um trabalho em andamento: pode estar correndo, terminado ou com defeito. **await** espera a `Task` terminar, sem prender a thread, e entrega o resultado. **async** é a palavra que se põe no método para poder usar `await` lá dentro.

> [!analogia] O aparelhinho da lanchonete
>
> Você pede o sanduíche e recebe um **aparelhinho que vibra**. Ele não é o sanduíche: é a promessa dele. Com o aparelho na mão, você pega mesa, lava as mãos, conversa. Quando vibra, você vai ao balcão e troca o aparelho pelo **sanduíche**. O aparelho é a `Task`. Ir ao balcão quando vibra é o `await`. E o lanche começou a ser feito quando você **pediu**, não quando foi buscar.

```animacao
aparelhinho-que-vibra-cs
```

## O primeiro método assíncrono

```csharp lanche.cs
int gramas = await PesarAsync(4);
Console.WriteLine($"{gramas} g");

static async Task<int> PesarAsync(int pecas)
{
    Console.WriteLine("pesando...");
    await Task.Delay(100);
    return pecas * 300;
}
```

```bash
dotnet run lanche.cs
```

```text saída
pesando...
1200 g
```

Peça por peça:

- `async` avisa que o método tem esperas dentro.
- `Task<int>` é o que ele devolve: a promessa de um `int`. Dentro, você escreve `return` com o número puro, e o C# embrulha.
- `Task.Delay(100)` é uma espera de 100 ms que não prende ninguém. Nos exemplos, ele faz o papel do banco ou da rede.
- `await` na chamada **desembrulha**: de `Task<int>` sai `int`.

O nome termina em `Async`, por costume. Quem chama vê na hora que precisa de `await`.

## O que cada tipo de retorno diz

| Escreva | Quando |
| --- | --- |
| `Task` | O método faz algo e não devolve valor. É o `void` do mundo assíncrono |
| `Task<T>` | Devolve um valor do tipo `T` no fim |
| [ValueTask<T>](/conceitos/valuetask-e-quando-usar-no-dotnet) | Caso especial, quando a resposta quase sempre já está pronta |
| `async void` | Quase nunca. Veja as [armadilhas](/conceitos/armadilhas-async-void-result-e-deadlock-no-dotnet) |

## O trabalho começa na chamada

Este é o ponto que mais confunde. Veja a ordem:

```csharp ordem.cs
Console.WriteLine("1. antes de pedir");

Task<string> aparelho = PrepararAsync();

Console.WriteLine($"3. pronto? {aparelho.IsCompleted}");

string lanche = await aparelho;

Console.WriteLine($"5. recebi: {lanche}");
Console.WriteLine($"6. pronto? {aparelho.IsCompleted}");

static async Task<string> PrepararAsync()
{
    Console.WriteLine("2. a cozinha começou");
    await Task.Delay(100);
    Console.WriteLine("4. a cozinha terminou");
    return "sanduíche";
}
```

```bash
dotnet run ordem.cs
```

```text saída
1. antes de pedir
2. a cozinha começou
3. pronto? False
4. a cozinha terminou
5. recebi: sanduíche
6. pronto? True
```

A chamada entrou no método e rodou até o **primeiro `await`**. Ali, como havia o que esperar, ela voltou com o aparelho na mão, e a linha 3 apareceu. O resto do método rodou depois.

Por isso há duas maneiras de escrever, com efeitos diferentes:

```csharp
await LavarAsync();          // espera acabar
await SecarAsync();          // só então começa esta

Task lavar = LavarAsync();   // começa
Task passar = PassarAsync(); // começa também
await lavar;
await passar;
```

Use a primeira quando um passo **depende** do outro. Use a segunda quando são independentes. Para muitas, há o [WhenAll](/conceitos/varias-tarefas-whenall-whenany-e-wheneach-no-dotnet).

## Esquecer o await

Sem `await`, o programa não espera, e você fica com o aparelho no lugar do lanche:

```csharp esqueci.cs
Console.WriteLine(PesarAsync(4));
PesarAsync(2);
Console.WriteLine("fim");

static async Task<int> PesarAsync(int pecas)
{
    await Task.Delay(100);
    Console.WriteLine($"pesei {pecas}");
    return pecas * 300;
}
```

```bash
dotnet run esqueci.cs
```

```text saída
esqueci.cs(2,1): warning CS4014: Because this call is not awaited, execution of the current method continues before the call is completed. Consider applying the 'await' operator to the result of the call.
System.Runtime.CompilerServices.AsyncTaskMethodBuilder`1+AsyncStateMachineBox`1[System.Int32,Program+<<<Main>$>g__PesarAsync|0_0>d]
fim
```

Três sintomas em um exemplo só:

1. No lugar de 1200, saiu um **nome interno** do .NET: o do aparelhinho, e não o do lanche.
2. "pesei" nunca apareceu. O programa terminou antes, e as tarefas morreram junto.
3. O compilador avisou, com o código `CS4014`. Leve esse aviso a sério: ele quase sempre aponta um defeito.

## De onde vêm as Tasks

No dia a dia, você raramente cria uma do zero. Elas chegam das bibliotecas:

```csharp prontas.cs
await File.WriteAllTextAsync("aviso.txt", "Fechado na segunda");
string aviso = await File.ReadAllTextAsync("aviso.txt");
Console.WriteLine(aviso);

int soma = await Task.Run(() => Enumerable.Range(1, 1000).Sum());
Console.WriteLine(soma);

int pronto = await Task.FromResult(42);
Console.WriteLine(pronto);
```

```bash
dotnet run prontas.cs
```

```text saída
Fechado na segunda
500500
42
```

- Arquivos, rede e banco têm métodos terminados em `Async`. Prefira-os.
- `Task.Run` manda uma **conta pesada** para outra thread. Serve para não congelar uma tela.
- `Task.FromResult` embrulha um valor que você já tem. É útil em testes.

```ramos
Ponho Task.Run em volta?
O método já termina em Async -> Não. Use await direto
É uma conta pesada e há uma tela que não pode travar -> Sim
É uma API, e a conta é curta -> Não. Só troca uma thread por outra
```

> [!nao] O async sobe
>
> Quem usa `await` precisa ser `async`, e quem o chama também. Isso sobe até o começo do programa, e está certo assim: o ASP.NET Core chama o seu método com `await`. Em um programa de console, as [instruções de nível superior](/conceitos/instrucoes-de-nivel-superior-e-o-metodo-main-em-csharp) já aceitam `await`.

> [!atencao] async sem await dentro
>
> Um método `async` que não espera nada roda inteiro de uma vez, como um comum, e ainda paga o embrulho. A palavra `async` **não** manda nada para segundo plano. Se não há o que esperar, tire o `async` e devolva o valor.
