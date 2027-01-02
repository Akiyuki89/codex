> [!definicao]
>
> No EF Core você não manda "insira" nem "atualize". Você **mexe nos objetos** e, no fim, chama **`SaveChanges`**. Ele compara o que havia com o que há agora e escreve só o SQL necessário.

> [!analogia] A lista de compras
>
> Você anda pela casa com um papel: falta arroz, acabou o sabão, risque o leite porque já tem. Nenhuma compra aconteceu ainda. Só no fim você vai ao mercado, **uma vez**, e resolve a lista inteira. `Add`, `Remove` e mudar propriedades são anotar no papel. `SaveChanges` é ir ao mercado.

```animacao
lista-de-compras-cs
```

## As três operações

```csharp mudancas.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();

Console.WriteLine("### inserir");
var ana = new Pedido { Cliente = "Ana", Total = 38m };
var davi = new Pedido { Cliente = "Davi", Total = 12m };
banco.Pedidos.AddRange(ana, davi);
await banco.SaveChangesAsync();
Console.WriteLine($"o banco deu o número {ana.Id} para a Ana");

Console.WriteLine("### atualizar");
var pedido = await banco.Pedidos.FindAsync(ana.Id);
pedido!.Total = 42m;
await banco.SaveChangesAsync();

Console.WriteLine("### remover");
banco.Pedidos.Remove(davi);
await banco.SaveChangesAsync();

Console.WriteLine("### nada mudou");
Console.WriteLine($"{await banco.SaveChangesAsync()} linhas");

class Pedido
{
    public int Id { get; set; }
    public required string Cliente { get; set; }
    public string Situacao { get; set; } = "recebido";
    public decimal Total { get; set; }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .EnableSensitiveDataLogging()
        .LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted]);
}
```

O resultado:

```text saída
### inserir
-- @p0='Ana', @p1='recebido', @p2='38', @p3='Davi', @p4='recebido', @p5='12'
INSERT INTO "Pedidos" ("Cliente", "Situacao", "Total")
VALUES (@p0, @p1, @p2)
RETURNING "Id";
INSERT INTO "Pedidos" ("Cliente", "Situacao", "Total")
VALUES (@p3, @p4, @p5)
RETURNING "Id";
o banco deu o número 1 para a Ana
### atualizar
-- @p1='1', @p0='42'
UPDATE "Pedidos" SET "Total" = @p0
WHERE "Id" = @p1;
### remover
-- @p0='2'
DELETE FROM "Pedidos"
WHERE "Id" = @p0;
### nada mudou
0 linhas
```

Quatro coisas para notar:

1. Os dois `INSERT` foram juntos, em **uma viagem** só.
2. O `UPDATE` tocou apenas em `Total`. A situação e o cliente ficaram quietos.
3. Não apareceu nenhum `SELECT` antes do `UPDATE`. O `FindAsync` achou o pedido 1 **na mesa**, porque ele já tinha sido rastreado.
4. No fim, sem mudança, nem foi ao banco.

`EnableSensitiveDataLogging` mostra os valores dos parâmetros. Use só no seu computador, porque em produção ele põe dados de clientes no log.

## Achar um

| Método | Se não achar | Se achar dois |
| --- | --- | --- |
| `FindAsync(id)` | `null`. Olha primeiro na mesa | Impossível: é a chave |
| `FirstOrDefaultAsync(…)` | `null` | Pega o primeiro |
| `SingleOrDefaultAsync(…)` | `null` | Estoura |
| `FirstAsync`, `SingleAsync` | Estouram | Primeiro / estoura |

## Atualizar a partir de um pedido HTTP

```csharp trecho
app.MapPut("/pedidos/{id:int}", async (int id, AlterarPedido dados, LavanderiaDb banco) =>
{
    var pedido = await banco.Pedidos.FindAsync(id);
    if (pedido is null) return Results.NotFound();

    pedido.Cliente = dados.Cliente;      // só os campos permitidos
    pedido.Total = dados.Total;
    await banco.SaveChangesAsync();
    return Results.NoContent();
});
```

Busque, mude, grave. O método `Update(objeto)` existe, mas marca **todas** as colunas como alteradas, até as que o cliente da API não mandou. Um campo ausente vira nulo no banco.

## Apagar sem buscar

Para remover, não é preciso ler antes:

```csharp trecho
var apagados = await banco.Pedidos.Where(p => p.Id == id).ExecuteDeleteAsync();
return apagados == 0 ? Results.NotFound() : Results.NoContent();
```

## Tudo ou nada

Se um `SaveChanges` tem dez mudanças e a nona viola uma regra do banco, **nenhuma** fica. Ele abre uma [transação](/conceitos/transacoes-no-ef-core) sozinho.

> [!nao] SaveChanges dentro do laço
>
> Chamar a cada volta faz uma ida ao banco por item. Mil itens, mil viagens. Acumule com `Add` e salve **uma vez** depois do laço.

> [!atencao] O erro vem embrulhado
>
> Quando o banco recusa, chega uma `DbUpdateException`. O motivo de verdade está no `InnerException`. No PostgreSQL, `SqlState` igual a `23505` quer dizer valor repetido em um índice único, e a resposta certa da API é 409.
