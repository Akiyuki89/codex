> [!definicao]
>
> Nesta prática você monta o salão da Rute: **três lavadoras** trabalhando juntas, **uma secadora** disputada, um pedido que dá errado e a hora de fechar. É o módulo inteiro em um programa de umas sessenta linhas.

> [!analogia] Sábado no restaurante
>
> No sábado, a cozinha não faz um prato por vez. Os pedidos caem em uma **fila de papeizinhos**. Três cozinheiros pegam o próximo assim que ficam livres. O **forno é um só**, e quem precisa dele espera a vez. Se um prato queima, os outros seguem. E quando o relógio marca a hora, o dono vira a placa: ninguém mais entra, mas quem já está sentado **janta**.

```animacao
sabado-no-restaurante-cs
```

## O plano

**O caminho de um pedido**

```fluxo
Recepção | Põe o pedido no canal
Lavadora 1, 2 ou 3 | Pega o próximo e lava
Secadora | Uma por vez, com semáforo
Resultado | Pronto, com valor, ou falhou, com motivo
Caixa | Soma tudo no fim
```

| Problema | Ferramenta |
| --- | --- |
| Repartir pedidos sem repetir | [Channel](/conceitos/channels-a-esteira-entre-tarefas-no-dotnet) |
| Uma secadora para três máquinas | [SemaphoreSlim](/conceitos/semaphoreslim-mutex-e-readerwriterlockslim-no-dotnet) |
| Um erro não parar o resto | `try` dentro do laço |
| Fechar a loja | [CancellationToken](/conceitos/cancelar-com-cancellationtoken-no-dotnet) |
| Somar sem corrida | Cada máquina devolve a sua lista |

## Etapa 1: o salão inteiro

Um milésimo de segundo faz o papel de um minuto: cada pedido lava por 60 e seca por 10. Um de cada vez, os oito que cabem na máquina levariam **pelo menos 560 ms**, mesmo com `await` em toda parte. Guarde esse número.

```csharp salao.cs
using System.Diagnostics;
using System.Threading.Channels;

Pedido[] pedidos =
[
    new(1, 3), new(2, 5), new(3, 2), new(4, 40), new(5, 4),
    new(6, 1), new(7, 6), new(8, 2), new(9, 3)
];

long inicio = Stopwatch.GetTimestamp();
Salao salao = new();
List<Resultado> resultados = await salao.AbrirAsync(pedidos, maquinas: 3);
double ms = Stopwatch.GetElapsedTime(inicio).TotalMilliseconds;

foreach (Resultado r in resultados.OrderBy(r => r.Numero))
    Console.WriteLine($"pedido {r.Numero}: {(r.Erro is null ? $"R$ {r.Valor:N2}" : r.Erro)}");

Console.WriteLine($"total: R$ {resultados.Sum(r => r.Valor):N2}");
Console.WriteLine($"menos de 500 ms? {ms < 500}");
Console.WriteLine($"secadora com duas ao mesmo tempo? {salao.SecadoraFalhou}");

record Pedido(int Numero, int Pecas);
record Resultado(int Numero, decimal Valor, string? Erro);

class Salao
{
    private readonly SemaphoreSlim _secadora = new(1, 1);
    private int _secando;
    public bool SecadoraFalhou { get; private set; }

    public async Task<List<Resultado>> AbrirAsync(IEnumerable<Pedido> pedidos, int maquinas)
    {
        Channel<Pedido> fila = Channel.CreateBounded<Pedido>(5);

        Task<List<Resultado>>[] trabalho =
            [.. Enumerable.Range(1, maquinas).Select(_ => MaquinaAsync(fila.Reader))];

        foreach (Pedido p in pedidos) await fila.Writer.WriteAsync(p);
        fila.Writer.Complete();

        List<Resultado>[] partes = await Task.WhenAll(trabalho);
        return [.. partes.SelectMany(p => p)];
    }

    private async Task<List<Resultado>> MaquinaAsync(ChannelReader<Pedido> fila)
    {
        List<Resultado> meus = [];

        await foreach (Pedido p in fila.ReadAllAsync())
        {
            try { meus.Add(new(p.Numero, await CuidarAsync(p), null)); }
            catch (InvalidOperationException e) { meus.Add(new(p.Numero, 0, e.Message)); }
        }

        return meus;
    }

    private async Task<decimal> CuidarAsync(Pedido p)
    {
        if (p.Pecas > 20) throw new InvalidOperationException($"{p.Pecas} peças não cabem");
        await Task.Delay(60);

        await _secadora.WaitAsync();
        try
        {
            if (Interlocked.Increment(ref _secando) > 1) SecadoraFalhou = true;
            await Task.Delay(10);
            Interlocked.Decrement(ref _secando);
        }
        finally { _secadora.Release(); }

        return p.Pecas * 9.50m;
    }
}
```

```bash
dotnet run salao.cs
```

```text saída
pedido 1: R$ 28,50
pedido 2: R$ 47,50
pedido 3: R$ 19,00
pedido 4: 40 peças não cabem
pedido 5: R$ 38,00
pedido 6: R$ 9,50
pedido 7: R$ 57,00
pedido 8: R$ 19,00
pedido 9: R$ 28,50
total: R$ 247,00
menos de 500 ms? True
secadora com duas ao mesmo tempo? False
```

Leia devagar os três pontos que seguram o programa:

1. **O `try` está dentro do laço.** O pedido 4 falhou, virou um `Resultado` com motivo, e a máquina pegou o próximo. Se ele estivesse fora, uma máquina teria morrido ali.
2. **Cada máquina tem a sua lista**, `meus`. Ninguém divide nada, e não há [corrida](/conceitos/condicao-de-corrida-em-csharp). A junção é feita depois do `WhenAll`.
3. **O `Complete`** é o que deixa os laços terminarem. Comente essa linha e veja o programa parar no tempo.

## Etapa 2: a hora de fechar

Ao fechar, a recepção para de aceitar, e o que já entrou termina. O token vai **só para a entrada**:

```csharp fechar.cs
using System.Threading.Channels;

using CancellationTokenSource relogio = new(TimeSpan.FromMilliseconds(300));
Channel<int> fila = Channel.CreateBounded<int>(1);

int recebidos = 0, prontos = 0;
Task maquina = LavarAsync();

try
{
    while (true)
    {
        await fila.Writer.WriteAsync(recebidos + 1, relogio.Token);
        recebidos++;
    }
}
catch (OperationCanceledException) { Console.WriteLine("fechamos a porta"); }
finally { fila.Writer.Complete(); }

await maquina;
Console.WriteLine($"algum pedido ficou pela metade? {recebidos != prontos}");

async Task LavarAsync()
{
    await foreach (int pedido in fila.Reader.ReadAllAsync())
    {
        await Task.Delay(40);
        prontos++;
    }
}
```

```bash
dotnet run fechar.cs
```

```text saída
fechamos a porta
algum pedido ficou pela metade? False
```

Se o token fosse também para o `Delay` da máquina, a lavagem em andamento seria largada com a roupa molhada. Em uma API, essa mesma ideia se chama [desligamento gracioso](/conceitos/desligamento-gracioso-no-aspnet).

## Agora é com você

1. Ponha **duas** secadoras. Qual número muda?
2. Meça com 1, 3 e 9 máquinas. Em que ponto a secadora vira o gargalo?
3. Faça os pedidos expressos passarem na frente, com `CreateUnboundedPrioritized`.
4. Acrescente um prazo por pedido, com `CreateLinkedTokenSource` e `CancelAfter`.
5. Mostre "pronto!" na hora em que cada pedido sai, trocando a lista por um segundo canal.

```ramos
Travou ou deu errado?
O programa não termina -> Faltou Complete, ou um Release
O total muda a cada vez -> Há uma variável dividida sem proteção
Nada roda em paralelo -> Há um await dentro do laço que dispara
Um erro derruba tudo -> O try está fora do laço
```

> [!nao] Vira serviço com pouca mudança
>
> A classe `Salao` já está quase pronta para morar em uma API, como um [BackgroundService](/conceitos/backgroundservice-e-tarefas-hospedadas-no-dotnet). O token de encerramento, lá, quem dá é o próprio ASP.NET Core.

> [!atencao] Mais máquinas não resolvem tudo
>
> Com 3 ou com 30 lavadoras, a secadora continua secando um cesto por vez. Aumentar o que não é o gargalo só cresce a fila na frente dele. Antes de pôr mais tarefas em paralelo, descubra **quem** está segurando a fila.
