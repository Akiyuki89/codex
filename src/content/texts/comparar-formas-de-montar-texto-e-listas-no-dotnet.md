> [!definicao]
>
> Há vários jeitos de montar um texto ou uma lista. Com poucos itens, **tanto faz**. Com muitos, um deles pode ser cem vezes mais lento. Aqui medimos, para você não precisar decorar.

> [!analogia] A faixa de papel
>
> Para acrescentar uma palavra a uma faixa, o pintor ruim pega papel novo e **copia tudo** de novo, mais a palavra. Na décima palavra, tudo bem. Na milésima, ele passou o dia copiando. O outro deixou **sobra de papel** na ponta.

```animacao
faixa-de-papel-cs
```

## Juntar textos

```csharp Program.cs
using System.Text;
using BenchmarkDotNet.Attributes;
using BenchmarkDotNet.Running;

BenchmarkRunner.Run<Juntar>();

[MemoryDiagnoser]
public class Juntar
{
    [Params(5, 1000)] public int Pecas;
    string[] nomes = [];

    [GlobalSetup] public void Preparar() => nomes = [.. Enumerable.Range(0, Pecas).Select(i => $"peça {i}")];

    [Benchmark(Baseline = true)]
    public string Somando() { var s = ""; foreach (var n in nomes) s += n + ";"; return s; }

    [Benchmark]
    public string Builder() { var s = new StringBuilder(); foreach (var n in nomes) s.Append(n).Append(';'); return s.ToString(); }

    [Benchmark]
    public string Join() => string.Join(';', nomes);
}
```

```text a tabela do fim
| Method  | Pecas | Mean          | Error          | Ratio | Gen0     | Allocated | 
|-------- |------ |--------------:|---------------:|------:|---------:|----------:|
| Somando | 5     |      52.06 ns |       3.467 ns |  1.00 |   0.0267 |     336 B | 
| Builder | 5     |      78.62 ns |       3.603 ns |  1.51 |   0.0349 |     440 B | 
| Join    | 5     |      19.96 ns |       1.280 ns |  0.38 |   0.0076 |      96 B | 
|         |       |               |                |       |          |           | 
| Somando | 1000  | 520,311.50 ns | 153,273.296 ns | 1.034 | 701.7045 | 8824271 B | 
| Builder | 1000  |   6,550.93 ns |     685.271 ns | 0.013 |   4.0530 |   50984 B | 
| Join    | 1000  |   3,821.60 ns |     575.463 ns | 0.008 |   1.3936 |   17800 B | 
```

Com **cinco** peças, todos gastam uma fração de microssegundo. Com **mil**, somar fica muito atrás, e pede **megabytes** para montar um texto de poucos quilobytes. Cada volta copiou tudo que já havia.

E o `Join`, o mais curto de escrever, ganha: ele calcula o tamanho final **antes**, e faz um texto só.

## Qual usar

```ramos
O que você está montando?
Uma frase com alguns valores -> $"Oi, {nome}, são {total:C}"
Uma lista com separador -> string.Join
Algo em laço, com condições no meio -> StringBuilder
Um arquivo grande -> Escreva direto no arquivo, com StreamWriter
```

O último é o que mais se esquece. Montar 200 MB de CSV na memória, para depois gravar, derruba o servidor. Escreva **linha por linha**.

## Montar listas

```csharp listas.cs
#:property PublishAot=false

const int Quantos = 100_000;
int[] numeros = [.. Enumerable.Range(0, Quantos)];

Medir("List sem tamanho", () => { var l = new List<int>(); for (var i = 0; i < Quantos; i++) l.Add(i); return l.Count; });
Medir("List com tamanho", () => { var l = new List<int>(Quantos); for (var i = 0; i < Quantos; i++) l.Add(i); return l.Count; });
Medir("Select + ToList ", () => numeros.Select(i => i * 2).ToList().Count);
Medir("Where + ToList  ", () => numeros.Where(i => i >= 0).ToList().Count);

static void Medir(string nome, Func<int> montar)
{
    montar();
    var antes = GC.GetAllocatedBytesForCurrentThread();
    montar();
    Console.WriteLine($"{nome}  {(GC.GetAllocatedBytesForCurrentThread() - antes) / 1024.0,7:0} KB");
}
```

O resultado:

```text saída
List sem tamanho     1026 KB
List com tamanho      391 KB
Select + ToList       391 KB
Where + ToList        391 KB
```

Cem mil números ocupam 391 KB. A lista **sem tamanho** pediu bem mais que isso, porque dobra de tamanho e copia, várias vezes. O `Select` sabe de antemão quantos itens virão. O `Where` não tem como saber.

## LINQ é lento?

Para quase tudo, não a ponto de importar. Uma consulta ao banco leva milissegundos, e o LINQ sobre cem itens, um microssegundo: **mil vezes menos**. Use o que for mais claro. Troque por um laço quando um perfil apontar **aquela linha**.

## O erro que custa de verdade

```csharp trecho
foreach (var pedido in pedidos)
    if (vips.Contains(pedido.ClienteId)) …        // vips é List? são pedidos × vips comparações
```

Com dez mil pedidos e dez mil VIPs, são até **cem milhões** de comparações. Com `vips.ToHashSet()`, uma vez, antes do laço, são dez mil. Escolher a **coleção certa** ganha de qualquer truque com texto.

> [!nao] O compilador ajuda
>
> `"a" + b + "c"`, em uma linha só, vira uma chamada única, sem cópias no meio. O problema é o `+=` **dentro do laço**.

> [!atencao] Cuidado ao reutilizar
>
> Guardar um `StringBuilder` em um campo estático, para "economizar", faz dois pedidos escreverem no mesmo papel. Se precisar mesmo reaproveitar, use o `ObjectPool`.
