> [!definicao]
>
> **Parallel** pega um laço e divide as voltas entre várias [threads](/conceitos/threads-e-o-pool-de-threads-do-dotnet), para usar todos os processadores da máquina. **PLINQ** (*Parallel LINQ*) faz isso com uma consulta [LINQ](/conceitos/o-que-e-linq).

> [!analogia] O mutirão da pintura
>
> Pintar uma casa inteira sozinho leva quatro dias. Com **quatro amigos**, um por cômodo, leva um. Agora tente com quatro amigos para pintar **um quadradinho** de parede: até distribuir os pincéis e explicar a cor, uma pessoa já teria terminado. E se todos usarem a **mesma lata**, vai ter cotovelada. O mutirão funciona quando o trabalho é grande e se divide em partes que não se encostam.

```animacao
mutirao-da-pintura-cs
```

## Um laço dividido

```csharp mutirao.cs
using System.Diagnostics;

int[] comodos = [.. Enumerable.Range(1, 200)];

long inicio = Stopwatch.GetTimestamp();
foreach (int c in comodos) Pintar(c);
TimeSpan sozinho = Stopwatch.GetElapsedTime(inicio);

inicio = Stopwatch.GetTimestamp();
Parallel.ForEach(comodos, c => Pintar(c));
TimeSpan mutirao = Stopwatch.GetElapsedTime(inicio);

Console.WriteLine($"o mutirão terminou antes? {mutirao < sozinho}");

static long Pintar(int semente)
{
    long x = semente;
    for (int i = 0; i < 2_000_000; i++) x = (x * 1103515245 + 12345) % 2147483648;
    return x;
}
```

```bash
dotnet run -c Release mutirao.cs
```

```text saída
o mutirão terminou antes? True
```

`Pintar` é uma conta longa, que só gasta processador. Na máquina destes testes, com 16 processadores lógicos, um exemplo parecido ficou cerca de 8 vezes mais rápido. O ganho quase nunca é igual ao número de processadores: há o custo de repartir e de juntar.

`Parallel.ForEach` **espera** todos terminarem antes de seguir. Ele ocupa a thread que chamou, que também pega no pincel.

## Trabalho miúdo perde

```csharp miudo.cs
using System.Diagnostics;

int[] precos = [.. Enumerable.Range(1, 200)];

long inicio = Stopwatch.GetTimestamp();
for (int vez = 0; vez < 5000; vez++)
    for (int i = 0; i < precos.Length; i++) precos[i]++;
TimeSpan comum = Stopwatch.GetElapsedTime(inicio);

inicio = Stopwatch.GetTimestamp();
for (int vez = 0; vez < 5000; vez++)
    Parallel.For(0, precos.Length, i => precos[i]++);
TimeSpan paralelo = Stopwatch.GetElapsedTime(inicio);

Console.WriteLine($"o paralelo foi mais lento? {paralelo > comum}");
```

```bash
dotnet run -c Release miudo.cs
```

```text saída
o paralelo foi mais lento? True
```

Somar 1 leva menos de um bilionésimo de segundo. Combinar quem soma o quê leva muito mais. Na dúvida, [meça](/conceitos/medir-com-benchmarkdotnet).

## PLINQ

Uma palavra a mais na consulta:

```csharp consulta.cs
int[] numeros = [.. Enumerable.Range(1, 200_000)];

int primos = numeros.AsParallel().Count(EhPrimo);
Console.WriteLine($"{primos} primos");

int[] ultimos = [.. numeros.AsParallel().AsOrdered().Where(EhPrimo).TakeLast(3)];
Console.WriteLine(string.Join(", ", ultimos));

static bool EhPrimo(int n)
{
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) if (n % d == 0) return false;
    return true;
}
```

```bash
dotnet run consulta.cs
```

```text saída
17984 primos
199961, 199967, 199999
```

Sem `AsOrdered`, os itens podem sair em qualquer ordem. Com ele, saem na ordem original, e um pouco do ganho vai embora. Para contar e somar, a ordem não importa.

## A lata de tinta dividida

O engano clássico é somar em uma variável de fora. Cada forma abaixo soma 100 mil peças de R$ 9,50:

```csharp soma.cs
decimal errado = 0, certo = 0;
Lock trava = new();

Parallel.For(0, 100_000, i => errado += 9.50m);

Parallel.For(0, 100_000,
    () => 0m,
    (i, estado, parcial) => parcial + 9.50m,
    parcial => { lock (trava) certo += parcial; });

Console.WriteLine($"na mesma lata deu certo? {errado == 950_000m}");
Console.WriteLine($"cada um com a sua: {certo:N2}");
Console.WriteLine($"PLINQ: {ParallelEnumerable.Range(0, 100_000).Sum(i => 9.50m):N2}");
```

```bash
dotnet run soma.cs
```

```text saída
na mesma lata deu certo? False
cada um com a sua: 950.000,00
PLINQ: 950.000,00
```

Na primeira, as threads atropelaram umas às outras. É uma [condição de corrida](/conceitos/condicao-de-corrida-em-csharp). Na segunda, cada thread tem um **subtotal** só dela, e a junção acontece uma vez, no fim, com um [lock](/conceitos/lock-monitor-e-o-tipo-lock-no-dotnet). O PLINQ já faz isso por dentro, e por isso costuma ser o caminho mais curto para somar.

## Pôr um limite

```csharp
ParallelOptions opcoes = new()
{
    MaxDegreeOfParallelism = 4,
    CancellationToken = parar
};

Parallel.ForEach(fotos, opcoes, Reduzir);
```

Em um servidor que atende clientes ao mesmo tempo, o limite impede que um relatório tome a máquina inteira.

## Qual usar

| Situação | Ferramenta |
| --- | --- |
| Conta pesada sobre uma lista | `Parallel.ForEach` |
| Filtrar, calcular e somar | PLINQ |
| Itens que esperam rede ou banco | `Parallel.ForEachAsync` |
| Duas ou três tarefas diferentes | [Task.WhenAll](/conceitos/varias-tarefas-whenall-whenany-e-wheneach-no-dotnet) |
| Contas sobre números em sequência | Ver [SIMD e Span](/conceitos/span-e-memory-no-dotnet) antes |

```ramos
Vale paralelizar?
Cada item leva menos de um milésimo e são poucos -> Não
Cada item espera um servidor -> Parallel.ForEachAsync, que não prende threads
É conta pesada, e os itens são independentes -> Sim
O item 2 depende do resultado do 1 -> Não dá
É dentro de uma API movimentada -> Cuidado. Ponha limite, ou leve para o segundo plano
```

> [!nao] Os erros vêm juntos
>
> Se alguma volta lançar uma exceção, o `Parallel` espera as que estão correndo e lança uma `AggregateException` com todas. Para parar antes do fim sem erro, use `estado.Stop()`, com o parâmetro extra da lambda.

> [!atencao] Escrever na mesma List
>
> `Parallel.ForEach(itens, i => resultado.Add(Calcular(i)))` perde itens ou lança erros estranhos, porque a `List` não foi feita para isso. Use `itens.AsParallel().Select(Calcular).ToList()` ou uma [coleção concorrente](/conceitos/colecoes-para-varias-threads-em-csharp).
