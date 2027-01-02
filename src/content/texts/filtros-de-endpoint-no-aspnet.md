> [!definicao]
>
> Um **filtro de endpoint** é um código que roda **em volta** da sua função. Ele é parecido com o middleware, com uma diferença importante: já recebe os **parâmetros prontos**, como o pedido lido do JSON.

> [!analogia] A conferente da mesa
>
> O corredor tem mesas por onde **toda** roupa passa, e ninguém ali abre o pacote. A conferente fica em uma mesa só, a de tingimento. Ela **abre o pacote, olha peça por peça** e diz: "esta é de couro, não entra". Ela sabe o que tem dentro. Quem fica no corredor, não.

```animacao
conferente-da-mesa-cs
```

## Barrar com conhecimento

```csharp Program.cs
var app = WebApplication.Create(args);

app.MapPost("/pedidos", (NovoPedido pedido) => $"aceito: {pedido.Pecas} peças")
   .AddEndpointFilter(async (contexto, proximo) =>
   {
       var pedido = contexto.GetArgument<NovoPedido>(0);

       if (pedido.Pecas is < 1 or > 30)
           return TypedResults.Problem("Aceitamos de 1 a 30 peças.", statusCode: 400);

       return await proximo(contexto);
   });

app.Run();

record NovoPedido(string Cliente, int Pecas);
```

```bash
for n in 4 0; do
  curl -s -w " [%{http_code}]\n" localhost:5000/pedidos -H "Content-Type: application/json" -d "{\"cliente\":\"Ana\",\"pecas\":$n}"
done
```

```text saída
aceito: 4 peças [200]
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"Bad Request","status":400,"detail":"Aceitamos de 1 a 30 peças."} [400]
```

`GetArgument<NovoPedido>(0)` pega o primeiro parâmetro da função, já convertido. Um middleware teria de ler o corpo e interpretar o JSON por conta própria.

## Um filtro que serve para todos

Quando a regra se repete, vire uma classe. Esta mede o tempo de qualquer endpoint:

```csharp trecho
public class MedirTempo(ILogger<MedirTempo> log) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(
        EndpointFilterInvocationContext contexto, EndpointFilterDelegate proximo)
    {
        var inicio = TimeProvider.System.GetTimestamp();
        var resposta = await proximo(contexto);
        log.LogInformation("{Rota} levou {Ms} ms", contexto.HttpContext.Request.Path,
            TimeProvider.System.GetElapsedTime(inicio).TotalMilliseconds);
        return resposta;
    }
}
```

```csharp trecho
app.MapGroup("/pedidos").AddEndpointFilter<MedirTempo>();
```

## Qual ferramenta usar

| Preciso de… | Use |
| --- | --- |
| Agir em todo pedido, até nos que dão 404 | [Middleware](/conceitos/criar-um-middleware-no-aspnet) |
| Ver os parâmetros já lidos | Filtro de endpoint |
| Uma regra de negócio | O próprio serviço, chamado pela função |
| Conferir campos obrigatórios e faixas | A [validação embutida](/conceitos/validacao-embutida-nas-minimal-apis-no-aspnet) |
| A mesma coisa em controllers | [Filtros do MVC](/conceitos/filtros-do-mvc-no-aspnet) |

## A ordem da fila

**Dois filtros, A e depois B**

```fluxo
A, antes do proximo | O primeiro registrado é o de fora
B, antes do proximo | O de dentro
Sua função | Trabalha
B, depois do proximo | Volta
A, depois do proximo | Sai por último
```

> [!nao] O índice do argumento
>
> `GetArgument<T>(0)` depende da **posição**. Se alguém puser outro parâmetro na frente, o filtro quebra ao rodar. Procurar pelo tipo é mais firme: `contexto.Arguments.OfType<NovoPedido>().First()`.

> [!atencao] O filtro vê o objeto, não o JSON
>
> Quando a sua função devolve um objeto, o filtro recebe **o objeto**, antes de ele virar texto. É o lugar certo para esconder um campo ou embrulhar a resposta.
