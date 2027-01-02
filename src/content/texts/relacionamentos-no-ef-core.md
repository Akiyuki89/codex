> [!definicao]
>
> Um cliente tem **vários** pedidos. Um pedido tem **várias** peças. Uma peça pode receber **vários** serviços, e cada serviço vale para várias peças. No C#, isso são referências e listas. No banco, são **chaves estrangeiras**: colunas que guardam o número do outro.

> [!analogia] O canhoto na gola
>
> Cada peça leva um **canhoto** com o número do pedido. Não se escreve no pedido a lista de todas as peças: basta olhar o canhoto de cada uma. Por isso a coluna fica sempre no lado **que são muitos**. Se o pedido for cancelado, sobra a pergunta: o que fazer com as peças que têm aquele número?

```animacao
canhoto-na-gola-cs
```

## Os três tipos

```csharp relacoes.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using var banco = new LavanderiaDb();
Console.WriteLine(banco.Database.GenerateCreateScript());

class Cliente
{
    public int Id { get; set; }
    public required string Nome { get; set; }
    public List<Pedido> Pedidos { get; } = [];      // um cliente, muitos pedidos
}

class Pedido
{
    public int Id { get; set; }
    public int ClienteId { get; set; }              // a chave estrangeira
    public Cliente Cliente { get; set; } = null!;   // o caminho de volta
    public List<Peca> Pecas { get; } = [];
    public Entrega? Entrega { get; set; }           // um pedido, no máximo uma entrega
}

class Peca
{
    public int Id { get; set; }
    public int PedidoId { get; set; }
    public required string Tipo { get; set; }
    public List<Servico> Servicos { get; } = [];    // muitas peças…
}

class Servico
{
    public int Id { get; set; }
    public required string Nome { get; set; }
    public List<Peca> Pecas { get; } = [];          // …muitos serviços
}

class Entrega
{
    public int Id { get; set; }
    public int PedidoId { get; set; }
    public required string Endereco { get; set; }
}

class LavanderiaDb : DbContext
{
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

```sql o que nasceu, resumido
CREATE TABLE "Clientes" (
    PRIMARY KEY ("Id")
CREATE TABLE "Servico" (
    PRIMARY KEY ("Id")
CREATE TABLE "Pedidos" (
    PRIMARY KEY ("Id")
    FOREIGN KEY ("ClienteId") REFERENCES "Clientes" ("Id") ON DELETE CASCADE
CREATE TABLE "Entrega" (
    PRIMARY KEY ("Id")
    FOREIGN KEY ("PedidoId") REFERENCES "Pedidos" ("Id") ON DELETE CASCADE
CREATE TABLE "Peca" (
    PRIMARY KEY ("Id")
    FOREIGN KEY ("PedidoId") REFERENCES "Pedidos" ("Id") ON DELETE CASCADE
CREATE TABLE "PecaServico" (
    PRIMARY KEY ("PecasId", "ServicosId")
    FOREIGN KEY ("PecasId") REFERENCES "Peca" ("Id") ON DELETE CASCADE
    FOREIGN KEY ("ServicosId") REFERENCES "Servico" ("Id") ON DELETE CASCADE
CREATE UNIQUE INDEX "IX_Entrega_PedidoId" ON "Entrega" ("PedidoId");
CREATE INDEX "IX_Peca_PedidoId" ON "Peca" ("PedidoId");
CREATE INDEX "IX_PecaServico_ServicosId" ON "PecaServico" ("ServicosId");
CREATE INDEX "IX_Pedidos_ClienteId" ON "Pedidos" ("ClienteId");
```

Nenhuma configuração foi escrita. O EF viu as listas e concluiu tudo, e criou sozinho a tabela do meio, `PecaServico`. O `UNIQUE` em `PedidoId` da entrega garante **uma só** por pedido.

## O desenho

```arvore
Cliente
├── Pedidos (muitos)
│   ├── Pecas (muitas)
│   │   └── Servicos (muitos para muitos)
│   └── Entrega (zero ou uma)
```

## Ligar objetos

```csharp trecho
var ana = new Cliente { Nome = "Ana" };
ana.Pedidos.Add(new Pedido { Pecas = { new Peca { Tipo = "camisa" } } });

banco.Add(ana);               // marca a família inteira
await banco.SaveChangesAsync(); // grava na ordem certa e preenche os números
```

Se você já tem o número do cliente, não precisa buscá-lo: `new Pedido { ClienteId = 7 }` resolve.

## Quando o pai some

| Comportamento | Ao apagar o pedido | Use para |
| --- | --- | --- |
| `Cascade` | Apaga as peças junto | Parte que não vive sem o todo |
| `Restrict` | Recusa, se houver peças | Dado que não pode sumir, como pagamento |
| `SetNull` | As peças ficam sem pedido | Ligação opcional |

Ligação obrigatória vira `Cascade` por padrão. Apagar um cliente levaria embora **todos** os pedidos dele. Para trocar:

```csharp trecho
b.HasOne(p => p.Cliente)
 .WithMany(c => c.Pedidos)
 .HasForeignKey(p => p.ClienteId)
 .OnDelete(DeleteBehavior.Restrict);
```

## Quando a ligação tem dados próprios

Se entre a peça e o serviço é preciso guardar **quanto custou** e **quem fez**, a tabela do meio deixa de ser invisível. Crie a classe `ServicoFeito`, com `PecaId`, `ServicoId`, `Preco` e `Responsavel`, e use dois "um para muitos".

> [!nao] Precisa dos dois lados?
>
> Não. Ponha a lista ou a referência só onde o código **usa**. Ligações para todo lado criam ciclos, e o [JSON](/conceitos/json-com-system-text-json-em-csharp) estoura tentando dar a volta: pedido, cliente, pedidos, cliente…

> [!atencao] Coleção sem set
>
> `List<Pedido> Pedidos { get; } = [];` evita que alguém troque a lista inteira por engano, o que faria o EF concluir que todos os pedidos antigos foram removidos.
