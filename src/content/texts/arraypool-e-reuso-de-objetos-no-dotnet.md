> [!definicao]
>
> **ArrayPool<T>** é um estoque de arrays prontos, mantido pelo .NET. Você pede com `Rent` (alugar), usa e entrega com `Return` (devolver). O próximo a pedir recebe o mesmo array, e o [coletor de lixo](/conceitos/o-coletor-de-lixo-do-dotnet) não tem o que recolher.

> [!analogia] A louça alugada
>
> Para uma festa de cem pessoas, você não **compra** cem pratos para jogar fora no domingo. Liga para a empresa de **aluguel**. Pediu noventa, e vieram cem, porque a caixa fechada é de cem. Às vezes um prato chega com uma **mancha** do casamento de ontem, e por isso você passa um pano antes. Na segunda, tudo volta. Quem fica com a louça paga caro, e quem **devolve e continua comendo nela** vai brigar com a festa seguinte.

```animacao
louca-alugada-cs
```

## Alugar e devolver

```csharp aluguel.cs
using System.Buffers;

int[] pratos = ArrayPool<int>.Shared.Rent(90);

Console.WriteLine($"pedi 90, vieram {pratos.Length}");

ArrayPool<int>.Shared.Return(pratos);

int[] outros = ArrayPool<int>.Shared.Rent(90);
Console.WriteLine($"são os mesmos? {ReferenceEquals(pratos, outros)}");
ArrayPool<int>.Shared.Return(outros);
```

```bash
dotnet run aluguel.cs
```

```text saída
pedi 90, vieram 128
são os mesmos? True
```

O estoque guarda tamanhos padronizados, e você recebe o primeiro que serve. Por isso, **nunca** use `pratos.Length` como se fosse a sua quantidade. Guarde o tamanho pedido em uma variável e trabalhe com uma janela: `pratos.AsSpan(0, 90)`.

`Shared` é o estoque comum do programa, pronto para várias threads.

## Quanto se economiza

```csharp economia.cs
using System.Buffers;

Console.WriteLine($"new:  {Medir(Comprar):N0} bytes");
Console.WriteLine($"pool: {Medir(Alugar):N0} bytes");

static void Comprar()
{
    for (int i = 0; i < 100; i++)
    {
        byte[] b = new byte[100_000];
        b[0] = 1;
    }
}

static void Alugar()
{
    for (int i = 0; i < 100; i++)
    {
        byte[] b = ArrayPool<byte>.Shared.Rent(100_000);
        try { b[0] = 1; }
        finally { ArrayPool<byte>.Shared.Return(b); }
    }
}

static long Medir(Action acao)
{
    acao();
    long antes = GC.GetAllocatedBytesForCurrentThread();
    acao();
    return GC.GetAllocatedBytesForCurrentThread() - antes;
}
```

```bash
dotnet run -c Release economia.cs
```

```text saída
new:  10.002.400 bytes
pool: 0 bytes
```

Dez milhões de bytes contra zero. E aqueles arrays passavam dos 85 mil bytes, o limite a partir do qual eles vão para a área dos objetos grandes, a mais cara de limpar.

## A louça vem usada

```csharp mancha.cs
using System.Buffers;

char[] um = ArrayPool<char>.Shared.Rent(16);
"senha: 4321".CopyTo(um);
ArrayPool<char>.Shared.Return(um);

char[] dois = ArrayPool<char>.Shared.Rent(16);
Console.WriteLine($"o que havia ali: {new string(dois, 0, 11)}");
ArrayPool<char>.Shared.Return(dois, clearArray: true);

char[] tres = ArrayPool<char>.Shared.Rent(16);
Console.WriteLine($"depois de limpar: está vazio? {tres[0] == '\0'}");
```

```bash
dotnet run mancha.cs
```

```text saída
o que havia ali: senha: 4321
depois de limpar: está vazio? True
```

Um `new` entrega tudo zerado. O aluguel, **não**. Isso traz dois cuidados:

1. Só leia o que você mesmo escreveu. Guarde quantos itens preencheu.
2. Se passou dado sigiloso por ali, devolva com `clearArray: true`.

## O formato certo

```csharp
byte[] alugado = ArrayPool<byte>.Shared.Rent(8192);
try
{
    int lidos;
    while ((lidos = await origem.ReadAsync(alugado.AsMemory(0, 8192), parar)) > 0)
        await destino.WriteAsync(alugado.AsMemory(0, lidos), parar);
}
finally
{
    ArrayPool<byte>.Shared.Return(alugado);
}
```

É assim, por dentro, que um [Stream](/conceitos/streams-em-csharp) copia arquivos grandes com pouca memória.

Esquecer o `Return` não quebra o programa: o array vira lixo comum, e o ganho se perde. Devolver **duas vezes** é muito pior: duas partes do programa recebem o mesmo array, e uma escreve por cima da outra.

## Reaproveitar outros objetos

A ideia serve para qualquer coisa cara de criar. Este é um estoque mínimo, com uma [coleção concorrente](/conceitos/colecoes-para-varias-threads-em-csharp):

```csharp estoque.cs
using System.Collections.Concurrent;
using System.Text;

Estoque estoque = new();

for (int i = 1; i <= 3; i++)
{
    StringBuilder sb = estoque.Pegar();
    sb.Append("recibo ").Append(i);
    Console.WriteLine(sb);
    estoque.Devolver(sb);
}

Console.WriteLine($"criados: {estoque.Criados}");

class Estoque
{
    private readonly ConcurrentBag<StringBuilder> _livres = [];
    public int Criados { get; private set; }

    public StringBuilder Pegar()
    {
        if (_livres.TryTake(out StringBuilder? sb)) return sb;
        Criados++;
        return new StringBuilder(256);
    }

    public void Devolver(StringBuilder sb)
    {
        sb.Clear();
        _livres.Add(sb);
    }
}
```

```bash
dotnet run estoque.cs
```

```text saída
recibo 1
recibo 2
recibo 3
criados: 1
```

Três recibos, um `StringBuilder`. O `Clear` está no `Devolver`: a louça volta lavada.

Não é preciso escrever o seu. O pacote `Microsoft.Extensions.ObjectPool` já traz isso. E muita coisa no .NET usa estoques sem você pedir: as conexões do banco, as [threads](/conceitos/threads-e-o-pool-de-threads-do-dotnet) e o [DbContext](/conceitos/resiliencia-de-conexao-e-pool-de-dbcontext-no-ef-core), se você ligar.

```ramos
Alugo ou crio?
Array grande, criado a cada requisição -> Alugue
Um trecho de código chamado milhares de vezes por segundo -> Alugue, depois de medir
Array pequeno, de vez em quando -> Crie. O coletor é ótimo nisso
O array vai ser devolvido para quem chamou -> Crie. Ninguém saberia a hora de devolver
```

> [!nao] Um caminho do meio
>
> `ArrayBufferWriter<byte>` e `RecyclableMemoryStream` (um pacote da Microsoft) dão um buffer que cresce, reaproveitando memória, sem você controlar cada `Rent`. Para montar respostas grandes, são mais seguros do que o aluguel à mão.

> [!atencao] Usar depois de devolver
>
> Depois do `Return`, o array é de outra pessoa, mesmo que a sua variável ainda aponte para ele. Ler dali mostra dados de outro cliente, e só quando há movimento. Não guarde o array alugado em campo nem o devolva de um método. O tempo dele começa e acaba no mesmo `try`.
