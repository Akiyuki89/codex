> [!definicao]
>
> Para o EF Core falar com o **PostgreSQL**, são três peças: o **banco rodando**, o **pacote** que fala a língua dele (Npgsql) e a **string de conexão**, um texto com endereço, usuário e senha.

> [!analogia] O endereço no envelope
>
> Para uma carta chegar, o envelope precisa de rua, número e nome. Falta um, e ela volta com um carimbo dizendo o motivo: "endereço inexistente", "mudou-se", "recusado". A string de conexão é o **envelope**, e as mensagens de erro são os **carimbos**. Aprender a ler o carimbo economiza horas.

```animacao
endereco-no-envelope-cs
```

## 1. Subir um banco

Com Docker, um comando:

```bash terminal
docker run -d --name lavanderia-pg -p 127.0.0.1:5432:5432 \
  -e POSTGRES_USER=rute -e POSTGRES_PASSWORD=segredo -e POSTGRES_DB=lavanderia \
  -v lavanderia-dados:/var/lib/postgresql/data \
  postgres:17-alpine
```

O `-v` guarda os dados fora do contêiner. Sem ele, apagar o contêiner apaga tudo.

## 2. O pacote

```bash terminal
dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL
```

Ele já traz o EF Core junto. A versão principal acompanha a do EF: 10 com 10.

## 3. A string de conexão

```text a string
Host=localhost;Port=5432;Database=lavanderia;Username=rute;Password=segredo
```

| Pedaço | É |
| --- | --- |
| `Host` | Em qual máquina. Entre contêineres, o nome do serviço |
| `Port` | 5432 é a padrão |
| `Database` | Qual banco, dentro do servidor |
| `Username`, `Password` | Quem entra |
| `Maximum Pool Size` | Quantas conexões este programa pode abrir (100 por padrão) |
| `Timeout` | Segundos esperando conectar (15 por padrão) |

## 4. O teste

```csharp conectar.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Npgsql;

var certa = "Host=localhost;Database=lavanderia;Username=rute;Password=segredo";

await Testar("certa", certa);
await Testar("senha errada", certa.Replace("segredo", "sgredo"));
await Testar("porta errada", "Host=localhost;Port=5999;Database=lavanderia;Username=rute;Password=segredo");
await Testar("banco errado", "Host=localhost;Database=padaria;Username=rute;Password=segredo");

static async Task Testar(string nome, string conexao)
{
    await using var banco = new DbContext(new DbContextOptionsBuilder().UseNpgsql(conexao).Options);
    try
    {
        await banco.Database.OpenConnectionAsync();
        Console.WriteLine($"{nome}: conectou");
    }
    catch (PostgresException erro) { Console.WriteLine($"{nome}: {erro.SqlState} {erro.MessageText}"); }
    catch (Exception erro) when (erro.InnerException is NpgsqlException causa)
    {
        Console.WriteLine($"{nome}: {causa.Message}");
    }
}
```

O resultado:

```text saída
certa: conectou
senha errada: 28P01 password authentication failed for user "rute"
porta errada: Failed to connect to localhost:5999
banco errado: 3D000 database "padaria" does not exist
```

Dois carimbos diferentes. `PostgresException` quer dizer que **o banco respondeu** e recusou. `NpgsqlException`, que o EF Core embrulha em outra exceção, quer dizer que **ninguém atendeu**: banco desligado, porta errada ou rede fechada.

## Na API

```json appsettings.Development.json
{
  "ConnectionStrings": {
    "Lavanderia": "Host=localhost;Database=lavanderia;Username=rute;Password=segredo"
  }
}
```

```csharp trecho
var conexao = builder.Configuration.GetConnectionString("Lavanderia")
    ?? throw new InvalidOperationException("Faltou ConnectionStrings:Lavanderia");

builder.Services.AddDbContext<LavanderiaDb>(o => o.UseNpgsql(conexao));
```

Em produção, a senha vem de fora: a variável de ambiente `ConnectionStrings__Lavanderia`, com **dois** sublinhados, vale mais que o arquivo.

## Outros bancos

| Banco | Pacote | Método |
| --- | --- | --- |
| PostgreSQL | `Npgsql.EntityFrameworkCore.PostgreSQL` | `UseNpgsql` |
| SQL Server | `Microsoft.EntityFrameworkCore.SqlServer` | `UseSqlServer` |
| SQLite | `Microsoft.EntityFrameworkCore.Sqlite` | `UseSqlite` |
| Memória | `Microsoft.EntityFrameworkCore.InMemory` | Evite: não é um banco de verdade |

> [!nao] localhost dentro do contêiner
>
> Se a API roda em um contêiner, `localhost` é **ela mesma**, e não o banco. Use o nome do serviço no Compose, como `Host=banco`. É o erro mais comum de quem começa com Docker.

> [!atencao] Data com fuso
>
> O Npgsql só aceita gravar `DateTime` em UTC nas colunas com fuso. `DateTime.Now` estoura. Use `DateTime.UtcNow` ou `DateTimeOffset.UtcNow`, e converta para o horário local só na hora de mostrar.
