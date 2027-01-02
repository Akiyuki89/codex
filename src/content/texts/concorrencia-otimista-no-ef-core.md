> [!definicao]
>
> Duas atendentes abrem o pedido 7. Uma muda a data, a outra muda o preço, e **a segunda a gravar apaga o trabalho da primeira** sem perceber. A **concorrência otimista** detecta isso: ninguém trava nada, mas quem chega atrasado é avisado.

> [!analogia] O documento com número de revisão
>
> Dois colegas baixam o contrato, **revisão 4**. A Lia devolve a dela, e vira revisão 5. Quando o Beto entrega a sua, a secretária olha: "a sua partiu da revisão 4, e já estamos na 5. Pegue a nova e refaça." Ninguém precisou trancar o contrato na gaveta a manhã toda.

```animacao
numero-de-revisao-cs
```

## A disputa

```csharp disputa.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using (var b = new LavanderiaDb())
{
    b.Database.EnsureCreated();
    b.Add(new Pedido { Cliente = "Ana", Total = 38m });
    b.SaveChanges();
}

using var lia = new LavanderiaDb();
using var beto = new LavanderiaDb(mostrar: true);

var daLia = await lia.Pedidos.FirstAsync(p => p.Cliente == "Ana");
var doBeto = (await beto.Pedidos.AsTracking().ToListAsync())[0];

daLia.Total = 42m;
await lia.SaveChangesAsync();
Console.WriteLine(">>> Lia gravou 42");

doBeto.Total = 35m;
try
{
    await beto.SaveChangesAsync();
}
catch (DbUpdateConcurrencyException erro)
{
    var linha = erro.Entries.Single();
    var atual = (Pedido)(await linha.GetDatabaseValuesAsync())!.ToObject();
    Console.WriteLine($">>> Beto queria {doBeto.Total}, mas agora está {atual.Total}");
}

class Pedido
{
    public int Id { get; set; }
    public required string Cliente { get; set; }
    public decimal Total { get; set; }
    [Timestamp] public uint Versao { get; set; }
}

class LavanderiaDb(bool mostrar = false) : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o)
    {
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo").EnableSensitiveDataLogging();
        if (mostrar) o.LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted]);
    }
}
```

O resultado:

```text saída
SELECT p."Id", p."Cliente", p."Total", p.xmin
FROM "Pedidos" AS p
>>> Lia gravou 42
-- @p1='1', @p0='35', @p2='751'
UPDATE "Pedidos" SET "Total" = @p0
WHERE "Id" = @p1 AND xmin = @p2
RETURNING xmin;
-- @p='1'
SELECT p."Id", p."Cliente", p."Total", p.xmin
FROM "Pedidos" AS p
WHERE p."Id" = @p
LIMIT 1
>>> Beto queria 35, mas agora está 42
```

Olhe o `WHERE` do `UPDATE`: além do número do pedido, ele exige a **versão** lida. Como a Lia já tinha mudado a linha, nenhuma correspondeu, e o EF entendeu o recado. A consulta do fim é o Beto buscando o valor atual.

## De onde vem a versão

| Banco | Como |
| --- | --- |
| PostgreSQL | `[Timestamp] uint`: usa a coluna interna `xmin`, que muda sozinha. Nenhuma coluna a mais |
| SQL Server | `[Timestamp] byte[]`: coluna `rowversion`, também automática |
| Qualquer um | `[ConcurrencyCheck]` em um campo seu, que **você** muda a cada gravação |

## O que fazer com quem perdeu

```ramos
Os dados mudaram. E agora?
Pessoa editando uma tela -> Mostre os dois valores e deixe-a escolher
Mudança que não depende do valor lido -> Releia e grave de novo
Dinheiro, estoque, vaga -> Releia, confira a regra outra vez e só então grave
```

Gravar por cima sem perguntar é voltar ao problema original.

## Na API

Entre abrir a tela e gravar passam minutos, e o objeto lido já se perdeu. Por isso a versão **viaja até o navegador e volta**:

```csharp trecho
app.MapPut("/pedidos/{id:int}", async (int id, Alterar dados, LavanderiaDb banco) =>
{
    var pedido = await banco.Pedidos.FindAsync(id);
    if (pedido is null) return Results.NotFound();

    // compara com a versão que a pessoa tinha na tela
    banco.Entry(pedido).Property(p => p.Versao).OriginalValue = dados.Versao;
    pedido.Total = dados.Total;

    try { await banco.SaveChangesAsync(); }
    catch (DbUpdateConcurrencyException)
    {
        return Results.Problem("Alguém mudou este pedido. Recarregue a página.", statusCode: 409);
    }
    return Results.NoContent();
});
```

A linha do `OriginalValue` é a que mais se esquece. Sem ela, a comparação é com a versão lida **agora há pouco**, e nunca falha. O jeito que o HTTP oferece é mandar a versão no cabeçalho `ETag`, recebê-la em `If-Match` e responder 412.

## Otimista ou pessimista?

| | Otimista | Pessimista |
| --- | --- | --- |
| Como | Confere no fim | Tranca a linha (`SELECT … FOR UPDATE`) |
| Bom quando | Conflito é raro | Conflito é comum, e a operação é curta |
| Risco | Refazer trabalho | Fila, e uma trava esquecida parando todos |

> [!nao] Somar sem ler
>
> Para "tirar 1 do estoque", nem precisa de versão. `ExecuteUpdate` com `Where(e => e.Quantidade > 0)` e `SetProperty(e => e.Quantidade, e => e.Quantidade - 1)` faz a conta **dentro do banco**, de uma vez. Retornou zero linhas? Acabou o estoque.

> [!atencao] Teste a disputa
>
> Abra dois `DbContext` no mesmo teste, como no exemplo, grave pelos dois e espere a exceção. Sem esse teste, ninguém nota quando a proteção é removida por engano.
