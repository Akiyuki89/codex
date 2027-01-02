> [!definicao]
>
> **CQRS** é separar quem **muda** de quem **olha**. O **comando** passa pelas regras, com o objeto inteiro. A **consulta** vai direto ao banco e traz só o que a tela mostra. São dois caminhos, porque são dois trabalhos diferentes.

> [!analogia] O cozinheiro e o cardápio
>
> Para **fazer** um prato, entra-se na cozinha, com receita, fogo e cuidado. Para **saber** o que há hoje, olha-se o quadro na parede. Ninguém pede ao cozinheiro que cozinhe tudo para você ver a lista. O quadro é rápido, resumido, feito para ser lido. E ninguém muda um prato riscando o quadro.

```animacao
cozinha-e-quadro-cs
```

## Um modelo para tudo dói

A tela inicial mostra número, cliente, quantas peças e total. Com o agregado completo, seriam cem pedidos, mil peças e dados de sobra, para exibir **quatro colunas**. E o agregado, para agradar a tela, começa a ganhar campos que não são regra.

## Os dois caminhos

```csharp cqrs.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

await using var banco = new LavanderiaDb();
await banco.Database.EnsureCreatedAsync();

var abrir = new AbrirPedidoHandler(banco);
await abrir.ExecutarAsync(new("Ana", ["camisa", "camisa", "vestido"]));
await abrir.ExecutarAsync(new("Davi", ["tapete"]));

foreach (var linha in await new PainelQuery(banco).ExecutarAsync())
    Console.WriteLine(linha);

// ===== escrita: passa pelas regras
record AbrirPedido(string Cliente, string[] Pecas);

class AbrirPedidoHandler(LavanderiaDb banco)
{
    public async Task<int> ExecutarAsync(AbrirPedido c)
    {
        var pedido = new Pedido(c.Cliente);
        foreach (var nome in c.Pecas) pedido.Por(nome);
        banco.Add(pedido);
        await banco.SaveChangesAsync();
        return pedido.Id;   // só o necessário para quem chamou seguir em frente
    }
}

// ===== leitura: direto ao ponto, no formato da tela
record LinhaDoPainel(int Id, string Cliente, int Pecas, decimal Total);

class PainelQuery(LavanderiaDb banco)
{
    public Task<List<LinhaDoPainel>> ExecutarAsync() => banco.Database.SqlQuery<LinhaDoPainel>($"""
        SELECT p."Id", p."Cliente", count(*)::int AS "Pecas", sum(x."Preco") AS "Total"
        FROM "Pedidos" p JOIN "Peca" x ON x."PedidoId" = p."Id"
        GROUP BY p."Id", p."Cliente" ORDER BY sum(x."Preco") DESC
        """).ToListAsync();
}

// ===== domínio e banco
class Peca { public int Id { get; set; } public int PedidoId { get; set; } public required string Nome { get; set; } public decimal Preco { get; set; } }

class Pedido(string cliente)
{
    static readonly Dictionary<string, decimal> Tabela = new() { ["camisa"] = 9m, ["vestido"] = 38m, ["tapete"] = 60m };
    public int Id { get; private set; }
    public string Cliente { get; private set; } = cliente;
    public List<Peca> Pecas { get; } = [];
    public void Por(string nome) => Pecas.Add(new() { Nome = nome, Preco = Tabela[nome] });
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

```bash
dotnet run cqrs.cs
```

```text saída
LinhaDoPainel { Id = 2, Cliente = Davi, Pecas = 1, Total = 60 }
LinhaDoPainel { Id = 1, Cliente = Ana, Pecas = 3, Total = 56 }
```

Um banco só. Duas classes. Isso **já é** CQRS, e cobre a maioria dos casos. A consulta poderia usar LINQ com `Select`, ou Dapper: cada uma escolhe.

## Os degraus

| Degrau | O que há | Custo |
| --- | --- | --- |
| 1 | Classes separadas, mesmo banco | Quase nenhum |
| 2 | Leitura por uma **view** ou tabela pronta no mesmo banco | Mantê-la em dia |
| 3 | Leitura em outro lugar: Redis, Elasticsearch, réplica | Atraso entre gravar e ver |

Suba um degrau quando o de baixo **não der conta**, com medida na mão.

## O atraso

No degrau 3, a pessoa salva, a tela recarrega, e o pedido **não está lá** por meio segundo. Três saídas: a tela mostra o que ela acabou de enviar; a resposta do comando já traz o dado; ou aquela tela específica lê do banco principal.

## Comando devolve algo?

A versão rígida diz que não. Na vida real, devolver o `Id` criado e os erros é necessário. O que ele não deve fazer é virar também a **consulta** da tela seguinte.

> [!nao] Não é preciso mediador
>
> CQRS e MediatR aparecem juntos em tantos tutoriais que parecem a mesma coisa. São independentes: o exemplo acima não usa nenhuma biblioteca.

> [!atencao] Nem todo lugar
>
> Em um cadastro de bairros, o objeto gravado e o mostrado são iguais. Separar ali dá dois arquivos onde um servia.
