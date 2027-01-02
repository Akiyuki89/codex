> [!definicao]
>
> O seu modelo muda: nasce uma coluna, some outra. Uma **migration** (migração) é um arquivo C# que leva o banco **da forma antiga para a nova**, e sabe voltar. Elas ficam no Git, em ordem, como um diário de obras.

> [!analogia] O diário da reforma
>
> A lavanderia foi reformada aos poucos. No **diário** está: dia 1, levantar a parede; dia 9, abrir uma porta; dia 20, trocar o piso. Quem abre uma filial igual lê o diário do começo e faz **os mesmos passos**. Quem já está no dia 9 faz só o dia 20. Ninguém derruba a loja para construir de novo.

```animacao
diario-da-reforma-cs
```

## Preparar

```bash terminal
dotnet tool install --global dotnet-ef
dotnet add package Microsoft.EntityFrameworkCore.Design
```

O primeiro comando instala a ferramenta, uma vez por computador. O segundo vai no projeto.

## O projeto

```xml Lavanderia.csproj
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Npgsql.EntityFrameworkCore.PostgreSQL" Version="10.*" />
    <PackageReference Include="Microsoft.EntityFrameworkCore.Design" Version="10.*" PrivateAssets="all" />
  </ItemGroup>
</Project>
```

```csharp Program.cs
using Microsoft.EntityFrameworkCore;

using var banco = new LavanderiaDb();
Console.WriteLine($"{banco.Pedidos.Count()} pedidos");

class Pedido
{
    public int Id { get; set; }
    public required string Cliente { get; set; }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

## Criar, mudar, aplicar

```bash terminal
dotnet ef migrations add Inicial
dotnet ef database update

# a classe ganhou uma propriedade
sed -i 's/public required string Cliente.*/&\n    public string? Telefone { get; set; }/' Program.cs

dotnet ef migrations add TelefoneNoPedido
dotnet ef database update
```

O segundo `add` gerou isto:

```csharp a migration TelefoneNoPedido
protected override void Up(MigrationBuilder migrationBuilder)
{
    migrationBuilder.AddColumn<string>(
        name: "Telefone",
        table: "Pedidos",
        type: "text",
        nullable: true);
}

/// <inheritdoc />
protected override void Down(MigrationBuilder migrationBuilder)
{
    migrationBuilder.DropColumn(
        name: "Telefone",
        table: "Pedidos");
}
    }
}
```

**`Up`** vai para a frente, **`Down`** volta. Leia sempre, antes de aplicar.

## O que o banco anotou

```text a tabela __EFMigrationsHistory
           MigrationId           | ProductVersion 
---------------------------------+----------------
 20270110093000_Inicial          | 10.0.16
 20270114161500_TelefoneNoPedido | 10.0.16
(2 rows)
```

É por essa tabela que `database update` sabe o que falta. Aplicar duas vezes não repete nada.

## Os comandos

| Comando | Faz |
| --- | --- |
| `dotnet ef migrations add Nome` | Cria a migração com a diferença |
| `dotnet ef database update` | Aplica as que faltam |
| `dotnet ef database update Inicial` | Vai (ou **volta**) até aquela |
| `dotnet ef migrations remove` | Apaga a última, se ainda não foi aplicada |
| `dotnet ef migrations list` | Mostra todas e quais estão pendentes |
| `dotnet ef migrations script` | Escreve o SQL, para revisar |
| `dotnet ef migrations has-pending-model-changes` | Falha se alguém esqueceu de criar uma |

No Visual Studio, as mesmas ações são `Add-Migration` e `Update-Database`.

## Renomear sem perder os dados

Ao trocar `Cliente` por `NomeDoCliente`, o EF pode entender "apaga uma coluna e cria outra", e os dados iriam embora. Ele avisa: *An operation was scaffolded that may result in the loss of data*. Nesse caso, abra o arquivo e confira se está `RenameColumn`. Se não estiver, corrija à mão:

```csharp trecho
migrationBuilder.RenameColumn(name: "Cliente", table: "Pedidos", newName: "NomeDoCliente");
```

> [!nao] EnsureCreated e migrations não se misturam
>
> `EnsureCreated()` cria as tabelas de uma vez, sem anotar nada. Serve para estudo e testes. Um banco criado assim não aceita migrations depois, porque a primeira tenta criar tabelas que já existem.

> [!atencao] Não edite o que já foi aplicado
>
> Se a migração já rodou no banco de outra pessoa, mudar o arquivo não muda nada lá. Crie **outra** por cima. E, quando duas pessoas criam migrações ao mesmo tempo, apague a sua, traga a do colega e gere de novo.
