> [!definicao]
>
> No **GraphQL** há **um** endereço só. O cliente manda uma **pergunta** dizendo os campos que quer, e recebe exatamente aquilo. No .NET, a biblioteca mais usada é a **Hot Chocolate**, com licença aberta.

> [!analogia] O restaurante por quilo
>
> No prato feito, vem arroz, feijão, bife e salada, e você deixa a salada. Querendo sobremesa, **outro pedido**. No por quilo, você pega **um prato**, passa uma vez e põe só o que quer. Ótimo para o cliente. Para a cozinha, dá mais trabalho: precisa haver um **limite**, ou alguém leva a travessa inteira.

```animacao
restaurante-por-quilo-cs
```

## Classes viram perguntas

```csharp Program.cs
using GreenDonut;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddGraphQLServer().AddQueryType<Query>().AddDataLoader<ClientePorId>();
var app = builder.Build();
app.MapGraphQL();
app.Run();

public class Query
{
    public List<Pedido> GetPedidos() => Banco.Pedidos;
    public Pedido? GetPedido(int id) => Banco.Pedidos.Find(p => p.Id == id);
}

public record Cliente(int Id, string Nome, string Cidade);

public record Pedido(int Id, decimal Total, [property: GraphQLIgnore] int ClienteId)
{
    public Task<Cliente?> GetClienteAsync(ClientePorId clientes, CancellationToken c) => clientes.LoadAsync(ClienteId, c);
}

public class ClientePorId(IBatchScheduler lote, DataLoaderOptions o) : BatchDataLoader<int, Cliente>(lote, o)
{
    protected override Task<IReadOnlyDictionary<int, Cliente>> LoadBatchAsync(IReadOnlyList<int> ids, CancellationToken c)
    {
        Console.WriteLine($"ida ao banco: clientes {string.Join(", ", ids.Order())}");   // uma ida, com todos
        return Task.FromResult<IReadOnlyDictionary<int, Cliente>>(Banco.Clientes.Where(x => ids.Contains(x.Id)).ToDictionary(x => x.Id));
    }
}

static class Banco
{
    public static List<Cliente> Clientes { get; } = [new(1, "Ana", "Santos"), new(2, "Davi", "Campinas")];
    public static List<Pedido> Pedidos { get; } = [new(7, 38m, 1), new(8, 9m, 2), new(9, 60m, 1)];
}
```

```bash
pergunta() { curl -s localhost:5000/graphql -H 'Content-Type: application/json' -d "{\"query\":\"$1\"}" | jq -c .; }
pergunta '{ pedido(id: 7) { total } }'
pergunta '{ pedidos { id cliente { nome } } }'
pergunta '{ pedidos { cpf } }' | jq -r '.errors[0].message'
```

```text respostas
{"data":{"pedido":{"total":38}}}
{"data":{"pedidos":[{"id":7,"cliente":{"nome":"Ana"}},{"id":8,"cliente":{"nome":"Davi"}},{"id":9,"cliente":{"nome":"Ana"}}]}}
The field `cpf` does not exist on the type `Pedido`.
```

```text no servidor
ida ao banco: clientes 1, 2
```

Três pedidos, dois clientes, **uma** ida ao banco. Sem o **DataLoader**, seriam três, e com mil pedidos, mil: o [N+1](/conceitos/o-problema-n-1-no-ef-core) de sempre, agora causado por quem pergunta.

E um campo que não existe é recusado **antes** de executar qualquer coisa.

## Mudar dados

```csharp trecho
public class Mutation
{
    public async Task<Pedido> CancelarPedidoAsync(int id, CancelarPedido caso, CancellationToken c) => await caso.ExecutarAsync(id, c);
}
```

Chama-se **mutation**. Repare no parâmetro `caso`: a injeção de dependências funciona em cada método.

## Cuidado com a travessa

Uma pergunta pode ser pequena e **caríssima**: pedidos, que têm clientes, que têm pedidos, que têm clientes… Ponha limites:

| Limite | Para quê |
| --- | --- |
| Profundidade | Até quantos níveis |
| Custo | Cada campo tem um peso, e a soma tem um teto |
| Páginas | Nenhuma lista sem máximo |
| Perguntas registradas | Em produção, aceitar só as que o **seu** aplicativo usa |

A última é a mais forte, quando os clientes são só seus. A biblioteca já calcula custo por padrão. Ajuste os números ao seu caso.

## O status é quase sempre 200

Um erro vem dentro do corpo, em `errors`, ao lado dos dados que deram certo. Ferramentas que contam 5xx não veem nada. Meça pelos erros do GraphQL.

## Vale para mim?

```ramos
Quem usa a API?
Um aplicativo web com telas previsíveis -> REST resolve, com menos peças
Vários aplicativos, com telas muito diferentes -> GraphQL ajuda
Outro serviço seu -> gRPC
Público em geral -> REST, mais conhecido e com cache de HTTP
```

> [!nao] Autorização por campo
>
> `[Authorize]` no método `GetPedidos` não protege o `Cliente` alcançado por **outro** caminho. Proteja o **tipo** ou o campo.

> [!atencao] EF Core junto
>
> O `DbContext` não aceita duas consultas ao mesmo tempo, e o GraphQL resolve campos em paralelo. Use a [fábrica de contextos](/conceitos/resiliencia-de-conexao-e-pool-de-dbcontext-no-ef-core).
