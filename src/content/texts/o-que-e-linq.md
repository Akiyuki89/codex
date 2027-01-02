> [!definicao]
>
> **LINQ** (fala-se "link") quer dizer "consulta integrada à linguagem". É um conjunto de métodos, como `Where`, `Select` e `OrderBy`, que fazem perguntas a coleções. Em vez de descrever **como** percorrer, você diz **o que** quer.

> [!analogia] Pedir ao garçom
>
> No restaurante você diz: "**três cafés, sem açúcar, o menor primeiro para o meu filho**". Não diz "vá até a cozinha, pegue a primeira xícara, olhe se tem açúcar, se tiver devolva, pegue a segunda...". O garçom conhece o caminho. Você conhece o **resultado**. Um laço é dar cada passo. O LINQ é fazer o pedido.

```animacao
pedido-ao-garcom-cs
```

## O mesmo pedido, dos dois jeitos

Nomes dos clientes com total acima de 30 reais, em ordem alfabética:

```csharp garcom.cs
List<Pedido> pedidos =
[
    new("Célia", 38m), new("Beto", 12m), new("Ana", 45m), new("Davi", 31m)
];

// passo a passo
List<string> nomes = [];
foreach (Pedido p in pedidos)
{
    if (p.Total > 30m) nomes.Add(p.Cliente);
}
nomes.Sort();
Console.WriteLine(string.Join(", ", nomes));

// com LINQ
var consulta = pedidos
    .Where(p => p.Total > 30m)
    .Select(p => p.Cliente)
    .Order();

Console.WriteLine(string.Join(", ", consulta));

record Pedido(string Cliente, decimal Total);
```

```bash
dotnet run garcom.cs
```

```text saída
Ana, Célia, Davi
Ana, Célia, Davi
```

A segunda versão se lê de cima para baixo: dos pedidos, **onde** o total passa de 30, **selecione** o cliente, **em ordem**. Cada `p => ...` é uma [lambda](/conceitos/lambdas-em-csharp), uma pergunta feita a cada item.

## Uma linha de etapas

Cada método recebe uma sequência e devolve **outra**. Por isso se encaixam:

**Os pedidos passando pelas etapas**

```fluxo
pedidos | Célia 38, Beto 12, Ana 45, Davi 31
Where | Célia 38, Ana 45, Davi 31
Select | Célia, Ana, Davi
Order | Ana, Célia, Davi
```

A lista `pedidos` não mudou em nenhum momento. LINQ **pergunta**, e não altera.

## Funciona com quase tudo

O que se percorre com `foreach` aceita LINQ: arrays, listas, dicionários, textos, linhas de arquivo.

```csharp tudo.cs
string frase = "a roupa da rainha";
Console.WriteLine(frase.Count(c => c == 'a'));

Dictionary<string, decimal> precos = new() { ["camisa"] = 9.50m, ["edredom"] = 45m };
Console.WriteLine(precos.MaxBy(par => par.Value).Key);

int[] numeros = [5, 3, 8];
Console.WriteLine(numeros.Where(n => n > 4).Sum());

Console.WriteLine(Enumerable.Range(1, 5).Sum());
```

```bash
dotnet run tudo.cs
```

```text saída
5
edredom
13
15
```

Os métodos são [extensões](/conceitos/metodos-de-extensao-em-csharp) de `IEnumerable<T>` e moram em `System.Linq`, que os projetos novos já abrem sozinhos.

## O mapa dos métodos

| Quero | Método | Artigo |
| --- | --- | --- |
| Escolher quais | `Where`, `Take`, `Skip`, `Distinct` | [Where, Select e OrderBy](/conceitos/where-select-e-orderby-em-csharp) |
| Transformar cada um | `Select`, `SelectMany` | o mesmo |
| Ordenar | `Order`, `OrderBy`, `ThenBy` | o mesmo |
| Agrupar e juntar listas | `GroupBy`, `Join`, `Zip` | [GroupBy, Join e Zip](/conceitos/groupby-join-e-zip-em-csharp) |
| Resumir em um valor | `Sum`, `Count`, `Max`, `Average` | [Sum, Count e Aggregate](/conceitos/somar-e-resumir-sum-count-e-aggregate-em-csharp) |
| Achar um, ou perguntar | `First`, `Single`, `Any`, `All` | [First, Single, Any e All](/conceitos/first-single-any-e-all-em-csharp) |
| Guardar o resultado | `ToList`, `ToArray`, `ToDictionary` | [Execução adiada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp) |

## O mesmo LINQ no banco de dados

A frase `pedidos.Where(p => p.Total > 30)` também pode virar SQL e rodar no banco. Quem traduz é o EF Core, e a mecânica está em [IQueryable](/conceitos/iqueryable-e-arvores-de-expressao-em-csharp). Aprender os métodos aqui, com listas, já é aprender a consultar tabelas.

```ramos
LINQ ou laço?
Filtrar, transformar, agrupar, resumir -> LINQ
Cada item dispara uma ação, como gravar ou avisar -> foreach
A conta depende do item anterior de um jeito enrolado -> foreach
A consulta ficou com nove etapas -> Divida, com nomes no meio
```

> [!nao] Comparar com outras linguagens
>
> Se você veio do JavaScript, `Where` é `filter`, `Select` é `map` e `Aggregate` é `reduce`. Os nomes do C# vêm do SQL.

> [!atencao] Só usar LINQ
>
> Depois de aprender, dá vontade de transformar todo laço em uma frase de LINQ. Uma corrente de dez métodos com lambdas de cinco linhas é mais difícil de ler, e de depurar, do que o laço. Prefira o que a próxima pessoa entende de primeira.
