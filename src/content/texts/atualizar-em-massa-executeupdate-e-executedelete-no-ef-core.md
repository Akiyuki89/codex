> [!definicao]
>
> Para dar 10% de aumento em mil preços, o caminho comum **lê mil objetos**, muda cada um e manda mil `UPDATE`. Com **`ExecuteUpdate`**, você manda **uma ordem** ao banco, e ele muda as mil linhas sozinho.

> [!analogia] O aviso no alto-falante
>
> A escola mudou o horário de saída. Dá para chamar cada aluno à secretaria, trocar o cartão e mandar de volta. Ou ligar o **alto-falante**: "turmas da manhã, saída às onze e meia". Uma frase, todos avisados. Só não serve quando é preciso **conversar** com cada um.

```animacao
alto-falante-da-escola-cs
```

## Os dois caminhos, medidos

```csharp massa.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();
banco.AddRange(Enumerable.Range(1, 10_000).Select(i => new Servico { Nome = $"s{i}", Preco = 10m, Ativo = i % 10 != 0 }));
banco.SaveChanges();
banco.ChangeTracker.Clear();

var t = Stopwatch.StartNew();
foreach (var s in await banco.Servicos.Where(s => s.Ativo).ToListAsync())
    s.Preco *= 1.10m;
await banco.SaveChangesAsync();
Console.WriteLine($"um por um: {t.ElapsedMilliseconds} ms");

LavanderiaDb.Mostrar = true;
t.Restart();
var mudou = await banco.Servicos
    .Where(s => s.Ativo)
    .ExecuteUpdateAsync(a => a.SetProperty(s => s.Preco, s => s.Preco * 1.10m));
Console.WriteLine($"de uma vez: {t.ElapsedMilliseconds} ms, {mudou} linhas");

var saiu = await banco.Servicos.Where(s => !s.Ativo).ExecuteDeleteAsync();
Console.WriteLine($"apagadas: {saiu}");

class Servico { public int Id { get; set; } public required string Nome { get; set; } public decimal Preco { get; set; } public bool Ativo { get; set; } }

class LavanderiaDb : DbContext
{
    public static bool Mostrar;
    public DbSet<Servico> Servicos => Set<Servico>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .LogTo(texto => { if (Mostrar) Console.WriteLine(texto); }, [RelationalEventId.CommandExecuted]);
}
```

O resultado:

```text saída
um por um: 958 ms
UPDATE "Servicos" AS s
SET "Preco" = s."Preco" * 1.1
WHERE s."Ativo"
de uma vez: 49 ms, 9000 linhas
DELETE FROM "Servicos" AS s
WHERE NOT (s."Ativo")
apagadas: 1000
```

O tempo muda de máquina para máquina. O que não muda é a forma: **nove mil** comandos de um lado e **um** do outro.

## Mudar só às vezes

Desde o EF Core 10, a parte de dentro aceita código comum, com `if`:

```csharp trecho
await banco.Pedidos.Where(p => p.Id == id).ExecuteUpdateAsync(a =>
{
    a.SetProperty(p => p.AlteradoEm, DateTimeOffset.UtcNow);
    if (dados.Situacao is not null) a.SetProperty(p => p.Situacao, dados.Situacao);
});
```

## O que fica de fora

| | `SaveChanges` | `ExecuteUpdate` |
| --- | --- | --- |
| Regras dentro da entidade | Rodam | **Não rodam** |
| [Interceptador](/conceitos/interceptadores-e-auditoria-automatica-no-ef-core) de auditoria | Roda | **Não roda** |
| [Concorrência otimista](/conceitos/concorrencia-otimista-no-ef-core) | Automática | Escreva no `Where` |
| Objetos que já estão na mesa | Atualizados | Ficam com o valor **velho** |
| Quando grava | No `SaveChanges` | Na hora |

## Inserir muito

Para inserir, `AddRange` com um `SaveChanges` já junta os comandos em lotes, e dá conta de milhares. Para **centenas de milhares**, use o `COPY` do PostgreSQL, que o Npgsql oferece com `BeginBinaryImportAsync`, ou uma biblioteca de carga em massa. Algumas são pagas: confira a licença.

> [!nao] Esqueci o Where
>
> `banco.Pedidos.ExecuteDeleteAsync()` apaga **a tabela inteira**, sem perguntar e sem `SaveChanges` para desistir. Escreva o `Where` primeiro, rode com `CountAsync` no lugar e confira o número antes de trocar.

> [!atencao] Milhões de linhas
>
> Um comando que muda cinco milhões de linhas segura travas por muito tempo. Faça em fatias: um laço que mexe em 5 mil por vez até o retorno ser zero.
