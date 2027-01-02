> [!definicao]
>
> Um **interceptador** é uma classe chamada pelo EF **no meio** de uma operação: antes de salvar, depois de salvar, antes de cada comando. Com um deles, toda linha ganha "criado em", "alterado em" e "por quem" **sem** repetir isso em cada tela.

> [!analogia] O protocolo na saída
>
> Nenhum documento sai do escritório sem passar pelo balcão do **protocolo**, que carimba data, hora e nome de quem mandou. Quem escreve o documento nem pensa nisso. Se cada um tivesse de carimbar o seu, metade sairia sem carimbo, e justo a metade que daria problema.

```animacao
protocolo-na-saida-cs
```

## O carimbo

```csharp auditoria.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

var relogio = new DateTimeOffset(2027, 1, 10, 9, 0, 0, TimeSpan.Zero);

using var banco = new LavanderiaDb(new Carimbo(() => relogio, () => "rute"));
banco.Database.EnsureCreated();

var pedido = new Pedido { Cliente = "Ana" };
banco.Add(pedido);
await banco.SaveChangesAsync();
Mostrar("criou");

relogio = relogio.AddHours(5);
pedido.Cliente = "Ana Lima";
await banco.SaveChangesAsync();
Mostrar("mudou");

relogio = relogio.AddDays(1);
banco.Remove(pedido);
await banco.SaveChangesAsync();
Mostrar("apagou");
Console.WriteLine($"ainda no banco: {await banco.Pedidos.AsNoTracking().CountAsync()}");

void Mostrar(string o) => Console.WriteLine($"{o,-7} criado {pedido.CriadoEm:dd/MM HH:mm}  alterado {pedido.AlteradoEm:dd/MM HH:mm} por {pedido.Por}  apagado {pedido.ApagadoEm:dd/MM HH:mm}");

interface IAuditado
{
    DateTimeOffset CriadoEm { get; set; }
    DateTimeOffset AlteradoEm { get; set; }
    DateTimeOffset? ApagadoEm { get; set; }
    string? Por { get; set; }
}

class Carimbo(Func<DateTimeOffset> agora, Func<string> quem) : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData dados, InterceptionResult<int> resultado, CancellationToken cancelar = default)
    {
        foreach (var e in dados.Context!.ChangeTracker.Entries<IAuditado>())
        {
            if (e.State == EntityState.Deleted)
            {
                e.State = EntityState.Modified;      // em vez de apagar, marca
                e.Entity.ApagadoEm = agora();
            }

            if (e.State == EntityState.Added) e.Entity.CriadoEm = agora();
            if (e.State is EntityState.Added or EntityState.Modified)
                (e.Entity.AlteradoEm, e.Entity.Por) = (agora(), quem());
        }

        return base.SavingChangesAsync(dados, resultado, cancelar);
    }
}

class Pedido : IAuditado
{
    public int Id { get; set; }
    public required string Cliente { get; set; }
    public DateTimeOffset CriadoEm { get; set; }
    public DateTimeOffset AlteradoEm { get; set; }
    public DateTimeOffset? ApagadoEm { get; set; }
    public string? Por { get; set; }
}

class LavanderiaDb(Carimbo carimbo) : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .AddInterceptors(carimbo);
}
```

O resultado:

```text saída
criou   criado 10/01 09:00  alterado 10/01 09:00 por rute  apagado 
mudou   criado 10/01 09:00  alterado 10/01 14:00 por rute  apagado 
apagou  criado 10/01 09:00  alterado 11/01 14:00 por rute  apagado 11/01 14:00
ainda no banco: 1
```

O código principal só mexeu no cliente e mandou apagar. Datas, autor e a troca do apagar por marcar vieram do interceptador. O relógio entrou por fora para o teste poder andar no tempo.

## Em uma API

Ali, "quem" sai do usuário logado, e o interceptador é criado a cada pedido:

```csharp trecho
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<Carimbo>();
builder.Services.AddDbContext<LavanderiaDb>((servicos, o) => o
    .UseNpgsql(conexao)
    .AddInterceptors(servicos.GetRequiredService<Carimbo>()));
```

## Os tipos de interceptador

| Classe ou interface | Entra em | Uso |
| --- | --- | --- |
| `SaveChangesInterceptor` | Antes e depois de salvar | Auditoria, [eventos](/conceitos/servicos-e-eventos-de-dominio-em-csharp), [outbox](/conceitos/outbox-em-csharp) |
| `DbCommandInterceptor` | Cada comando SQL | Anotar consultas lentas |
| `DbConnectionInterceptor` | Abrir e fechar conexão | Token de acesso que expira |
| `IMaterializationInterceptor` | Objeto recém-lido | Preencher algo que não está no banco |

## Auditoria de verdade

"Quem mudou por último" não conta **o que** mudou. Para isso, grave em outra tabela o valor antigo e o novo, que estão em `e.Properties`, no `OriginalValue` e no `CurrentValue`. Grave no **mesmo** `SaveChanges`: se a mudança for desfeita, o registro dela também é.

> [!nao] O que passa por fora
>
> `ExecuteUpdate`, `ExecuteDelete` e SQL à mão vão direto ao banco, e o interceptador de `SaveChanges` nem fica sabendo. Se usar um deles em uma tabela auditada, preencha `AlteradoEm` junto, no próprio comando.

> [!atencao] Interceptador ou gatilho do banco?
>
> Um gatilho (*trigger*) pega até quem entra por fora do programa. Em troca, fica escondido do código e não sabe quem é o usuário da API. Para exigências legais pesadas, há equipes que usam os dois.
