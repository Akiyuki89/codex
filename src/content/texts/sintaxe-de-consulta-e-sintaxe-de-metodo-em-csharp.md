> [!definicao]
>
> O LINQ tem duas escritas. A **sintaxe de método** é a das chamadas com ponto: `.Where(...).Select(...)`. A **sintaxe de consulta** usa palavras, `from`, `where`, `select`, e lembra o SQL. O resultado é o mesmo.

> [!analogia] Dois caminhos para a praia
>
> Da cidade à praia há a **estrada** e a **rua da orla**. Chegam ao mesmo lugar, com a mesma areia. Todo mundo usa a estrada. Mas, em dia de mudança, com três carros em comboio, a orla é mais calma, porque dá para ver todos ao mesmo tempo. Ninguém precisa escolher um caminho para a vida. Precisa reconhecer os dois.

```animacao
dois-caminhos-para-a-praia-cs
```

## Lado a lado

```csharp dois.cs
Pedido[] pedidos = [new("Célia", 38m), new("Beto", 12m), new("Ana", 45m)];

var comPalavras =
    from p in pedidos
    where p.Total > 20m
    orderby p.Cliente
    select p.Cliente;

var comPontos = pedidos
    .Where(p => p.Total > 20m)
    .OrderBy(p => p.Cliente)
    .Select(p => p.Cliente);

Console.WriteLine(string.Join(", ", comPalavras));
Console.WriteLine(string.Join(", ", comPontos));
Console.WriteLine(comPalavras.SequenceEqual(comPontos));

record Pedido(string Cliente, decimal Total);
```

```bash
dotnet run dois.cs
```

```text saída
Ana, Célia
Ana, Célia
True
```

`from p in pedidos` dá o nome `p` a cada item, e ele vale até o fim. Não é preciso repetir `p =>` em cada etapa.

O `select` fica no **fim**, ao contrário do SQL. Assim o editor já sabe o que é `p` quando você chega nele e consegue sugerir os nomes.

## Uma vira a outra

Não são dois LINQs. O compilador **traduz** a forma com palavras para chamadas de método antes de qualquer coisa. Por isso a [execução adiada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp) e o custo são os mesmos.

| Com palavras | Com pontos |
| --- | --- |
| `where p.Total > 20` | `.Where(p => p.Total > 20)` |
| `select p.Cliente` | `.Select(p => p.Cliente)` |
| `orderby p.A, p.B descending` | `.OrderBy(p => p.A).ThenByDescending(p => p.B)` |
| `group p by p.Cor` | `.GroupBy(p => p.Cor)` |
| `join c in clientes on p.ClienteId equals c.Id` | `.Join(clientes, p => p.ClienteId, c => c.Id, ...)` |
| `from x in p.Pecas`, um segundo `from` | `.SelectMany(p => p.Pecas, ...)` |
| `let t = p.Total * 2` | Um `Select` no meio, guardando os dois |

## Onde as palavras ganham

**Com let**, que guarda uma conta para usar mais de uma vez:

```csharp guardar.cs
Item[] itens = [new("camisa", 4, 9.50m), new("meia", 2, 3m), new("edredom", 1, 45m)];

var caros =
    from i in itens
    let subtotal = i.Quantas * i.Preco
    where subtotal > 20m
    orderby subtotal descending
    select $"{i.Nome}: {subtotal:N2}";

foreach (string linha in caros) Console.WriteLine(linha);

record Item(string Nome, int Quantas, decimal Preco);
```

```bash
dotnet run guardar.cs
```

```text saída
edredom: 45,00
camisa: 38,00
```

**Com duas ou três listas**, porque todos os nomes continuam visíveis até o fim:

```csharp listas.cs
Cliente[] clientes = [new(1, "Célia"), new(2, "Beto")];
Pedido[] pedidos = [new(1, ["camisa", "meia"]), new(2, ["lençol"])];

var linhas =
    from p in pedidos
    join c in clientes on p.ClienteId equals c.Id
    from peca in p.Pecas
    where peca != "meia"
    select $"{c.Nome} deixou {peca}";

foreach (string linha in linhas) Console.WriteLine(linha);

record Cliente(int Id, string Nome);
record Pedido(int ClienteId, string[] Pecas);
```

```bash
dotnet run listas.cs
```

```text saída
Célia deixou camisa
Beto deixou lençol
```

Com pontos, a mesma consulta precisa carregar `c` e `p` de etapa em etapa, dentro de objetos anônimos.

No `join`, escreve-se **equals**, e não `==`. O lado esquerdo é da lista de cima, e o direito, da lista nova.

## Onde os pontos ganham

Muitas operações não têm palavra: `Take`, `Count`, `Any`, `First`, `Distinct`, `Chunk`, `MaxBy`. Dá para misturar, com parênteses:

```csharp mistura.cs
int[] n = [5, 3, 8, 1];

int quantos = (from x in n where x > 2 select x).Count();
Console.WriteLine(quantos);
```

```bash
dotnet run mistura.cs
```

```text saída
3
```

Nesse caso, `n.Count(x => x > 2)` diz o mesmo em um terço do espaço.

```ramos
Qual eu escrevo?
Um ou dois passos -> Pontos
Precisa de Take, Any, First -> Pontos
Dois joins, ou uma conta usada três vezes -> Palavras
A equipe só usa uma -> A da equipe
```

> [!nao] Fora do LINQ
>
> A forma com palavras funciona com qualquer tipo que tenha métodos chamados `Select`, `Where` e `SelectMany`. Algumas bibliotecas aproveitam isso para encadear [resultados sem exceção](/conceitos/erros-sem-excecao-o-tipo-result-em-csharp).

> [!atencao] select obrigatório
>
> Uma consulta com palavras tem de terminar em `select` ou `group`. Quem vem do SQL põe o `select` no começo, e o compilador aponta um erro confuso na linha do `from`. A ordem é: **de onde**, quais, como ordenar, **o quê**.
