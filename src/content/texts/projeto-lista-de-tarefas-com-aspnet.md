> [!definicao]
>
> Este é o **primeiro projeto inteiro** da trilha: uma API que guarda tarefas em um banco. É pequeno de propósito. Nele aparecem rotas, validação, banco, erros e testes, as cinco partes de qualquer API que você vai ver em um trabalho.

> [!analogia] O primeiro bolo
>
> Ninguém começa pelo bolo de casamento. Faz um **bolo simples**, inteiro: mede, mistura, assa, desenforma, serve. Fica torto, e ensina mais do que assistir a dez vídeos de bolo de três andares.

```animacao
primeiro-bolo-cs
```

## As regras, antes do código

- Uma tarefa tem um texto de 1 a 100 letras.
- Concluir duas vezes dá o mesmo resultado de concluir uma.
- Dá para ver só as que faltam.
- Apagar uma que não existe responde 404.

| Rota | Faz | Responde |
| --- | --- | --- |
| `GET /tarefas?faltam=true` | Lista | 200 |
| `POST /tarefas` | Cria | 201, ou 400 |
| `PUT /tarefas/{id}/concluida` | Conclui | 204, ou 404 |
| `DELETE /tarefas/{id}` | Apaga | 204, ou 404 |

## O código

```csharp Program.cs
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.SetMinimumLevel(LogLevel.Warning);
builder.Services.AddDbContext<Banco>(o => o.UseSqlite(builder.Configuration.GetConnectionString("Tarefas") ?? "Data Source=tarefas.db"));
builder.Services.AddValidation();
builder.Services.AddProblemDetails();

var app = builder.Build();
app.UseExceptionHandler();
app.UseStatusCodePages();
using (var escopo = app.Services.CreateScope())
    escopo.ServiceProvider.GetRequiredService<Banco>().Database.EnsureCreated();     // em projeto sério: migrações

var tarefas = app.MapGroup("/tarefas");

tarefas.MapGet("/", async (bool? faltam, Banco db) => await db.Tarefas
    .Where(t => faltam != true || !t.Concluida).OrderBy(t => t.Id).ToListAsync());

tarefas.MapPost("/", async (NovaTarefa nova, Banco db) =>
{
    var tarefa = new Tarefa { Texto = nova.Texto.Trim() };
    db.Tarefas.Add(tarefa);
    await db.SaveChangesAsync();
    return Results.Created($"/tarefas/{tarefa.Id}", tarefa);
});

tarefas.MapPut("/{id:int}/concluida", async (int id, Banco db) =>
    await db.Tarefas.Where(t => t.Id == id).ExecuteUpdateAsync(s => s.SetProperty(t => t.Concluida, true)) == 1
        ? Results.NoContent() : Results.NotFound());

tarefas.MapDelete("/{id:int}", async (int id, Banco db) =>
    await db.Tarefas.Where(t => t.Id == id).ExecuteDeleteAsync() == 1
        ? Results.NoContent() : Results.NotFound());

app.Run();

public record NovaTarefa([Required, StringLength(100, MinimumLength = 1)] string Texto);

public class Tarefa { public int Id { get; set; } public required string Texto { get; set; } public bool Concluida { get; set; } }

public class Banco(DbContextOptions<Banco> o) : DbContext(o) { public DbSet<Tarefa> Tarefas => Set<Tarefa>(); }

public partial class Program;
```

O SQLite é um banco em **um arquivo**. Não precisa instalar nada, e é perfeito para um primeiro projeto.

## Usar

```bash
novo() { curl -s -X POST localhost:5000/tarefas -H 'Content-Type: application/json' -d "{\"texto\":\"$1\"}"; echo; }
novo "passar as camisas"; novo "comprar sabão"
curl -s -o /dev/null -w "concluir a 1:  %{http_code}\n" -X PUT localhost:5000/tarefas/1/concluida
curl -s -o /dev/null -w "concluir a 99: %{http_code}\n" -X PUT localhost:5000/tarefas/99/concluida
echo "faltam: $(curl -s 'localhost:5000/tarefas?faltam=true')"
novo ""
```

```text saída
{"id":1,"texto":"passar as camisas","concluida":false}
{"id":2,"texto":"comprar sabão","concluida":false}
concluir a 1:  204
concluir a 99: 404
faltam: [{"id":2,"texto":"comprar sabão","concluida":false}]
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"One or more validation errors occurred.","status":400,"errors":{"Texto":["The Texto field is required."]},"traceId":"00-157f87e4c55c4cafec96d7dad19e01ae-1b9f43d69c13f574-00"}
```

## O teste

Um teste que faz o que uma pessoa faria:

```csharp trecho de TarefasTestes.cs
public class TarefasTestes(WebApplicationFactory<Program> fabrica) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Concluida_sai_da_lista_das_que_faltam()
    {
        var api = fabrica.CreateClient();
        var criada = await (await api.PostAsJsonAsync("/tarefas", new { texto = "varrer" })).Content.ReadFromJsonAsync<Tarefa>();

        await api.PutAsync($"/tarefas/{criada!.Id}/concluida", null);

        var faltam = await api.GetFromJsonAsync<Tarefa[]>("/tarefas?faltam=true");
        Assert.DoesNotContain(faltam!, t => t.Id == criada.Id);
    }
}
```

O passo a passo está em [Testar a API](/conceitos/testar-a-api-com-webapplicationfactory-no-dotnet).

## Por que PUT, e não POST, para concluir

"Concluída" é um **estado**. Mandar duas vezes não muda nada, e é isso que o `PUT` promete. Se a rede falhar, o celular pode repetir sem medo.

## Agora é com você

Em ordem de dificuldade:

- Uma **data limite**, e `GET /tarefas?atrasadas=true`.
- **Páginas** de vinte.
- Um **dono**: cada pessoa vê só as suas, com login.
- Trocar o SQLite pelo **PostgreSQL**, com migrações.
- Um **Dockerfile** e um endereço na internet.

> [!nao] O que mostrar no GitHub
>
> Um `README` com três coisas: o que é, como rodar **com um comando**, e uma decisão que você tomou e por quê. Quem avalia olha isso antes do código.

> [!atencao] Não copie e cole
>
> Leia, feche a página, e escreva de novo, do seu jeito. Travou? Espie, e volte. É mais lento, e é a parte que fica na cabeça.
