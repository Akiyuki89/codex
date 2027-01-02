> [!definicao]
>
> Três coisas diferentes com nomes parecidos. **Resiliência** é repetir quando a rede falha por um instante. **Pool de conexões** é guardar conexões abertas para reutilizar. **Pool de contextos** é guardar os objetos `DbContext`, para não criá-los a cada pedido.

> [!analogia] Os carrinhos do mercado
>
> Ninguém fabrica um carrinho para cada cliente. Há uma **fila deles na entrada**: você pega, usa, devolve. Se todos estão em uso, espera um pouco. E se a roda trava, você não vai embora sem comprar: **troca de carrinho** e segue. Só não adianta trocar se o mercado está fechado.

```animacao
carrinhos-do-mercado-cs
```

## Tentar de novo

Aqui fingimos uma rede ruim: as duas primeiras consultas falham de propósito.

```csharp repetir.cs
#:package Npgsql.EntityFrameworkCore.PostgreSQL@10.*
#:property PublishAot=false
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Npgsql;

await Tentar("sem repetição", repetir: false);
await Tentar("com repetição", repetir: true);

static async Task Tentar(string nome, bool repetir)
{
    var rede = new RedeRuim(falhas: 2);
    await using var banco = new DbContext(new DbContextOptionsBuilder()
        .UseNpgsql("Host=localhost;Database=lavanderia;Username=rute;Password=segredo", o =>
        {
            if (repetir) o.EnableRetryOnFailure(maxRetryCount: 4, maxRetryDelay: TimeSpan.FromSeconds(2), errorCodesToAdd: null);
        })
        .AddInterceptors(rede).Options);

    try
    {
        var hoje = await banco.Database.SqlQuery<int>($"SELECT 42 AS \"Value\"").SingleAsync();
        Console.WriteLine($"{nome}: respondeu {hoje}, na tentativa {rede.Tentativas}");
    }
    catch (Exception erro)
    {
        Console.WriteLine($"{nome}: {erro.GetBaseException().GetType().Name}, na tentativa {rede.Tentativas}");
    }
}

class RedeRuim(int falhas) : DbCommandInterceptor
{
    public int Tentativas { get; private set; }

    public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
        DbCommand c, CommandEventData d, InterceptionResult<DbDataReader> r, CancellationToken t = default) =>
        ++Tentativas <= falhas
            ? throw new NpgsqlException("a rede piscou", new TimeoutException())
            : base.ReaderExecutingAsync(c, d, r, t);
}
```

O resultado:

```text saída
sem repetição: TimeoutException, na tentativa 1
com repetição: respondeu 42, na tentativa 3
```

O EF só repete o que parece **passageiro**: rede, tempo esgotado, banco reiniciando. Senha errada ou valor repetido não melhoram com insistência, e falham na hora. A espera entre uma tentativa e outra aumenta.

Com isso ligado, uma [transação](/conceitos/transacoes-no-ef-core) aberta por você precisa ir dentro de `CreateExecutionStrategy`.

## O pool de conexões

Abrir uma conexão custa várias idas e vindas pela rede, com senha e criptografia. Por isso, fechar uma conexão no Npgsql **não a fecha**: devolve à fila. Isso já vem ligado, com até 100 por programa.

A conta que derruba sistemas:

```text a conta
4 cópias da API  ×  100 conexões cada  =  até 400
limite padrão do PostgreSQL            =  100
```

Com muita gente, o banco responde `53300: too many clients already`. Ajuste `Maximum Pool Size=20` na string, ou ponha um **PgBouncer** na frente. Conexão demais também não acelera: o banco tem poucos processadores, e o resto fica na fila lá dentro.

## O pool de contextos

```csharp trecho
builder.Services.AddDbContextPool<LavanderiaDb>(o => o.UseNpgsql(conexao));
```

Em vez de jogar fora o `DbContext` no fim do pedido, o ASP.NET **limpa e guarda**. Medindo só a criação e uma pergunta mínima:

```text saída
contexto novo    417 µs   39,2 KB por pedido
com pool         338 µs    6,0 KB por pedido
```

O ganho existe e é pequeno perto de qualquer consulta de verdade. Vale em APIs com milhares de pedidos por segundo.

Um cuidado: o mesmo objeto atende **pessoas diferentes**, uma depois da outra. O EF limpa o que é dele. Um campo seu, como "a loja deste usuário", **fica lá** para o próximo. Com estado próprio, não use o pool sem redefinir esse campo a cada pedido.

## Qual registro usar

| Registro | Quando |
| --- | --- |
| `AddDbContext` | Comece por aqui |
| `AddDbContextPool` | Muita carga, e contexto sem campos seus |
| `AddDbContextFactory` | Blazor, tarefas de fundo, consultas em paralelo |

> [!nao] Repetir o que já aconteceu
>
> A rede pode cair **depois** de o banco gravar e **antes** de você receber o "ok". Repetir, nesse caso, grava duas vezes. Para operações que não podem duplicar, como pagamento, use uma [chave de idempotência](/conceitos/idempotencia-no-aspnet).

> [!atencao] Conexão presa
>
> Se o erro é *The connection pool has been exhausted*, quase sempre alguém não devolveu o carrinho: um `DbContext` sem `using`, ou uma transação aberta esperando outro serviço. Aumentar o limite só adia.
