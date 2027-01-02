> [!definicao]
>
> **BenchmarkDotNet** é a ferramenta que o próprio time do .NET usa para medir **trechos pequenos** de código. Ela roda o trecho milhares de vezes, joga fora o aquecimento, e diz o tempo médio, a margem de erro e a memória gasta.

> [!analogia] O corredor e o cronômetro
>
> Você mede **uma** volta, no frio, e ainda com o cronômetro na mão de quem está correndo. O número não vale nada. O treinador sério espera o aquecimento, mede **trinta voltas**, no mesmo piso, e diz: "52 segundos, mais ou menos um". Sem o "mais ou menos", ele não compara ninguém.

```animacao
corredor-e-cronometro-cs
```

## O cronômetro enganado

```csharp ingenuo.cs
using System.Diagnostics;

var numeros = Enumerable.Range(0, 1000).ToList();
for (var vez = 1; vez <= 4; vez++)
{
    var relogio = Stopwatch.StartNew();
    numeros.Contains(999);
    Console.WriteLine($"vez {vez}: {relogio.Elapsed.TotalNanoseconds:0} ns");
}
```

O resultado:

```text saída
Warning: 'ingenuo.cs' appears to be a file-based app but was passed as an argument to the project 'Lavanderia.csproj'. To run it as a file-based app, use 'dotnet run --file ingenuo.cs'. To pass it as an application argument, use 'dotnet run -- ingenuo.cs' to suppress this warning.
// Validating benchmarks:
//    * Assembly Lavanderia which defines benchmarks is non-optimized
Benchmark was built without optimization enabled (most probably a DEBUG configuration). Please, build it in RELEASE.
If you want to debug the benchmarks, please see https://benchmarkdotnet.org/articles/guides/troubleshooting.html#debugging-benchmarks.
```

A mesma linha, e um número bem diferente na primeira vez. O .NET **compila** o método quando ele é usado, e depois ainda o recompila melhor. Você mediu o compilador.

## Do jeito certo

Procurar um número em uma lista, ou em um conjunto?

```csharp Program.cs
using BenchmarkDotNet.Attributes;
using BenchmarkDotNet.Running;

BenchmarkRunner.Run<Procurar>();

[MemoryDiagnoser]
public class Procurar
{
    [Params(10, 1000)] public int Quantos;           // roda tudo para cada tamanho
    List<string> lista = [];
    HashSet<string> conjunto = [];
    string alvo = "";

    [GlobalSetup]                                     // não entra na medição
    public void Preparar()
    {
        lista = [.. Enumerable.Range(0, Quantos).Select(i => $"PED-{i}")];
        conjunto = [.. lista];
        alvo = lista[^1];
    }

    [Benchmark(Baseline = true)] public bool Lista() => lista.Contains(alvo);
    [Benchmark] public bool Conjunto() => conjunto.Contains(alvo);
}
```

```bash terminal
dotnet run -c Release
```

```text a tabela do fim
| Method   | Quantos | Mean         | Error       | Ratio | Allocated | 
|--------- |-------- |-------------:|------------:|------:|----------:|
| Lista    | 10      |    14.323 ns |   0.8424 ns |  1.00 |         - | 
| Conjunto | 10      |     3.922 ns |   0.1635 ns |  0.27 |         - | 
|          |         |              |             |       |           | 
| Lista    | 1000    | 1,537.021 ns | 139.2438 ns | 1.003 |         - | 
| Conjunto | 1000    |     4.445 ns |   0.1580 ns | 0.003 |         - | 
```

Com **dez** itens, a diferença é de poucos nanossegundos: ninguém vai notar. Com **mil**, a lista é muito mais lenta, porque olha um por um. O conjunto gasta o mesmo nos dois casos.

## Ler a tabela

| Coluna | Diz |
| --- | --- |
| **Mean** | O tempo médio de uma chamada |
| **Error** | A margem. Se as margens se encostam, **não há diferença** |
| **Ratio** | Quantas vezes o tempo da linha de base |
| **Gen0** | Quantas coletas de lixo a cada mil chamadas |
| **Allocated** | Memória pedida por chamada |

Um **nanossegundo** é um bilionésimo de segundo. Trocar 20 por 10 deles só importa em algo que roda milhões de vezes.

## As regras

- **Release**, e sem depurador. A ferramenta reclama se você esquecer.
- **Devolva** o resultado. Se ninguém usa a conta, o compilador a apaga, e você mede o nada.
- Feche o navegador, e ligue o notebook na tomada.
- Prepare os dados no `[GlobalSetup]`.
- Use dados parecidos com os **reais**, em tamanho e em bagunça.

## Mais rápido para explorar

O padrão é demorado, para ser preciso. Enquanto testa ideias, use `[ShortRunJob]`, e deixe a medição longa para o final.

```csharp trecho
[ShortRunJob, MemoryDiagnoser]
[SimpleJob(RuntimeMoniker.Net10_0)]
[SimpleJob(RuntimeMoniker.Net11_0)]        // compara duas versões do .NET
public class Procurar { … }
```

## Quando não usar

```ramos
O que você quer saber?
Qual destes dois métodos é mais rápido? -> BenchmarkDotNet
Por que a minha API está lenta? -> Um perfil e os rastros, e não isto
Quantas pessoas a API aguenta? -> Teste de carga
```

A pior perda de tempo em desempenho é passar uma tarde deixando duas vezes mais rápido um método que ocupa **0,1%** do pedido.

> [!nao] Os seus números serão outros
>
> Mudam o processador, o sistema e a versão do .NET. O que costuma se repetir é a **proporção** entre as linhas. Por isso, compare na mesma máquina, no mesmo dia.

> [!atencao] Guarde a pergunta junto
>
> Suba o benchmark para o repositório, com uma linha dizendo o que você decidiu. Daqui a um ano, alguém vai perguntar por que aquele código é estranho, e a resposta estará lá.
