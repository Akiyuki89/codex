> [!definicao]
>
> O PostgreSQL não é o único. Nas empresas que usam .NET, o **SQL Server** está em toda parte. E, quando um servidor é demais, o **SQLite** guarda um banco inteiro em **um arquivo**.

> [!analogia] O caderninho, a agência e o cofre
>
> O **SQLite** é o caderninho no bolso: abre na hora, e só uma pessoa escreve por vez. O **PostgreSQL** e o **SQL Server** são agências: têm endereço, segurança na porta e atendem muita gente junta. O caderninho é ótimo para o que é. Ninguém abre uma agência para anotar a feira.

```animacao
caderninho-e-agencia-cs
```

## SQLite, sem instalar nada

```csharp caderninho.cs
#:package Microsoft.EntityFrameworkCore.Sqlite@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using var banco = new LavanderiaDb();
await banco.Database.EnsureDeletedAsync();
await banco.Database.EnsureCreatedAsync();

banco.Pedidos.AddRange(new() { Cliente = "Ana", Total = 38.5m }, new() { Cliente = "Davi", Total = 12m });
await banco.SaveChangesAsync();

Console.WriteLine($"pedidos: {await banco.Pedidos.CountAsync()}");
Console.WriteLine($"arquivo: {new FileInfo("lavanderia.db").Length / 1024} KB");

try
{
    await banco.Pedidos.OrderBy(p => p.Entrada).ToListAsync();
}
catch (NotSupportedException erro)
{
    Console.WriteLine(erro.Message.Split(". ")[0]);
}

class Pedido { public int Id { get; set; } public required string Cliente { get; set; } public decimal Total { get; set; } public DateTimeOffset Entrada { get; set; } }

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) => o.UseSqlite("Data Source=lavanderia.db");
}
```

O resultado:

```text saída
pedidos: 2
arquivo: 4 KB
SQLite does not support expressions of type 'DateTimeOffset' in ORDER BY clauses
```

O banco inteiro é aquele arquivo. E o erro do fim mostra um limite: o SQLite só conhece número, texto e bytes. Data com fuso e `decimal` são guardados como **texto**. O EF Core contorna o caso do `decimal`, e recusa ordenar por `DateTimeOffset`. Guarde a data em UTC, como `DateTime`, ou use um [conversor](/conceitos/conversores-de-valor-e-enums-no-banco-no-ef-core).

## SQL Server

Daqui para baixo, os trechos seguem a documentação oficial: não temos um SQL Server no nosso laboratório.

```bash terminal
docker run -d --name lavanderia-sql -p 127.0.0.1:1433:1433 \
  -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD='Troque-esta-senha-1' \
  mcr.microsoft.com/mssql/server:2025-latest

dotnet add package Microsoft.EntityFrameworkCore.SqlServer
```

```csharp trecho
builder.Services.AddDbContext<LavanderiaDb>(o => o.UseSqlServer(
    "Server=localhost,1433;Database=Lavanderia;User Id=sa;Password=Troque-esta-senha-1;TrustServerCertificate=True"));
```

Três detalhes que confundem:

- A porta vem depois de **vírgula**, e não de dois-pontos.
- `TrustServerCertificate=True` aceita o certificado de teste do contêiner. **Só no desenvolvimento**.
- Em uma empresa com Windows, `Integrated Security=True` entra com o usuário da rede, sem senha na string.

No Windows, a edição **LocalDB**, que vem com o Visual Studio, serve para desenvolver sem contêiner. Em produção, as edições **Standard** e **Enterprise** são pagas. A **Express** é gratuita, com limite de tamanho.

## Diferenças que aparecem

| | PostgreSQL | SQL Server | SQLite |
| --- | --- | --- | --- |
| Texto | `text` | `nvarchar(max)` | `TEXT` |
| "Ana" é igual a "ana"? | Não | Costuma ser **sim** | Não |
| Listas e JSON | Listas e `jsonb` | `json`, nas versões novas | Texto com funções |
| Duas gravações juntas | Muitas | Muitas | Uma por vez |
| Versão da linha | `xmin` | `rowversion` | Você cria |
| Custo | Gratuito | Pago, com edições gratuitas | Gratuito |

A segunda linha é traiçoeira. Uma busca que "funcionava" no SQL Server deixa de achar o cliente ao mudar para o PostgreSQL.

## Trocar de banco

**Trocar o provedor**

```fluxo
Pacote | Npgsql sai, SqlServer entra
UseNpgsql vira UseSqlServer | Uma linha
Migrations | Apague e gere de novo: o SQL delas é do banco antigo
SQL escrito à mão | Revise um por um
Testes | Rode todos no banco novo
```

> [!nao] SQLite nos testes de quem usa PostgreSQL
>
> É tentador, porque é rápido. Mas ele aceita coisas que o outro recusa, e recusa coisas que o outro aceita, como viu na data. Teste passando no banco errado é falsa segurança.

> [!atencao] SQLite em produção
>
> Um site pequeno, com um servidor só e poucas gravações, vive muito bem com ele. Ligue o modo WAL (`PRAGMA journal_mode=WAL`), que deixa ler enquanto alguém grava, e copie o arquivo com o comando de backup, e não com um `cp` no meio de uma gravação.
