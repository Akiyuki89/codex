> [!definicao]
>
> Um **índice** é uma lista em ordem que o banco mantém para **achar sem ler tudo**. O **plano de consulta** é a resposta do banco à pergunta "como você vai buscar isso?". Juntos, eles explicam quase toda consulta lenta.

> [!analogia] O índice no fim do livro
>
> Procurar "amido" em um livro de mil páginas, folheando, leva a tarde. No **índice remissivo** do fim, você acha a letra A, lê "amido, 412" e abre na página. Alguém teve o trabalho de montá-lo. E se o livro ganha páginas todo dia, o índice precisa ser **refeito** todo dia: por isso não se indexa cada palavra.

```animacao
indice-do-livro-cs
```

## Antes e depois

Duzentos mil pedidos, e a tela que lista os prontos de um cliente:

```csharp indices.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using Microsoft.EntityFrameworkCore;

using var banco = new LavanderiaDb();
banco.Database.EnsureCreated();
banco.Database.ExecuteSqlRaw("""
    INSERT INTO "Pedidos" ("ClienteId", "Situacao", "Entrada")
    SELECT g % 5000, CASE WHEN g % 20 = 0 THEN 'pronto' ELSE 'entregue' END, DATE '2026-01-01' + g % 365
    FROM generate_series(1, 200000) g
    """);
banco.Database.ExecuteSqlRaw("ANALYZE");

var consulta = banco.Pedidos.Where(p => p.ClienteId == 40).OrderByDescending(p => p.Entrada).Take(20);

Console.WriteLine("--- sem índice");
Explicar();

banco.Database.ExecuteSqlRaw("""CREATE INDEX ix_cliente_entrada ON "Pedidos" ("ClienteId", "Entrada" DESC)""");
Console.WriteLine("--- com índice");
Explicar();

void Explicar()
{
    var sql = consulta.ToQueryString();
    sql = sql[sql.IndexOf("SELECT")..].Replace("@p", "20");
    for (var i = 0; i < 2; i++) banco.Database.SqlQueryRaw<string>("EXPLAIN ANALYZE " + sql).ToList();
    foreach (var linha in banco.Database.SqlQueryRaw<string>("EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, BUFFERS) " + sql))
        Console.WriteLine(linha);
}

class Pedido
{
    public int Id { get; set; }
    public int ClienteId { get; set; }
    public required string Situacao { get; set; }
    public DateOnly Entrada { get; set; }
}

class LavanderiaDb : DbContext
{
    public DbSet<Pedido> Pedidos => Set<Pedido>();
    protected override void OnConfiguring(DbContextOptionsBuilder o) =>
        o.UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo");
}
```

O resultado:

```text saída
--- sem índice
Limit (actual rows=20 loops=1)
  Buffers: shared hit=1331
  ->  Gather Merge (actual rows=20 loops=1)
        Workers Planned: 1
        Workers Launched: 1
        Buffers: shared hit=1331
        ->  Sort (actual rows=12 loops=2)
              Sort Key: "Entrada" DESC
              Sort Method: quicksort  Memory: 27kB
              Buffers: shared hit=1331
              Worker 0:  Sort Method: quicksort  Memory: 25kB
              ->  Parallel Seq Scan on "Pedidos" p (actual rows=20 loops=2)
                    Filter: ("ClienteId" = 40)
                    Rows Removed by Filter: 99980
                    Buffers: shared hit=1274
Planning Time: 0.184 ms
Execution Time: 9.127 ms
--- com índice
Limit (actual rows=20 loops=1)
  Buffers: shared hit=23
  ->  Index Scan using ix_cliente_entrada on "Pedidos" p (actual rows=20 loops=1)
        Index Cond: ("ClienteId" = 40)
        Buffers: shared hit=23
Planning Time: 0.056 ms
Execution Time: 0.068 ms
```

Leia de dentro para fora. **`Seq Scan`** é folhear o livro inteiro; `Rows Removed by Filter` conta as páginas lidas à toa. **`Index Scan`** é ir pelo índice. `Buffers` diz quantos blocos foram lidos, e essa é a medida mais justa, porque não depende de a máquina estar ocupada.

## Declarar no modelo

```csharp trecho
b.HasIndex(p => new { p.ClienteId, p.Entrada }).IsDescending(false, true);

// só os que interessam: índice pequeno
b.HasIndex(p => p.Entrada).HasFilter("\"Situacao\" = 'pronto'");

// nem precisa abrir a tabela: o resto vem junto
b.HasIndex(p => p.ClienteId).IncludeProperties(p => p.Situacao);
```

A [migration](/conceitos/migrations-no-ef-core) seguinte cria os índices. Chaves estrangeiras já ganham um, sozinhas.

## A ordem das colunas importa

Um índice por cliente **e** data funciona como lista telefônica por sobrenome e nome. Serve para achar "todos os Lima" e "Lima, Ana". Não serve para achar "todas as Anas".

```ramos
Que índice esta consulta quer?
Where com igualdade -> Essa coluna primeiro
Where com faixa ou OrderBy -> Essa coluna depois
Filtro fixo que pega poucas linhas -> Índice parcial, com HasFilter
Contém um texto no meio -> Índice comum não serve: veja pg_trgm
```

## Por que o índice não foi usado

- Uma função na coluna: `p.Cliente.ToLower() == "ana"` pede índice na **expressão**.
- A tabela é pequena. Folhear dez páginas é mais rápido do que abrir o índice.
- A consulta quer quase tudo. Ler 80% do livro pelo índice é pior do que ler em ordem.
- As estatísticas estão velhas. Rode `ANALYZE`.

## Achar as lentas

Ligue no PostgreSQL a extensão `pg_stat_statements`, que soma o tempo de cada consulta. Comece pela que gasta mais **no total**: uma de 5 milissegundos chamada um milhão de vezes pesa mais do que uma de dois segundos por dia. O `TagWith("tela de prontos")` põe um comentário no SQL e diz de qual tela ele veio.

> [!nao] Índice em tudo
>
> Cada `INSERT` atualiza **todos** os índices da tabela. Com doze, gravar fica várias vezes mais caro, e o disco enche. Crie a partir de uma consulta real, e apague os que ninguém usa: a visão `pg_stat_user_indexes` conta.

> [!atencao] Meça com dados de verdade
>
> No seu computador, com cem linhas, tudo é instantâneo e o banco nem usa o índice. Encha a tabela com uma quantidade parecida com a da produção antes de concluir algo.
