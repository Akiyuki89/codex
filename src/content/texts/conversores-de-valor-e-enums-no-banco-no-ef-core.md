> [!definicao]
>
> Um **conversor de valor** ensina ao EF duas traduções: como **guardar** e como **ler de volta**. Serve para `enum`, para tipos seus, como `Cpf`, e para qualquer formato que o banco não conheça.

> [!analogia] O adaptador de tomada
>
> O aparelho tem três pinos, e a parede tem dois furos. Ninguém troca a parede nem corta o pino: usa-se um **adaptador**, que encaixa dos dois lados. E a energia passa **nos dois sentidos**: o adaptador que só liga e não desliga não serve.

```animacao
adaptador-de-tomada-cs
```

## O perigo do enum com número

```csharp trecho
enum Situacao { Recebido, Lavando, Pronto }        // 0, 1, 2
enum Situacao { Recebido, Triagem, Lavando, Pronto } // e agora: 0, 1, 2, 3
```

Alguém acrescentou `Triagem` no meio. Todos os pedidos que estavam **lavando**, gravados como 1, passaram a estar em **triagem**. Nenhum erro apareceu.

## Guardar como texto

```csharp conversores.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();

banco.Add(new Pedido { Situacao = Situacao.Pronto, Cpf = Cpf.De("111.444.777-35") });
await banco.SaveChangesAsync();

var busca = Cpf.De("11144477735");
var achado = await banco.Pedidos.Where(p => p.Cpf == busca && p.Situacao == Situacao.Pronto).ToListAsync();
Console.WriteLine($">>> {achado[0].Cpf} está {achado[0].Situacao}");

enum Situacao { Recebido, Lavando, Pronto }

readonly record struct Cpf(string Digitos)
{
    public static Cpf De(string texto) => new(string.Concat(texto.Where(char.IsDigit)));
    public override string ToString() => $"{Digitos[..3]}.{Digitos[3..6]}.{Digitos[6..9]}-{Digitos[9..]}";
}

class Pedido
{
    public int Id { get; set; }
    public Situacao Situacao { get; set; }
    public Cpf Cpf { get; set; }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();

    protected override void ConfigureConventions(ModelConfigurationBuilder config) =>
        config.Properties<Situacao>().HaveConversion<string>().HaveMaxLength(20);

    protected override void OnModelCreating(ModelBuilder modelo) =>
        modelo.Entity<Pedido>().Property(p => p.Cpf)
            .HasConversion(c => c.Digitos, texto => new Cpf(texto))   // ida, volta
            .HasMaxLength(11);

    protected override void OnConfiguring(DbContextOptionsBuilder o) => o
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo")
        .EnableSensitiveDataLogging()
        .LogTo(Console.WriteLine, [RelationalEventId.CommandExecuted]);
}
```

O resultado:

```text saída
-- @p0='11144477735', @p1='Pronto'
INSERT INTO "Pedidos" ("Cpf", "Situacao")
VALUES (@p0, @p1)
RETURNING "Id";
-- @busca='11144477735'
SELECT p."Id", p."Cpf", p."Situacao"
FROM "Pedidos" AS p
WHERE p."Cpf" = @busca AND p."Situacao" = 'Pronto'
>>> 111.444.777-35 está Pronto
```

No banco, a situação é a palavra `Pronto`, que qualquer pessoa entende. O CPF foi digitado de dois jeitos e encontrado, porque o tipo `Cpf` tira os pontos **antes** de gravar e de comparar.

## Três formas de guardar um enum

| Forma | Vantagem | Desvantagem |
| --- | --- | --- |
| Número (padrão) | Pequeno | Ilegível. Exija valores escritos: `Lavando = 1` |
| Texto | Legível, e a ordem não importa | Renomear no C# exige atualizar o banco |
| Enum do PostgreSQL | Legível, e o banco recusa valor inventado | Mudar os valores pede migration |

O terceiro se liga no Npgsql com `UseNpgsql(conexao, o => o.MapEnum<Situacao>("situacao"))`.

## Números de pedido que não se confundem

Com `int` em toda parte, nada impede de passar o número do cliente onde se esperava o do pedido. Um tipo para cada um, com conversor, faz o compilador reclamar:

```csharp trecho
readonly record struct PedidoId(int Valor);
readonly record struct ClienteId(int Valor);

// em ConfigureConventions:
config.Properties<PedidoId>().HaveConversion<PedidoIdConversor>();
```

Dá mais trabalho. Costuma valer em sistemas grandes, com muitas entidades.

## Limites

- O filtro compara **o valor inteiro**. `p.Cpf.Digitos.StartsWith("111")` não tem tradução.
- Um conversor trata **uma** coluna. Para valor com vários campos, use [tipo complexo](/conceitos/value-objects-e-tipos-complexos-no-ef-core).
- `null` não passa pelo conversor: nulo continua nulo.

> [!nao] Datas com fuso
>
> Um uso comum é garantir que toda data volte marcada como UTC. Com Npgsql e `DateTimeOffset` isso já acontece. Em bancos que guardam data sem fuso, o conversor é `d => d.ToUniversalTime()` na ida e `DateTime.SpecifyKind(d, DateTimeKind.Utc)` na volta.

> [!atencao] Lista dentro de um conversor
>
> Se você converte uma **lista** para texto, o EF não percebe quando um item muda, porque o objeto é o mesmo. É preciso um `ValueComparer`. Antes disso, veja se uma [coluna JSON](/conceitos/colunas-json-no-ef-core) ou a lista nativa do PostgreSQL não resolvem.
