> [!definicao]
>
> Um **filtro global** é uma condição que o EF põe em **toda** consulta de uma entidade, sem você escrever. Dois usos clássicos: a **exclusão lógica**, em que "apagar" só marca a linha, e o **multilocatário**, em que várias empresas dividem o mesmo banco e cada uma só pode ver o que é seu.

> [!analogia] Os óculos da atendente
>
> Cada atendente da rede põe uns **óculos** ao chegar. Com eles, só enxerga as fichas **da própria loja**, e as fichas canceladas ficam invisíveis. Ela não precisa lembrar de conferir: o que não pode ver, não aparece. A gerente, quando precisa, **tira** os óculos, de propósito.

```animacao
oculos-da-atendente-cs
```

## Dois filtros

```csharp filtros.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using (var b = new LavanderiaDb("centro"))
{
    b.Database.EnsureCreated();
    b.AddRange(
        new Pedido { Loja = "centro", Cliente = "Ana" },
        new Pedido { Loja = "centro", Cliente = "Davi", Apagado = true },
        new Pedido { Loja = "praia", Cliente = "Célia" });
    b.SaveChanges();
}

using var banco = new LavanderiaDb("centro");

await Mostrar("consulta comum", banco.Pedidos);
await Mostrar("com os apagados", banco.Pedidos.IgnoreQueryFilters(["apagados"]));
await Mostrar("sem filtro nenhum", banco.Pedidos.IgnoreQueryFilters());

Console.WriteLine();
Console.WriteLine(banco.Pedidos.ToQueryString());

static async Task Mostrar(string nome, IQueryable<Pedido> consulta) =>
    Console.WriteLine($"{nome}: {string.Join(", ", await consulta.OrderBy(p => p.Id).Select(p => p.Cliente).ToListAsync())}");

class Pedido
{
    public int Id { get; set; }
    public required string Loja { get; set; }
    public required string Cliente { get; set; }
    public bool Apagado { get; set; }
}

class LavanderiaDb(string loja) : DbContext
{
    string Loja { get; } = loja;   // em uma API, vem do usuário logado
    public DbSet<Pedido> Pedidos => Set<Pedido>();

    protected override void OnModelCreating(ModelBuilder modelo) => modelo.Entity<Pedido>()
        .HasQueryFilter("apagados", p => !p.Apagado)
        .HasQueryFilter("loja", p => p.Loja == Loja);

    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

O resultado:

```text saída
consulta comum: Ana
com os apagados: Ana, Davi
sem filtro nenhum: Ana, Davi, Célia

-- @ef_filter__Loja='centro'
SELECT p."Id", p."Apagado", p."Cliente", p."Loja"
FROM "Pedidos" AS p
WHERE NOT (p."Apagado") AND p."Loja" = @ef_filter__Loja
```

Nenhuma consulta escreveu `Where`. Com os filtros nomeados, a tela da lixeira pôde mostrar os apagados **sem** abrir os dados da outra loja. Antes do EF Core 10 havia um filtro só por entidade, e desligá-lo desligava tudo.

## Exclusão lógica: vale a pena?

| A favor | Contra |
| --- | --- |
| Dá para desfazer | A tabela só cresce |
| O histórico fica | Índice único precisa ignorar os apagados |
| Nada aponta para o vazio | Todo relatório fora do EF precisa lembrar do filtro |
| | Lei de proteção de dados: "apague os meus dados" é apagar **mesmo** |

Em vez de um `bool`, guarde `ApagadoEm` com a data. Responde à mesma pergunta e ainda diz quando.

Quem troca o `Remove` por uma marca é um [interceptador](/conceitos/interceptadores-e-auditoria-automatica-no-ef-core).

## Multilocatário: três separações

```ramos
Como separar as empresas?
Muitas empresas pequenas, custo baixo -> Mesma tabela, com filtro
Exigência de separação maior -> Mesmo servidor, um esquema ou banco por empresa
Contrato pede isolamento total -> Um servidor por empresa
```

No primeiro caso, o filtro é uma **conveniência**, e não uma parede. Um `IgnoreQueryFilters` esquecido mostra a empresa vizinha. Some a ele a segurança por linha do PostgreSQL (*row level security*), que vale até para quem entra por fora do EF, e escreva um teste que tenta ler os dados do outro.

> [!nao] Ligação obrigatória com filho filtrado
>
> Se `Pedido` exige `Cliente`, e o cliente foi apagado logicamente, o `JOIN` interno faz o **pedido sumir** da lista. O EF avisa na partida. Trate a ligação como opcional ou ponha o mesmo filtro nos dois lados.

> [!atencao] O filtro lê a propriedade na hora
>
> O valor de `Loja` é lido **a cada consulta**, daquele contexto. Por isso ele precisa ser uma propriedade do `DbContext`. Uma variável comum seria gravada uma vez no modelo e valeria para todos.
