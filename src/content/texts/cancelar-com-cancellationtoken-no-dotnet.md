> [!definicao]
>
> No .NET, ninguém interrompe um trabalho à força. Quem quer parar **avisa**, e o trabalho confere o aviso e encerra em um ponto seguro. O **CancellationTokenSource** é o botão que dá o aviso. O **CancellationToken** é a lâmpada que o trabalho olha.

> [!analogia] A cordinha do ônibus
>
> Você quer descer e **puxa a cordinha**. Acende o aviso de parada no painel. O motorista não freia no meio do cruzamento: ele vê a luz e para **no próximo ponto**. Se ele não olhar o painel, nada acontece, por mais que você puxe. E a mesma luz serve para todos os passageiros. Puxar duas vezes não muda nada.

```animacao
cordinha-do-onibus-cs
```

## Puxar a cordinha

```csharp cordinha.cs
using CancellationTokenSource cordinha = new();

Task viagem = DirigirAsync(cordinha.Token);

await Task.Delay(350);
Console.WriteLine("alguém puxou a cordinha");
cordinha.Cancel();

try
{
    await viagem;
}
catch (OperationCanceledException)
{
    Console.WriteLine("o ônibus parou");
}

static async Task DirigirAsync(CancellationToken parar)
{
    for (int ponto = 1; ponto <= 100; ponto++)
    {
        await Task.Delay(200, parar);
        Console.WriteLine($"ponto {ponto}");
    }
}
```

```bash
dotnet run cordinha.cs
```

```text saída
ponto 1
alguém puxou a cordinha
o ônibus parou
```

O `Task.Delay` recebeu o token. Quando veio o pedido, ele largou a espera no meio e lançou `OperationCanceledException`. Essa exceção subiu pelo `DirigirAsync` e chegou a quem deu o `await`.

Ela não é um defeito. É a forma combinada de dizer "parei porque você pediu".

## Os dois papéis

| | Quem tem | O que faz |
| --- | --- | --- |
| `CancellationTokenSource` | Quem decide parar | `Cancel()`, `CancelAfter(...)` |
| `CancellationToken` | Quem faz o trabalho | Só olha; não consegue cancelar |

A separação é proposital: o passageiro puxa, e o motorista lê o painel.

## Conta longa não tem await

Em um laço de contas não há `Delay` para receber o token. O próprio código precisa olhar o painel, de tempos em tempos:

```csharp conta.cs
using CancellationTokenSource botao = new(TimeSpan.FromMilliseconds(200));

try
{
    await Task.Run(() => Contar(botao.Token));
}
catch (OperationCanceledException)
{
    Console.WriteLine("parei no meio da conta");
}

static void Contar(CancellationToken parar)
{
    for (long i = 0; ; i++)
    {
        if (i % 10_000 == 0) parar.ThrowIfCancellationRequested();
    }
}
```

```bash
dotnet run conta.cs
```

```text saída
parei no meio da conta
```

O laço era infinito, e parou. `ThrowIfCancellationRequested` lança a exceção se houver pedido. Quando é preciso arrumar algo antes, use `if (parar.IsCancellationRequested)` e saia com `break`.

## Prazo e pedido juntos

O construtor aceita um tempo, como acima: passou o prazo, ele cancela sozinho. E se há dois motivos possíveis, o cliente desistiu **ou** demorou demais, una os dois:

```csharp dois.cs
using CancellationTokenSource cliente = new();

await Tentar(cliente.Token);
cliente.Cancel();
await Tentar(cliente.Token);

static async Task Tentar(CancellationToken desistiu)
{
    using var juntos = CancellationTokenSource.CreateLinkedTokenSource(desistiu);
    juntos.CancelAfter(100);

    try
    {
        await Task.Delay(5000, juntos.Token);
    }
    catch (OperationCanceledException) when (desistiu.IsCancellationRequested)
    {
        Console.WriteLine("o cliente desistiu");
    }
    catch (OperationCanceledException)
    {
        Console.WriteLine("passou do prazo");
    }
}
```

```bash
dotnet run dois.cs
```

```text saída
passou do prazo
o cliente desistiu
```

O [filtro](/conceitos/filtros-de-excecao-e-boas-praticas-em-csharp) `when` separa os dois casos. Vale a pena: prazo estourado costuma ir para o log, e cliente que desistiu, não.

## Na API, o token já vem pronto

No ASP.NET Core, acrescente o parâmetro, e ele é preenchido. Se a pessoa fechar o navegador, o pedido de parada chega:

```csharp
app.MapGet("/relatorio", async (Banco banco, CancellationToken parar) =>
    await banco.Pedidos.ToListAsync(parar));
```

Sem passar o token, o banco continua montando um relatório que ninguém vai ler.

Três costumes ajudam:

1. O token é o **último** parâmetro do método.
2. Quem recebe um token **repassa** para tudo o que chama.
3. Não cancele o que já começou a mudar dados e não pode ficar pela metade. Cobrança e gravação vão até o fim, ou ficam em uma transação.

## Fazer algo na hora do aviso

```csharp aviso.cs
using CancellationTokenSource botao = new();

using (botao.Token.Register(() => Console.WriteLine("desligando a máquina")))
{
    botao.Cancel();
}

Console.WriteLine(botao.IsCancellationRequested);
```

```bash
dotnet run aviso.cs
```

```text saída
desligando a máquina
True
```

`Register` guarda uma ação para quando a cordinha for puxada. Serve para avisar uma biblioteca antiga que não conhece tokens.

```ramos
Meu método deve receber um token?
Ele espera rede, banco ou arquivo -> Sim
É um laço que pode levar segundos -> Sim
Termina em um piscar -> Não precisa
Ele grava dinheiro -> Receba, mas pare só antes de começar a gravar
```

> [!nao] Um token usado não volta
>
> Depois de `Cancel()`, aquele `CancellationTokenSource` fica cancelado para sempre. Para outra operação, crie outro. E ponha `using`: o que tem prazo segura um temporizador até ser descartado.

> [!atencao] catch (Exception) engole o pedido
>
> Um `catch (Exception)` dentro do laço pega também a `OperationCanceledException`, registra "erro" e continua girando. O trabalho não para mais. Deixe o cancelamento passar: `catch (Exception e) when (e is not OperationCanceledException)`.
