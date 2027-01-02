> [!definicao]
>
> Uma **transação** é um grupo de mudanças que vale **por inteiro ou não vale**. Ou o pagamento é gravado **e** o pedido é liberado, ou nenhum dos dois. Nunca a metade.

> [!analogia] A troca de chaves
>
> Na venda de um carro, o dinheiro e a chave trocam de mão **no mesmo instante**. Se o dinheiro cai no chão, a chave volta para o bolso. Ninguém aceita ficar sem o carro e sem o dinheiro. Transação é esse aperto de mãos: ou a troca se completa, ou nada aconteceu.

```animacao
troca-de-chaves-cs
```

## A que já existe

Um `SaveChanges` com várias mudanças é uma transação sozinho. Na maioria dos casos, **é tudo de que você precisa**: junte as mudanças e chame uma vez.

## Quando precisa de mais

Duas operações separadas, como um `ExecuteUpdate` e um `SaveChanges`:

```csharp transacao.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();
banco.Contas.AddRange(new() { Dono = "Hotel Sol", Saldo = 100m }, new() { Dono = "Lavanderia", Saldo = 0m });
banco.SaveChanges();

await Pagar(80m);
await Pagar(80m);

async Task Pagar(decimal valor)
{
    await using var transacao = await banco.Database.BeginTransactionAsync();

    await banco.Contas.Where(c => c.Dono == "Lavanderia")
        .ExecuteUpdateAsync(s => s.SetProperty(c => c.Saldo, c => c.Saldo + valor));

    var debitou = await banco.Contas.Where(c => c.Dono == "Hotel Sol" && c.Saldo >= valor)
        .ExecuteUpdateAsync(s => s.SetProperty(c => c.Saldo, c => c.Saldo - valor));

    if (debitou == 1)
    {
        await transacao.CommitAsync();
        Console.Write("pagou.    ");
    }
    else Console.Write("recusado. ");   // saiu sem Commit: o crédito é desfeito

    await transacao.DisposeAsync();
    Console.WriteLine(string.Join(", ", banco.Contas.AsNoTracking().OrderBy(c => c.Id).Select(c => $"{c.Dono}: {c.Saldo}")));
}

class Conta { public int Id { get; set; } public required string Dono { get; set; } public decimal Saldo { get; set; } }

class LavanderiaDb : DbContext
{
    public DbSet<Conta> Contas => Set<Conta>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

O resultado:

```text saída
pagou.    Hotel Sol: 20, Lavanderia: 80
recusado. Hotel Sol: 20, Lavanderia: 80
```

Na segunda vez, o crédito de 80 na lavanderia **chegou a acontecer** dentro da transação. Como o débito não deu, ele sumiu sem deixar rastro.

## O caminho

**Uma transação**

```fluxo
BeginTransactionAsync | O banco começa a anotar em separado
Suas operações | Só você enxerga o resultado
CommitAsync | Agora todos enxergam
Sem Commit | No Dispose, tudo volta ao que era
```

O `await using` garante a última linha mesmo quando uma exceção estoura no meio.

## Duas pessoas ao mesmo tempo

O **nível de isolamento** diz o quanto uma transação enxerga das outras.

| Nível | Garante | Custo |
| --- | --- | --- |
| `ReadCommitted`, padrão do PostgreSQL | Só lê o que já foi confirmado | Baixo |
| `RepeatableRead` | A mesma foto do banco do começo ao fim | O banco pode recusar e pedir para repetir |
| `Serializable` | Como se fosse uma de cada vez | Recusa mais: o código precisa saber repetir |

```csharp trecho
await banco.Database.BeginTransactionAsync(IsolationLevel.Serializable);
```

Para o caso comum de duas pessoas editando o mesmo pedido, prefira a [concorrência otimista](/conceitos/concorrencia-otimista-no-ef-core).

## Com nova tentativa ligada

Se você usa `EnableRetryOnFailure`, o EF exige que a transação inteira vá dentro de uma estratégia, para ele poder repetir **tudo** desde o começo:

```csharp trecho
var estrategia = banco.Database.CreateExecutionStrategy();
await estrategia.ExecuteAsync(async () =>
{
    await using var t = await banco.Database.BeginTransactionAsync();
    // operações…
    await t.CommitAsync();
});
```

> [!nao] Chamar outro sistema no meio
>
> Abrir a transação, chamar a operadora do cartão e esperar três segundos deixa linhas travadas por três segundos. Com muita gente, o banco para. Pior: se o `Commit` falhar depois, o cartão **já foi cobrado**, e não há *rollback* para isso. Use a [outbox](/conceitos/outbox-em-csharp).

> [!atencao] Transação não atravessa bancos
>
> Ela vale para uma conexão. Dois bancos, ou um banco e uma fila, pedem outro desenho, como a [saga](/conceitos/sagas-em-dotnet).
