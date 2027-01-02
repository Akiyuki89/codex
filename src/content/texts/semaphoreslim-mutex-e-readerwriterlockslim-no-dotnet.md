> [!definicao]
>
> Nem toda fila é de um por vez. O **SemaphoreSlim** deixa entrar **até N**, e sabe esperar com `await`. O **Mutex** vale entre **programas** da mesma máquina. O **ReaderWriterLockSlim** deixa **muitos lerem** juntos e **um só** escrever.

> [!analogia] Os balanços da praça
>
> A praça tem **três balanços**. As três primeiras crianças sentam, e a quarta espera na beirada. Quando uma desce, a próxima sobe, sem ninguém precisar de chave. Se uma criança for embora **sem avisar que desceu**, o balanço fica "ocupado" o resto da tarde, vazio. Com um balanço só, a regra é a do provador: um por vez.

```animacao
balancos-da-praca-cs
```

## SemaphoreSlim: três vagas

```csharp balancos.cs
using SemaphoreSlim balancos = new(3);
int sentados = 0, maximo = 0;

Task[] criancas = [.. Enumerable.Range(1, 20).Select(_ => BrincarAsync())];
await Task.WhenAll(criancas);

Console.WriteLine($"brincaram {criancas.Length}, no máximo {maximo} juntas");

async Task BrincarAsync()
{
    await balancos.WaitAsync();
    try
    {
        int agora = Interlocked.Increment(ref sentados);
        InterlockedMaximo(ref maximo, agora);
        await Task.Delay(20);
        Interlocked.Decrement(ref sentados);
    }
    finally
    {
        balancos.Release();
    }
}

static void InterlockedMaximo(ref int alvo, int valor)
{
    int visto;
    while ((visto = Volatile.Read(ref alvo)) < valor)
        Interlocked.CompareExchange(ref alvo, valor, visto);
}
```

```bash
dotnet run balancos.cs
```

```text saída
brincaram 20, no máximo 3 juntas
```

O par é `WaitAsync` para entrar e `Release` para sair. Entre eles, pode haver `await` à vontade. O resto do código é a contagem, feita com [Interlocked](/conceitos/interlocked-e-volatile-em-csharp).

O uso mais comum é respeitar o limite de alguém: o serviço de entregas aceita cinco chamadas ao mesmo tempo, e você cria um semáforo de cinco.

## Uma vaga: o lock com await

```csharp uma.cs
using SemaphoreSlim vaga = new(1, 1);
string? tabela = null;
int buscas = 0;

string[] todas = await Task.WhenAll(Enumerable.Range(1, 10).Select(_ => TabelaAsync()));

Console.WriteLine($"{todas.Length} pediram, e busquei {buscas} vez");

async Task<string> TabelaAsync()
{
    await vaga.WaitAsync();
    try
    {
        if (tabela is null)
        {
            await Task.Delay(50);
            buscas++;
            tabela = "camisa=9,50";
        }
        return tabela;
    }
    finally { vaga.Release(); }
}
```

```bash
dotnet run uma.cs
```

```text saída
10 pediram, e busquei 1 vez
```

Dez pediram ao mesmo tempo. A primeira foi buscar, as outras esperaram, e todas receberam a mesma tabela. Com um `lock`, o `await` do meio não seria aceito. Para guardar dados assim em uma API, há o [HybridCache](/conceitos/hybridcache-e-redis-no-aspnet), que já faz isso.

O segundo número do `new(1, 1)` é o teto: um `Release` a mais lança erro, em vez de criar uma vaga que não existe.

`WaitAsync` aceita prazo e token: `if (!await vaga.WaitAsync(TimeSpan.FromSeconds(2))) return;`.

## Mutex: entre programas

`lock` e `SemaphoreSlim` só valem dentro do programa. Se a pessoa abrir o aplicativo duas vezes, são dois programas, cada um com os seus. Um `Mutex` **com nome** é visto pelos dois:

```csharp unico.cs
using Mutex placa = new(false, "lavanderia-da-rute");

if (!placa.WaitOne(0))
{
    Console.WriteLine("segundo: já está aberto em outra janela");
    return;
}

Console.WriteLine("primeiro: abri");
Thread.Sleep(2000);
placa.ReleaseMutex();
```

O `&` no terminal deixa o primeiro rodando enquanto o segundo começa:

```bash
dotnet build unico.cs -o saida
dotnet saida/unico.dll &
sleep 1
dotnet saida/unico.dll
```

```text saída
primeiro: abri
segundo: já está aberto em outra janela
```

Ele é bem mais lento do que um `lock`, e quem entra precisa ser a mesma thread que sai. Por isso não combina com `await`. Use para o que ele faz de único.

## Muitos leitores, um escritor

Uma tabela de preços é lida o dia inteiro e muda uma vez por semana. Com `lock`, um leitor bloqueia o outro sem necessidade:

```csharp tabela.cs
ReaderWriterLockSlim porta = new();
Dictionary<string, decimal> precos = new() { ["camisa"] = 9.50m };
using Barrier juntos = new(2);

decimal[] lidos = await Task.WhenAll(Task.Run(Ler), Task.Run(Ler));
Console.WriteLine($"os dois leram ao mesmo tempo: {lidos[0]} e {lidos[1]}");

porta.EnterWriteLock();
try { precos["camisa"] = 10m; }
finally { porta.ExitWriteLock(); }

Console.WriteLine($"novo preço: {precos["camisa"]}");

decimal Ler()
{
    porta.EnterReadLock();
    try
    {
        juntos.SignalAndWait();
        return precos["camisa"];
    }
    finally { porta.ExitReadLock(); }
}
```

```bash
dotnet run tabela.cs
```

```text saída
os dois leram ao mesmo tempo: 9,50 e 9,50
novo preço: 10
```

O `Barrier` só libera quando há **dois** lá dentro. Com um `lock`, este programa travaria.

Na maioria dos casos, há saída melhor: guardar uma coleção [imutável](/conceitos/colecoes-imutaveis-e-congeladas-em-csharp) e trocar a referência inteira quando ela mudar. Quem lê não tranca nada.

## Comparando

| | Quantos entram | Aceita `await` | Entre programas |
| --- | --- | --- | --- |
| `lock` | 1 | Não | Não |
| `SemaphoreSlim` | N | Sim | Não |
| `Mutex` | 1 | Não | Sim, com nome |
| `ReaderWriterLockSlim` | Muitos leitores ou 1 escritor | Não | Não |

```ramos
Qual tranca?
Curto, sem await -> lock
Com await, ou com várias vagas -> SemaphoreSlim
Impedir duas cópias do programa -> Mutex com nome
Muita leitura e rara escrita -> Coleção imutável. Se não der, ReaderWriterLockSlim
Entre vários servidores -> O banco ou o Redis
```

> [!nao] Limitar quem chama a sua API
>
> Um semáforo limita quantos **ao mesmo tempo**. Para limitar quantos **por minuto**, e por cliente, o ASP.NET Core tem o [rate limiting](/conceitos/limite-de-requisicoes-no-aspnet) pronto.

> [!atencao] Release esquecido
>
> Se um erro acontecer entre o `WaitAsync` e o `Release`, e não houver `finally`, a vaga some para sempre. Depois de alguns erros, não sobra nenhuma, e o programa para sem mensagem alguma. O `WaitAsync` fica **antes** do `try`: se ele for cancelado, você não deve devolver uma vaga que não ocupou.
