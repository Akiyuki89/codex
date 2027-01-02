> [!definicao]
>
> Na **arquitetura limpa**, as regras do negócio ficam no **centro** e não conhecem nada de fora: nem banco, nem HTTP, nem o EF Core. Tudo que é detalhe fica em volta e **depende do centro**. Nunca o contrário.

> [!analogia] O coração do castelo
>
> No meio do castelo mora a **rainha**, com as leis. Em volta, os **ministros**, que aplicam as leis. Na muralha, os **portões**, por onde entram mercadores, mensageiros e embaixadores. Um portão é reformado, outro é aberto, e a lei segue a mesma. A rainha não sabe de que madeira é o portão. Já o portão sabe muito bem quem é a rainha.

```animacao
castelo-da-rainha-cs
```

## Os quatro projetos

```arvore
Lavanderia
├── Lavanderia.Dominio
│   └── Pedido.cs
├── Lavanderia.Aplicacao
│   ├── IPedidos.cs
│   └── CancelarPedido.cs
├── Lavanderia.Infraestrutura
│   ├── LavanderiaDb.cs
│   └── PedidosNoPostgres.cs
└── Lavanderia.Api
    └── Program.cs
```

| Projeto | Contém | Referencia |
| --- | --- | --- |
| Dominio | Entidades, regras, eventos | **Nada** |
| Aplicacao | Casos de uso e as interfaces de que precisam | Dominio |
| Infraestrutura | EF Core, e-mail, fila, arquivos | Aplicacao |
| Api | Rotas, login, e a montagem das peças | Aplicacao e Infraestrutura |

A diferença para [três camadas](/conceitos/arquitetura-em-camadas-no-dotnet) está em uma seta: a Infraestrutura aponta para **dentro**.

## O castelo, de verdade

```csharp Dominio/Pedido.cs
namespace Lavanderia.Dominio;

public enum Situacao { Lavando, Pronto, Entregue, Cancelado }

public class Pedido(int id, string cliente, Situacao situacao = Situacao.Lavando)
{
    public int Id { get; } = id;
    public string Cliente { get; } = cliente;
    public Situacao Situacao { get; private set; } = situacao;

    public bool Cancelar()   // a lei mora aqui
    {
        if (Situacao is Situacao.Entregue) return false;
        Situacao = Situacao.Cancelado;
        return true;
    }
}
```

```csharp Aplicacao/CancelarPedido.cs
using Lavanderia.Dominio;
namespace Lavanderia.Aplicacao;

public interface IPedidos { Task<Pedido?> AcharAsync(int id); Task SalvarAsync(Pedido p); }

public enum Cancelamento { Feito, NaoExiste, TardeDemais }

public class CancelarPedido(IPedidos pedidos)
{
    public async Task<Cancelamento> ExecutarAsync(int id)
    {
        if (await pedidos.AcharAsync(id) is not { } pedido) return Cancelamento.NaoExiste;
        if (!pedido.Cancelar()) return Cancelamento.TardeDemais;
        await pedidos.SalvarAsync(pedido);
        return Cancelamento.Feito;
    }
}
```

```csharp Infraestrutura/PedidosNaMemoria.cs
using Lavanderia.Aplicacao;
using Lavanderia.Dominio;
namespace Lavanderia.Infraestrutura;

public class PedidosNaMemoria : IPedidos   // em produção: PedidosNoPostgres, com EF Core
{
    readonly Dictionary<int, Pedido> tabela = new()
    {
        [7] = new(7, "Ana"), [8] = new(8, "Davi", Situacao.Entregue),
    };
    public Task<Pedido?> AcharAsync(int id) => Task.FromResult(tabela.GetValueOrDefault(id));
    public Task SalvarAsync(Pedido p) { tabela[p.Id] = p; return Task.CompletedTask; }
}
```

```csharp Api/Program.cs
using Lavanderia.Aplicacao;
using Lavanderia.Infraestrutura;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<IPedidos, PedidosNaMemoria>();   // o único ponto que conhece os dois lados
builder.Services.AddScoped<CancelarPedido>();
var app = builder.Build();

app.MapPost("/pedidos/{id:int}/cancelar", async (int id, CancelarPedido caso) => await caso.ExecutarAsync(id) switch
{
    Cancelamento.Feito => Results.NoContent(),
    Cancelamento.NaoExiste => Results.NotFound(),
    _ => Results.Conflict(),
});
app.Run();
```

```bash
for id in 7 8 9; do curl -s -o /dev/null -w "pedido $id: %{http_code}\n" -X POST localhost:5000/pedidos/$id/cancelar; done
```

```text saída
pedido 7: 204
pedido 8: 409
pedido 9: 404
```

## E se alguém furar a muralha?

São quatro projetos separados. Alguém tenta usar a infraestrutura dentro do domínio:

```csharp Dominio/Atalho.cs
namespace Lavanderia.Dominio;

public class Atalho
{
    public void Gravar(Pedido p) => new Lavanderia.Infraestrutura.PedidosNaMemoria().SalvarAsync(p);
}
```

O resultado:

```text saída do compilador
error CS0234: The type or namespace name 'Infraestrutura' does not exist in the namespace 'Lavanderia' 
```

O compilador é o guarda da muralha. Para o que ele não vê, há os [testes de arquitetura](/conceitos/testes-de-arquitetura-em-csharp).

## O preço

| Ganha | Paga |
| --- | --- |
| Regras testadas em milissegundos | Mais arquivos para cada coisa |
| Detalhes trocáveis | Conversão entre o objeto do banco e o do domínio |
| Um lugar óbvio para cada assunto | Tempo para explicar a quem chega |

O EF Core consegue mapear a classe `Pedido` do domínio **sem** ela saber, com a configuração por classe no projeto de fora. Assim você evita a conversão dupla na maioria dos casos.

## Quando não

Um cadastro que guarda e busca não tem "leis". Com a rainha ausente, o castelo é só muralha: quatro projetos para salvar um telefone. Veja [como escolher](/conceitos/como-escolher-a-arquitetura-no-dotnet).

> [!nao] Modelos prontos
>
> Há vários *templates* de arquitetura limpa no GitHub, com mediador, validação e tudo o mais. São bons para **ler**. Começar por um deles é adotar vinte decisões que você ainda não entendeu.

> [!atencao] O nome da pasta não faz a arquitetura
>
> `Dominio/` com classes que só têm `get; set;`, e a regra toda no caso de uso, é uma tabela com nome bonito. Veja se a **lei** está mesmo no centro.
