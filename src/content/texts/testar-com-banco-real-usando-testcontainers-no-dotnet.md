> [!definicao]
>
> **Testcontainers** é uma biblioteca que liga um contêiner **de dentro do teste**. Você pede um PostgreSQL, ela sobe um novinho em uma porta livre, entrega o endereço e o apaga no fim. O teste roda contra o **mesmo banco** da produção.

> [!analogia] O boneco e o paciente simulado
>
> Treinar a injeção em uma **laranja** ensina a segurar a seringa. Mas laranja não tem veia, não se mexe e não reclama. O **paciente simulado** reage como gente. O banco em memória é a laranja. O contêiner é o paciente simulado: reage de verdade, e ninguém se machuca.

```animacao
laranja-e-paciente-cs
```

## O que a laranja não mostra

O mesmo teste nos dois. A regra diz que dois pedidos não podem ter o mesmo código:

```csharp Lavanderia.cs
using Microsoft.EntityFrameworkCore;

public class Pedido { public int Id { get; set; } public required string Codigo { get; set; } }

public class LavanderiaDb(DbContextOptions<LavanderiaDb> o) : DbContext(o)
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnModelCreating(ModelBuilder m) => m.Entity<Pedido>().HasIndex(p => p.Codigo).IsUnique();
}
```

```csharp CodigoUnicoTestes.cs
using Microsoft.EntityFrameworkCore;
using Testcontainers.PostgreSql;

public class BancoDeVerdade : IAsyncLifetime
{
    readonly PostgreSqlContainer caixa = new PostgreSqlBuilder("postgres:17-alpine").Build();
    public DbContextOptions<LavanderiaDb> Opcoes { get; private set; } = null!;

    public async ValueTask InitializeAsync()
    {
        await caixa.StartAsync();
        Opcoes = new DbContextOptionsBuilder<LavanderiaDb>().UseNpgsql(caixa.GetConnectionString()).Options;
        await using var banco = new LavanderiaDb(Opcoes);
        await banco.Database.EnsureCreatedAsync();   // em um projeto real: MigrateAsync
    }

    public ValueTask DisposeAsync() => caixa.DisposeAsync();
}

public class CodigoUnicoTestes(BancoDeVerdade banco) : IClassFixture<BancoDeVerdade>
{
    [Fact]
    public Task Em_memoria() => Recusa_repetido(new DbContextOptionsBuilder<LavanderiaDb>().UseInMemoryDatabase("x").Options);

    [Fact]
    public Task No_PostgreSQL() => Recusa_repetido(banco.Opcoes);

    static async Task Recusa_repetido(DbContextOptions<LavanderiaDb> opcoes)
    {
        await using var b = new LavanderiaDb(opcoes);
        b.AddRange(new Pedido { Codigo = "A-1" }, new Pedido { Codigo = "A-1" });
        await Assert.ThrowsAsync<DbUpdateException>(() => b.SaveChangesAsync());
    }
}
```

O resultado:

```text saída
passed CodigoUnicoTestes.No_PostgreSQL
failed CodigoUnicoTestes.Em_memoria
  Assert.Throws() Failure: No exception was thrown
  Expected: typeof(Microsoft.EntityFrameworkCore.DbUpdateException)
    at CodigoUnicoTestes.Recusa_repetido(DbContextOptions`1 opcoes) in CodigoUnicoTestes.cs:32
    at CodigoUnicoTestes.Recusa_repetido(DbContextOptions`1 opcoes) in CodigoUnicoTestes.cs:32
Test run summary: Failed!
  total: 2
  failed: 1
  succeeded: 1
```

O banco em memória **aceitou** os dois códigos iguais. Ele também ignora transações, chaves estrangeiras e SQL à mão. A própria documentação da Microsoft desaconselha usá-lo para isso.

## Um banco para muitos testes

Subir o contêiner leva alguns segundos. Faça isso **uma vez** por rodada, com uma *fixture* dividida, e limpe entre os testes:

| Jeito de isolar | Velocidade | Cuidado |
| --- | --- | --- |
| Desfazer a transação no fim | Muito rápido | Não serve se o código testado abre a própria |
| Apagar as linhas com **Respawn** | Rápido | Testes em fila, e não em paralelo |
| Um banco novo por classe, copiado de um modelo | Bom | `CREATE DATABASE x TEMPLATE modelo` |
| Dados próprios em cada teste | O mais rápido | Nunca conferir "há exatamente 3" |

```csharp trecho
var limpador = await Respawner.CreateAsync(conexao, new() { DbAdapter = DbAdapter.Postgres, TablesToIgnore = ["__EFMigrationsHistory"] });
await limpador.ResetAsync(conexao);   // antes de cada teste
```

## Com a API inteira

Junte com o [WebApplicationFactory](/conceitos/testar-a-api-com-webapplicationfactory-no-dotnet): a fábrica também implementa `IAsyncLifetime`, sobe o contêiner e troca a string:

```csharp trecho
protected override void ConfigureWebHost(IWebHostBuilder b) =>
    b.UseSetting("ConnectionStrings:Lavanderia", caixa.GetConnectionString());
```

## No servidor de testes

O GitHub Actions, nas máquinas Linux, já tem Docker. Não é preciso configurar nada. Um segundo contêiner, chamado **Ryuk**, aparece junto: ele apaga os restos se a rodada morrer no meio.

Para gastar menos no seu computador, `WithReuse(true)` deixa o contêiner vivo entre rodadas. Só localmente.

## E outros serviços

Há módulos prontos para Redis, RabbitMQ, Kafka, MongoDB, SQL Server, Keycloak e muitos outros, todos com o mesmo jeito de usar. Para uma API de terceiros, o **WireMock.Net** finge as respostas HTTP.

> [!nao] A versão da imagem
>
> `postgres:latest` muda sem avisar, e um dia os testes quebram sozinhos. Escreva a mesma versão da **produção**.

> [!atencao] Semente pequena
>
> Cada teste cria o que precisa, e só. Um arquivo enorme de dados comuns vira um emaranhado: ninguém sabe qual teste depende da linha 300.
