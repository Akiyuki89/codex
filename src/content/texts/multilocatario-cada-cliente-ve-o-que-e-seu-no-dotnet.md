> [!definicao]
>
> Um sistema **multilocatário** (*multi-tenant*) atende várias empresas com **uma** aplicação. Cada empresa é um **locatário**, e para ela o sistema parece exclusivo. O maior risco desse desenho é um só: **uma ver os dados da outra**.

> [!analogia] O prédio de apartamentos
>
> Cinquenta famílias dividem o prédio, o elevador e a caixa d'água. Cada uma abre **só a sua porta**. A economia é enorme, comparada a cinquenta casas. Mas, se a mesma chave abrisse dois apartamentos, ninguém mais moraria ali. A confiança do prédio está **nas fechaduras**.

```animacao
predio-de-apartamentos-cs
```

## As duas pontas: ler e gravar

O [filtro global](/conceitos/filtros-globais-exclusao-logica-e-multilocatario-no-ef-core) cuida da leitura. Falta a gravação: preencher o dono e impedir que alguém troque. Aqui estão as duas juntas:

```csharp Program.cs
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddAuthentication("Teste").AddScheme<Microsoft.AspNetCore.Authentication.AuthenticationSchemeOptions, Crachas>("Teste", null);
builder.Services.AddAuthorization();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<Locatario>();
builder.Services.AddDbContext<LavanderiaDb>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Lavanderia")));
var app = builder.Build();

using (var escopo = app.Services.CreateScope())
    escopo.ServiceProvider.GetRequiredService<LavanderiaDb>().Database.EnsureCreated();

var pedidos = app.MapGroup("/pedidos").RequireAuthorization();
pedidos.MapGet("/", (LavanderiaDb b) => b.Pedidos.OrderBy(p => p.Id).Select(p => p.Cliente).ToListAsync());
pedidos.MapGet("/{id:int}", async (int id, LavanderiaDb b) => await b.Pedidos.FindAsync(id) is { } p ? Results.Ok(p.Cliente) : Results.NotFound());
pedidos.MapPost("/", async (Novo n, LavanderiaDb b) =>
{
    var p = new Pedido { Cliente = n.Cliente };   // ninguém preenche a empresa aqui
    b.Add(p);
    await b.SaveChangesAsync();
    return p.Id;
});
app.Run();

record Novo(string Cliente);

/// <summary>De quem é este pedido HTTP. Vem do login, e nunca do corpo ou da consulta.</summary>
class Locatario(IHttpContextAccessor http)
{
    public string Id => http.HttpContext?.User.FindFirstValue("empresa")
        ?? throw new InvalidOperationException("Sem empresa definida.");
}

interface IDaEmpresa { string Empresa { get; set; } }
class Pedido : IDaEmpresa { public int Id { get; set; } public string Empresa { get; set; } = ""; public required string Cliente { get; set; } }

class LavanderiaDb(DbContextOptions<LavanderiaDb> o, Locatario locatario) : DbContext(o)
{
    string Empresa => locatario.Id;
    public DbSet<Pedido> Pedidos => Set<Pedido>();

    protected override void OnModelCreating(ModelBuilder m)
    {
        m.Entity<Pedido>().HasQueryFilter("empresa", p => p.Empresa == Empresa);
        m.Entity<Pedido>().HasIndex(p => new { p.Empresa, p.Id });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancelar = default)
    {
        foreach (var e in ChangeTracker.Entries<IDaEmpresa>())
        {
            if (e.State == EntityState.Added) e.Entity.Empresa = Empresa;
            else if (e.State != EntityState.Unchanged && e.Property(x => x.Empresa).OriginalValue != Empresa)
                throw new InvalidOperationException("Registro de outra empresa.");
        }
        return base.SaveChangesAsync(cancelar);
    }
}
```

```bash
como() { curl -s "localhost:5000/pedidos/$3" -X "$2" -H "Cracha: $1" -H "Content-Type: application/json" ${4:+-d "$4"}; }

como espuma POST "" '{"cliente":"Ana"}'  >/dev/null
como espuma POST "" '{"cliente":"Davi"}' >/dev/null
outro=$(como bolha POST "" '{"cliente":"Hotel Sol","empresa":"espuma"}')

echo "espuma vê: $(como espuma GET)"
echo "bolha vê:  $(como bolha GET)"
echo "espuma pede o pedido $outro, da bolha: $(curl -s -o /dev/null -w '%{http_code}' localhost:5000/pedidos/$outro -H 'Cracha: espuma')"
```

```text saída
espuma vê: ["Ana","Davi"]
bolha vê:  ["Hotel Sol"]
espuma pede o pedido 3, da bolha: 404
```

A Bolha tentou gravar um pedido **em nome da Espuma**, pondo `"empresa"` no corpo. Foi ignorado: a empresa sai do login.

## De onde sai o locatário

| Fonte | Confiável? |
| --- | --- |
| Claim no token ou no cookie | Sim. É o seu sistema que escreveu |
| Subdomínio, como `espuma.sistema.exemplo` | Só se conferir que a pessoa **pertence** a ele |
| Cabeçalho `X-Tenant-Id` ou consulta | Não. Qualquer um escreve |

## Os vazamentos fora do banco

- **Cache**: a chave `precos` é de todos. Use `{empresa}:precos`.
- **Arquivos**: a pasta começa com a empresa, e o endereço assinado também.
- **Filas e tarefas de fundo**: não há usuário logado. A mensagem precisa **carregar** a empresa.
- **Logs e métricas**: a empresa em cada linha ajuda o suporte. Os dados dela, não.
- **Limite de uso**: por empresa, para uma não deixar as outras lentas.

## Uma segunda fechadura

O filtro do EF protege contra esquecimento. O PostgreSQL pode proteger contra o resto, com segurança por linha:

```sql trecho
ALTER TABLE "Pedidos" ENABLE ROW LEVEL SECURITY;
CREATE POLICY da_empresa ON "Pedidos"
  USING ("Empresa" = current_setting('app.empresa'));
```

A aplicação define `app.empresa` ao começar cada transação, e deve entrar com um usuário que **não** seja o dono das tabelas, porque o dono passa por cima da regra. Assim, até um SQL à mão sem `WHERE` devolve só o que é da empresa.

> [!nao] A empresa na unicidade
>
> O número 1 existe na Espuma e na Bolha. Índices únicos precisam incluir a empresa: `(Empresa, Numero)`. Sem isso, a segunda cliente do sistema não consegue cadastrar o primeiro pedido.

> [!atencao] Um teste que não pode faltar
>
> Crie dados em duas empresas e percorra **todos** os endereços com a conta de uma, procurando qualquer coisa da outra. Rode a cada mudança. Em um sistema desses, esse é o teste mais valioso de todos.
