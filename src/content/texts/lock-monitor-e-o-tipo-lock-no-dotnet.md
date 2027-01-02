> [!definicao]
>
> **lock** protege um trecho de código: só uma [thread](/conceitos/threads-e-o-pool-de-threads-do-dotnet) entra por vez, e as outras aguardam na porta. O trecho protegido se chama **seção crítica**. Desde o .NET 9, a tranca tem um tipo próprio, o **Lock**.

> [!analogia] O provador da loja
>
> O provador tem **um trinco**. Quem entra, tranca. Quem chega depois vê a porta fechada e espera. Ao sair, a pessoa destranca, e o próximo entra. Funciona porque todos usam **a mesma porta**: se a parede dos fundos tivesse outra entrada, o trinco não serviria de nada. E quem entra para experimentar uma camisa não aproveita para **telefonar lá dentro**, com cinco pessoas na fila.

```animacao
provador-com-trinco-cs
```

## Trancar e destrancar

```csharp provador.cs
Caixa caixa = new();

Parallel.For(0, 100_000, _ => caixa.Receber(9.50m));

Console.WriteLine($"{caixa.Saldo:N2} em {caixa.Vendas} vendas");

class Caixa
{
    private readonly Lock _trinco = new();
    private decimal _saldo;
    private int _vendas;

    public void Receber(decimal valor)
    {
        lock (_trinco)
        {
            _saldo += valor;
            _vendas++;
        }
    }

    public decimal Saldo { get { lock (_trinco) return _saldo; } }
    public int Vendas { get { lock (_trinco) return _vendas; } }
}
```

```bash
dotnet run provador.cs
```

```text saída
950.000,00 em 100000 vendas
```

Cem mil vendas, nenhuma perdida, e os dois números sempre combinando. O `lock` destranca sozinho no fim do bloco, mesmo se houver um erro no meio.

Repare que a **leitura** também tranca. Um `decimal` é grande demais para ser lido em um passo só. Sem o trinco, daria para ler metade do valor antigo e metade do novo.

## Trancar com quê

O trinco é um campo `private readonly`, criado só para isso. Antes do .NET 9, usava-se um `object` qualquer, e você ainda verá muito:

```csharp
private readonly object _trinco = new();   // até o .NET 8
private readonly Lock _trinco = new();     // do .NET 9 em diante
```

O `Lock` é um pouco mais rápido e deixa claro para que serve. O que **não** usar:

| Tranca | Problema |
| --- | --- |
| `lock (this)` | Quem tem o objeto pode trancar por fora |
| `lock ("texto")` | Textos iguais são o mesmo objeto no programa inteiro |
| `lock (_lista)` e depois `_lista = new()` | Mudou o objeto, mudou a porta |
| Um `new Lock()` criado dentro do método | Cada um tem o seu trinco. Ninguém espera |

## await não cabe

```csharp .erro/espera.cs
Lock trinco = new();

lock (trinco)
{
    await Task.Delay(10);
}
```

```bash
dotnet run espera.cs
```

```text saída
espera.cs(5,5): error CS1996: Cannot await in the body of a lock statement
```

Depois do `await`, [outra thread](/conceitos/o-que-o-compilador-faz-com-async-no-dotnet) pode continuar o método, e só quem trancou pode destrancar. O compilador recusa antes que dê errado. Para esse caso existe o [SemaphoreSlim](/conceitos/semaphoreslim-mutex-e-readerwriterlockslim-no-dotnet).

Mesmo sem `await`, não faça nada demorado lá dentro: rede, arquivo, conta longa. Prepare tudo **fora**, entre, troque os valores e saia.

## Dois trincos, dois caminhos

Agora o travamento clássico. Ana transfere do caixa 1 para o 2, e Beto, do 2 para o 1. Cada um tranca o primeiro e vai buscar o segundo:

```csharp abraco.cs
object caixa1 = new(), caixa2 = new();
using Barrier juntos = new(2);

await Task.WhenAll(
    Task.Run(() => Transferir("Ana", caixa1, caixa2)),
    Task.Run(() => Transferir("Beto", caixa2, caixa1)));

void Transferir(string nome, object de, object para)
{
    lock (de)
    {
        juntos.SignalAndWait();

        bool entrou = Monitor.TryEnter(para, 300);
        Console.WriteLine(entrou ? "transferiu" : "esperou 300 ms, e o outro não soltou");

        juntos.SignalAndWait();
        if (entrou) Monitor.Exit(para);
    }
}
```

```bash
dotnet run abraco.cs
```

```text saída
esperou 300 ms, e o outro não soltou
esperou 300 ms, e o outro não soltou
```

Cada um segura o que o outro quer. Com `lock` nos dois, sem prazo, ficariam assim para sempre. É um **deadlock**.

`Monitor.TryEnter` é a versão que desiste depois de um tempo. `Monitor` é a ferramenta que o `lock` com `object` usa por baixo. O tipo `Lock` tem a sua: `_trinco.TryEnter(TimeSpan)`.

A cura não é o prazo. É **combinar a ordem**: todos trancam primeiro o caixa de menor número.

```csharp ordem.cs
Caixa um = new(1, 100m), dois = new(2, 100m);

await Task.WhenAll(
    Task.Run(() => { for (int i = 0; i < 10_000; i++) Transferir(um, dois, 1m); }),
    Task.Run(() => { for (int i = 0; i < 10_000; i++) Transferir(dois, um, 1m); }));

Console.WriteLine($"{um.Saldo} + {dois.Saldo} = {um.Saldo + dois.Saldo}");

static void Transferir(Caixa de, Caixa para, decimal valor)
{
    (Caixa primeiro, Caixa segundo) = de.Numero < para.Numero ? (de, para) : (para, de);

    lock (primeiro.Trinco)
    lock (segundo.Trinco)
    {
        de.Saldo -= valor;
        para.Saldo += valor;
    }
}

class Caixa(int numero, decimal saldo)
{
    public Lock Trinco { get; } = new();
    public int Numero { get; } = numero;
    public decimal Saldo { get; set; } = saldo;
}
```

```bash
dotnet run ordem.cs
```

```text saída
100 + 100 = 200
```

Vinte mil transferências cruzadas, sem travar e sem sumir dinheiro.

```ramos
Que proteção eu uso?
Vários passos curtos em memória -> lock
Há await no meio -> SemaphoreSlim
Um número só, somando ou trocando -> Interlocked
Um dicionário ou uma fila -> Coleção concorrente
Dados no banco -> Transação. O lock não enxerga outros servidores
```

> [!nao] Entrar de novo pode
>
> A mesma thread pode trancar duas vezes o mesmo trinco, por exemplo quando um método trancado chama outro que também tranca. Ela só libera quando sair das duas. O `SemaphoreSlim` não tem essa gentileza: nele, isso trava.

> [!atencao] Trancar só a escrita
>
> De nada adianta `Receber` trancar se outro método lê ou altera `_saldo` sem o trinco. É a porta dos fundos do provador. Mantenha o campo `private` e faça **todo** acesso passar pela mesma classe, com o mesmo trinco.
