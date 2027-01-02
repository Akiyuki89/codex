> [!definicao]
>
> Em vez de dividir por **tipo** de arquivo (todas as rotas aqui, todos os serviços ali), a **fatia vertical** divide por **funcionalidade**. Tudo sobre "cancelar pedido" mora na mesma pasta, da rota ao banco.

> [!analogia] O bolo e a fatia
>
> Para provar um bolo de três camadas, ninguém come primeiro toda a massa, depois todo o recheio e por último toda a cobertura. Corta-se uma **fatia**, e nela vem um pouco de cada. Quer mudar o sabor de uma fatia? Muda naquela. O bolo por camadas é bonito na vitrine. Na hora de servir, corta-se para baixo.

```animacao
bolo-em-fatias-cs
```

## As duas arrumações

**Por tipo:**

```arvore
Lavanderia.Api
├── Controllers
│   └── PedidosController.cs
├── Services
│   └── PedidoService.cs
├── Repositories
│   └── PedidoRepository.cs
└── Dtos
    └── CancelarPedidoRequest.cs
```

**Por funcionalidade:**

```arvore
Lavanderia.Api
├── Pedidos
│   ├── Abrir.cs
│   ├── Cancelar.cs
│   └── ListarProntos.cs
└── Coletas
    └── Agendar.cs
```

Uma mudança em "cancelar" abre **quatro** arquivos na primeira, e **um** na segunda.

## Uma fatia inteira

```csharp Pedidos/Cancelar.cs
namespace Lavanderia.Pedidos;

public class Cancelar : IFatia
{
    public void Mapear(IEndpointRouteBuilder app) => app.MapPost("/pedidos/{id:int}/cancelar", Executar);

    static IResult Executar(int id, Banco banco)
    {
        if (!banco.Pedidos.TryGetValue(id, out var situacao)) return Results.NotFound();
        if (situacao == "entregue") return Results.Conflict();
        banco.Pedidos[id] = "cancelado";
        return Results.NoContent();
    }
}
```

```csharp Pedidos/ListarProntos.cs
namespace Lavanderia.Pedidos;

public class ListarProntos : IFatia
{
    record Linha(int Id);

    public void Mapear(IEndpointRouteBuilder app) => app.MapGet("/pedidos/prontos", (Banco banco) =>
        banco.Pedidos.Where(p => p.Value == "pronto").Select(p => new Linha(p.Key)));
}
```

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSingleton<Banco>();
var app = builder.Build();

foreach (var tipo in typeof(Program).Assembly.GetTypes().Where(t => t.IsAssignableTo(typeof(IFatia)) && t.IsClass))
    ((IFatia)Activator.CreateInstance(tipo)!).Mapear(app);   // fatia nova entra sozinha

app.Run();

public interface IFatia { void Mapear(IEndpointRouteBuilder app); }
public class Banco { public Dictionary<int, string> Pedidos { get; } = new() { [7] = "pronto", [8] = "entregue", [9] = "pronto" }; }
```

```bash
curl -s localhost:5000/pedidos/prontos; echo
curl -s -o /dev/null -w "cancelar 7: %{http_code}\n" -X POST localhost:5000/pedidos/7/cancelar
curl -s localhost:5000/pedidos/prontos; echo
```

```text saída
[{"id":7},{"id":9}]
cancelar 7: 204
[{"id":9}]
```

Repare: a fatia de cancelar cuida de regras, e a de listar **consulta direto**, sem cerimônia. Cada uma usa o que precisa. Não há um modelo único obrigatório.

## O que dividir entre as fatias

```ramos
O código repetido é o quê?
Regra do negócio, como quando se pode cancelar -> Suba para a entidade Pedido
Encanamento, como log e validação -> Um filtro ou pipeline comum
Uma consulta parecida em duas telas -> Deixe repetir
Um formato de resposta igual por acaso -> Deixe repetir
```

Duas telas parecidas hoje serão diferentes em três meses. Se dividem a mesma classe, cada pedido de uma vira um `if` na outra.

## Briga com a arquitetura limpa?

Não precisa. A limpa fala de **direção**: o que depende de quê. A fatia fala de **arrumação**: o que fica perto de quê. É comum ter um projeto `Dominio` com as regras e, no projeto da API, pastas por funcionalidade.

## Ganhos do dia a dia

- Duas pessoas em duas funcionalidades quase nunca brigam no Git.
- Apagar uma funcionalidade é apagar uma pasta.
- Quem chega entende "cancelar" lendo um arquivo.

> [!nao] Sem disciplina, vira bagunça
>
> Nada impede alguém de escrever a mesma regra de três jeitos em três fatias. Revise com uma pergunta: **isto é regra?** Se for, sobe.

> [!atencao] Um arquivo só
>
> Rota, entrada, validação, regra e saída no mesmo arquivo `Cancelar.cs` causa estranheza a quem aprendeu "uma classe por arquivo". Experimente por uma semana antes de julgar.
