> [!definicao]
>
> **IQueryable** é uma consulta que será executada **em outro lugar**, quase sempre um banco de dados. Para isso, a lambda não é compilada como função. Ela é guardada como uma **árvore de expressão**, uma descrição do código que outro programa consegue ler e traduzir.

> [!analogia] O arquivista da outra cidade
>
> O arquivo da lavanderia fica em outra cidade. Você precisa dos pedidos acima de 50 reais. Jeito um: "**mandem tudo**". Chega um caminhão com quarenta mil fichas, e você separa na calçada. Jeito dois: você escreve **em um papel** "só os acima de 50, em ordem de nome", o arquivista lê, procura lá e manda um envelope. O papel precisa estar em uma língua que **ele** entenda.

```animacao
arquivista-de-outra-cidade-cs
```

## Código ou descrição do código

```csharp arvore.cs
using System.Linq.Expressions;

Func<int, bool> funcao = n => n > 50;
Expression<Func<int, bool>> descricao = n => n > 50;

Console.WriteLine(funcao(60));
Console.WriteLine(descricao);

var comparacao = (BinaryExpression)descricao.Body;
Console.WriteLine($"{comparacao.NodeType}: esquerda {comparacao.Left}, direita {comparacao.Right}");

Console.WriteLine(descricao.Compile()(60));
```

```bash
dotnet run arvore.cs
```

```text saída
True
n => (n > 50)
GreaterThan: esquerda n, direita 50
True
```

A lambda escrita é **a mesma** nas duas linhas. O tipo da variável mudou tudo:

- em um `Func`, ela vira instruções, e só dá para **chamar**;
- em um `Expression<Func<...>>`, ela vira um objeto com partes: uma comparação "maior que", com `n` à esquerda e 50 à direita. Dá para **ler**.

Quem lê a árvore pode escrever outra coisa no lugar. É assim que C# vira SQL.

## Ver o SQL nascer

O [EF Core](/conceitos/o-que-e-um-orm-e-o-que-e-o-ef-core) é quem mais usa isso. Este programa não abre banco nenhum, apenas pede a tradução:

```csharp traduz.cs
#:package Microsoft.EntityFrameworkCore.Sqlite@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using Loja loja = new();

var consulta = loja.Pedidos
    .Where(p => p.Total > 50)
    .OrderBy(p => p.Cliente)
    .Select(p => new { p.Cliente, p.Total });

Console.WriteLine(consulta.ToQueryString());

class Pedido
{
    public int Id { get; set; }
    public string Cliente { get; set; } = "";
    public double Total { get; set; }
}

class Loja : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=loja.db");
}
```

```bash
dotnet run traduz.cs
```

```text saída
SELECT "p"."Cliente", "p"."Total"
FROM "Pedidos" AS "p"
WHERE "p"."Total" > 50.0
ORDER BY "p"."Cliente"
```

O `Where` virou `WHERE`, o `OrderBy` virou `ORDER BY`, e só as duas colunas do `Select` foram pedidas. O banco faz o serviço e manda o envelope.

A linha `PublishAot=false` é necessária porque o EF Core descobre as classes por [reflexão](/conceitos/reflexao-em-csharp), e programas de arquivo único vêm preparados para um modo de publicação que não a permite.

## Quando não há tradução

O arquivista só entende o que tem correspondência em SQL. Um método seu, ele nunca viu:

```csharp seumetodo.cs
#:package Microsoft.EntityFrameworkCore.Sqlite@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using Loja loja = new();

try
{
    Console.WriteLine(loja.Pedidos.Where(p => Regras.EhCaro(p)).ToQueryString());
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message.Split(". ")[0]);
}

static class Regras { public static bool EhCaro(Pedido p) => p.Total > 50; }

class Pedido { public int Id { get; set; } public double Total { get; set; } }

class Loja : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=loja.db");
}
```

```bash
dotnet run seumetodo.cs
```

```text saída
The LINQ expression 'DbSet<Pedido>()
    .Where(p => Regras.EhCaro(p))' could not be translated
```

*Could not be translated*. Ele olha a árvore e vê uma chamada a `EhCaro`, sem saber o que há dentro. Escreva a condição direto na lambda, ou guarde-a em um `Expression<Func<Pedido, bool>>` e passe a variável.

## A fronteira

O mesmo `Where` muda de lugar conforme o tipo da variável em que você o chama:

| | `IQueryable<T>` | `IEnumerable<T>` |
| --- | --- | --- |
| A lambda é | Uma descrição | Uma função |
| Onde roda | No banco | No seu programa |
| Métodos seus dentro dela | Não | Sim |
| O que viaja pela rede | Só o resultado | Tudo o que veio antes |

`AsEnumerable()`, `ToList()` e guardar em uma variável `IEnumerable<Pedido>` são a **fronteira**: dali em diante, o que vier roda na memória. Veja o engano clássico:

```csharp
IEnumerable<Pedido> todos = loja.Pedidos;       // aqui a descrição se perdeu
var caros = todos.Where(p => p.Total > 50);     // traz a tabela inteira e filtra aqui
```

Compila, dá o resultado certo e funciona com dez linhas. Com dois milhões, derruba o servidor.

```ramos
Onde deve rodar?
Filtrar, ordenar, somar, paginar -> No banco, antes do ToList
Formatar texto, chamar um método meu -> Aqui, depois do ToList
Não sei se virou SQL -> Chame ToQueryString e leia
```

> [!nao] Não precisa montar árvores à mão
>
> A classe `Expression` permite construir uma consulta peça por peça, para telas de filtro muito dinâmicas. É trabalhoso. Encadear `Where` com `if`, como em [execução adiada](/conceitos/execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp), resolve quase todos os casos.

> [!atencao] Devolver IQueryable para longe
>
> Um método que devolve `IQueryable` entrega uma consulta **em aberto**. Alguém na tela acrescenta um `Where` sem índice, ou a percorre quando a conexão já fechou, e o erro surge longe do banco. Dentro da camada de dados, tudo bem. Para fora, devolva a lista pronta.
