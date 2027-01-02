> [!definicao]
>
> O LINQ em si é rápido. O que costuma ser lento é **quantas vezes** se percorre a mesma coisa. Quase toda consulta lenta cai em uma de cinco armadilhas, e todas se consertam em uma ou duas linhas.

> [!analogia] Um ovo por viagem
>
> A receita pede seis ovos. Você vai ao mercado, compra **um**, volta, quebra na tigela. Vai de novo. Cada ida é curta, e o ovo é barato. Mas foram seis viagens. Ninguém conserta isso andando mais depressa: conserta trazendo **a dúzia** de uma vez. Nas consultas é igual. Conte as **viagens** antes de discutir a velocidade dos passos.

```animacao
um-ovo-por-viagem-cs
```

## Armadilha 1: procurar dentro de um laço

A mais cara. Para cada pedido, acha-se o cliente em uma lista:

```csharp procurar.cs
Cliente[] clientes = [.. Enumerable.Range(1, 2000).Select(i => new Cliente(i, $"cliente {i}"))];
int[] pedidos = [.. Enumerable.Range(1, 2000)];

long olhadas = 0;
foreach (int id in pedidos)
{
    _ = clientes.First(c => { olhadas++; return c.Id == id; });
}
Console.WriteLine($"First no laço: {olhadas:N0} comparações");

Dictionary<int, Cliente> porId = clientes.ToDictionary(c => c.Id);
int buscas = 0;
foreach (int id in pedidos)
{
    _ = porId[id];
    buscas++;
}
Console.WriteLine($"Dictionary: {buscas:N0} buscas diretas");

record Cliente(int Id, string Nome);
```

```bash
dotnet run procurar.cs
```

```text saída
First no laço: 2.001.000 comparações
Dictionary: 2.000 buscas diretas
```

Dois mil pedidos viraram **dois milhões** de comparações. Dobrando os dois lados, o trabalho quadruplica. O remédio é montar um [Dictionary](/conceitos/dictionary-achar-pela-chave-em-csharp) antes do laço, ou usar [Join](/conceitos/groupby-join-e-zip-em-csharp).

Desconfie de `First`, `Where`, `Any` e `Contains` dentro de um `foreach` ou dentro da lambda de outro `Select`.

## Armadilha 2: a consulta que roda de novo

```csharp denovo.cs
int trabalho = 0;
var caros = Enumerable.Range(1, 1000).Where(n => { trabalho++; return n % 2 == 0; });

if (caros.Any()) Console.WriteLine($"{caros.Count()} itens, maior {caros.Max()}");
Console.WriteLine($"sem guardar: {trabalho:N0} perguntas");

trabalho = 0;
var guardados = Enumerable.Range(1, 1000).Where(n => { trabalho++; return n % 2 == 0; }).ToList();

if (guardados.Count > 0) Console.WriteLine($"{guardados.Count} itens, maior {guardados.Max()}");
Console.WriteLine($"com ToList: {trabalho:N0} perguntas");
```

```bash
dotnet run denovo.cs
```

```text saída
500 itens, maior 1000
sem guardar: 2.002 perguntas
500 itens, maior 1000
com ToList: 1.000 perguntas
```

É a [execução adiada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp) cobrando: duas perguntas do `Any`, mil do `Count` e mil do `Max`. Vai usar duas vezes? Guarde.

## Armadilha 3: guardar sem precisar

O exagero contrário: um `ToList()` em cada etapa. Cada um cria uma lista inteira na memória, que é lida uma vez e jogada fora.

```csharp memoria.cs
int[] n = [.. Enumerable.Range(0, 100_000)];

Console.WriteLine($"ToList no meio: {Gasto(() => n.Where(x => x % 2 == 0).ToList().Select(x => x * 2).ToList()):N0} bytes");
Console.WriteLine($"só no fim:      {Gasto(() => n.Where(x => x % 2 == 0).Select(x => x * 2).ToList()):N0} bytes");

static long Gasto(Func<object> consulta)
{
    consulta();
    long antes = GC.GetAllocatedBytesForCurrentThread();
    consulta();
    return GC.GetAllocatedBytesForCurrentThread() - antes;
}
```

```bash
dotnet run memoria.cs
```

```text saída
ToList no meio: 1.049.512 bytes
só no fim:      524.808 bytes
```

O dobro de memória para o mesmo resultado. `ToList` vai no **fim**, uma vez.

## Armadilha 4: ordenar para pegar um

| Em vez de | Escreva | Por quê |
| --- | --- | --- |
| `OrderByDescending(p => p.Total).First()` | `MaxBy(p => p.Total)` | Uma passada, sem ordenar |
| `Count() > 0` | `Any()` | Para na primeira |
| `Where(x => ...).Count()` | `Count(x => ...)` | Uma etapa a menos |
| `OrderBy(...).Where(...)` | `Where(...).OrderBy(...)` | Ordena menos itens |
| `ToList().Count` | `Count()` | Não cria a lista |
| `Select(x => x.Id).Contains(id)` em laço | Um `HashSet` com os códigos | Busca direta |

## Armadilha 5: uma viagem ao banco por item

Com [EF Core](/conceitos/consultar-com-linq-no-ef-core), a viagem é de verdade, pela rede. Um `foreach` que consulta o banco para cada pedido faz mil viagens onde uma bastaria. Tem até nome, [problema N+1](/conceitos/o-problema-n-1-no-ef-core), e costuma ser a razão número um de uma tela lenta.

## LINQ contra for

Um `for` escrito à mão ainda pode ganhar de uma consulta, por não chamar uma função a cada item. A distância vem caindo a cada versão do .NET, e em alguns casos, como `Sum` de um array de `int`, o LINQ usa instruções do processador que somam vários números de uma vez e fica na frente.

Em código de negócio, com centenas ou milhares de itens, essa diferença é menor do que a espera de uma única ida ao banco.

```ramos
Minha consulta está lenta. E agora?
Há busca dentro de laço -> Dictionary ou HashSet antes do laço
Há banco dentro de laço -> Uma consulta só, com todos os códigos
A mesma consulta é percorrida várias vezes -> ToList, uma vez
Nada disso, e roda milhões de vezes por segundo -> Meça com BenchmarkDotNet, e pense em for
Nada disso, e roda uma vez por clique -> O problema está em outro lugar
```

> [!nao] Meça do jeito certo
>
> Cronometrar com `Stopwatch` em volta de uma linha engana: a primeira execução inclui a tradução do código. Para comparar duas versões a sério, use o [BenchmarkDotNet](/conceitos/medir-com-benchmarkdotnet).

> [!atencao] Trocar clareza por nada
>
> Reescrever um `Where().Select()` como um laço de quinze linhas, para ganhar um milésimo em algo que roda uma vez por minuto, piora o programa. As cinco armadilhas valem o conserto porque trocam **milhões por milhares**. Fora delas, fique com o que se lê melhor.
