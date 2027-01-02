> [!definicao]
>
> Dividir em **camadas** é separar o programa por **tipo de trabalho**. Uma recebe os pedidos HTTP. Uma cuida das regras. Uma conversa com o banco. Cada uma só chama a de baixo.

> [!analogia] O prédio de três andares
>
> No térreo, a **recepção** atende e anota. No primeiro andar, a **oficina** decide e trabalha. No subsolo, o **depósito** guarda. A recepcionista não desce ao depósito: pede à oficina, e a oficina pede a ele. Trocar o piso do depósito não incomoda a recepção.

```animacao
predio-de-tres-andares-cs
```

## Os três andares

```arvore
Lavanderia.sln
├── Lavanderia.Api
│   ├── Program.cs
│   └── PedidosEndpoints.cs
├── Lavanderia.Negocio
│   └── PedidoServico.cs
└── Lavanderia.Dados
    ├── LavanderiaDb.cs
    └── PedidoRepositorio.cs
```

| Camada | Sabe de | Não sabe de |
| --- | --- | --- |
| Api | HTTP, JSON, códigos de resposta | SQL |
| Negocio | Regras: prazo, desconto, cancelamento | HTTP |
| Dados | Tabelas, EF Core, Dapper | Regras |

```bash terminal
dotnet new sln -n Lavanderia
dotnet new web -o Lavanderia.Api
dotnet new classlib -o Lavanderia.Negocio
dotnet new classlib -o Lavanderia.Dados
dotnet sln add Lavanderia.Api Lavanderia.Negocio Lavanderia.Dados
dotnet add Lavanderia.Api reference Lavanderia.Negocio
dotnet add Lavanderia.Negocio reference Lavanderia.Dados
```

## Um pedido atravessando o prédio

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<PedidoRepositorio>();
builder.Services.AddScoped<PedidoServico>();
var app = builder.Build();

// --- Api: traduz HTTP para o negócio, e volta
app.MapPost("/pedidos/{id:int}/cancelar", (int id, PedidoServico servico) => servico.Cancelar(id) switch
{
    Resultado.Ok => Results.NoContent(),
    Resultado.NaoExiste => Results.NotFound(),
    Resultado.JaEntregue => Results.Conflict(new { erro = "já foi entregue" }),
    _ => throw new InvalidOperationException(),
});
app.Run();

// --- Negocio: decide
enum Resultado { Ok, NaoExiste, JaEntregue }

class PedidoServico(PedidoRepositorio repositorio)
{
    public Resultado Cancelar(int id)
    {
        var situacao = repositorio.Situacao(id);
        if (situacao is null) return Resultado.NaoExiste;
        if (situacao == "entregue") return Resultado.JaEntregue;
        repositorio.Mudar(id, "cancelado");
        return Resultado.Ok;
    }
}

// --- Dados: guarda
class PedidoRepositorio
{
    readonly Dictionary<int, string> tabela = new() { [7] = "lavando", [8] = "entregue" };
    public string? Situacao(int id) => tabela.GetValueOrDefault(id);
    public void Mudar(int id, string situacao) => tabela[id] = situacao;
}
```

```bash
for id in 7 8 9; do curl -s -o /dev/null -w "pedido $id: %{http_code}\n" -X POST localhost:5000/pedidos/$id/cancelar; done
```

```text saída
pedido 7: 204
pedido 8: 409
pedido 9: 404
```

O serviço devolve um resultado **do negócio**, e a API o transforma em 204, 404 ou 409. Se amanhã o cancelamento vier de uma fila, o mesmo serviço atende, sem nunca ter ouvido falar em 409.

## O que costuma dar errado

| Sintoma | Causa |
| --- | --- |
| Serviço que só repassa para o repositório | Não há regra ali. Tudo bem a API consultar direto |
| `PedidoServico` com três mil linhas | O assunto "pedido" é grande. Divida por [caso de uso](/conceitos/casos-de-uso-em-csharp) |
| Entidade do banco devolvida no JSON | A tabela virou contrato público |
| `HttpContext` dentro do serviço | A recepção desceu para a oficina |

## O ponto fraco

Olhe as setas: `Negocio` depende de `Dados`. A parte mais importante está **em cima** da mais trocável. Testar a regra exige o banco, e uma mudança na tabela sobe até ela.

Virar essa seta é o que fazem a [arquitetura limpa](/conceitos/arquitetura-limpa-no-aspnet) e a de [portas e adaptadores](/conceitos/ports-and-adapters-em-csharp).

## Ainda vale?

Vale, e muito. Para um sistema com poucas regras, três camadas são fáceis de explicar e de manter. Nem precisa de três projetos: três **pastas** já organizam, e um projeto só compila mais depressa.

> [!nao] Um prédio de nove andares
>
> Api, Aplicacao, Servicos, Negocio, Dominio, Repositorio, Dados, Comum, Util. Uma busca simples atravessa nove arquivos que só repassam. Cada camada precisa **fazer** alguma coisa.

> [!atencao] A pasta "Comum"
>
> Ela começa com uma classe e termina com tudo o que ninguém soube onde pôr. Antes de criar, pergunte de quem é aquele código. Quase sempre há um dono.
