> [!definicao]
>
> Existem **duas perguntas** diferentes. "Isto está bem escrito?" é **formato**: dá para responder olhando só o pedido. "Isto pode acontecer agora?" é **regra de negócio**: depende do que já está guardado.

> [!analogia] O porteiro e a gerente
>
> O porteiro confere se o convite **tem nome, data e assinatura**. Ele não sabe se a festa lotou. Quem sabe é a **gerente**, que olha a lista lá dentro. Se o porteiro tentar decidir a lotação, erra, porque a lista muda a cada minuto. Se a gerente tiver de conferir assinatura, a fila para.

```animacao
porteiro-e-gerente-cs
```

## Separar as duas

| Pergunta | Tipo | Onde mora | Resposta HTTP |
| --- | --- | --- | --- |
| Veio o nome? | Formato | Borda | 400 |
| `pecas` é número entre 1 e 50? | Formato | Borda | 400 |
| O pedido 7 existe? | Estado | Serviço | 404 |
| Pedido entregue pode ser cancelado? | Regra | Domínio | 409 |
| O cliente passou do limite de crédito? | Regra | Domínio | 409 ou 422 |

Um teste rápido: **dá para responder sem consultar nada?** Então é formato.

## Na prática

A entidade se protege sozinha. Não existe jeito de deixá-la em um estado impossível:

```csharp Pedido.cs
public class Pedido
{
    public int Id { get; }
    public string Situacao { get; private set; } = "recebido";

    public Pedido(int id) => Id = id;

    public Resultado Cancelar()
    {
        if (Situacao == "entregue")
            return Resultado.Falha("Pedido entregue não pode ser cancelado.");

        Situacao = "cancelado";
        return Resultado.Ok;
    }

    public void Entregar() => Situacao = "entregue";
}

public record Resultado(bool Deu, string? Motivo)
{
    public static readonly Resultado Ok = new(true, null);
    public static Resultado Falha(string motivo) => new(false, motivo);
}
```

O endpoint só confere o formato e traduz o resultado:

```csharp Program.cs
using System.ComponentModel.DataAnnotations;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddValidation();
var app = builder.Build();

var entregue = new Pedido(7); entregue.Entregar();
var pedidos = new Dictionary<int, Pedido> { [7] = entregue, [8] = new(8) };

app.MapPost("/pedidos/{id:int}/cancelamento", (int id, Cancelamento c) =>
{
    if (!pedidos.TryGetValue(id, out var pedido)) return Results.NotFound();

    var r = pedido.Cancelar();
    return r.Deu ? Results.NoContent() : Results.Problem(r.Motivo, statusCode: 409);
});

app.Run();

public record Cancelamento([Required, StringLength(200, MinimumLength = 5)] string Motivo);
```

```bash
cancelar() { curl -s -o /dev/null -w "pedido $1: %{http_code}\n" localhost:5000/pedidos/$1/cancelamento -H "Content-Type: application/json" -d "$2"; }

cancelar 8 '{"motivo":""}'
cancelar 99 '{"motivo":"cliente desistiu"}'
cancelar 7 '{"motivo":"cliente desistiu"}'
cancelar 8 '{"motivo":"cliente desistiu"}'
```

```text saída
pedido 8: 400
pedido 99: 404
pedido 7: 409
pedido 8: 204
```

Quatro situações, quatro respostas, e cada uma foi decidida no lugar certo.

## Por que o domínio não confia na porta

Hoje o pedido chega pela API. Amanhã, chega por uma fila, por uma tarefa da madrugada ou por um script. Se a única proteção está na porta da frente, **as outras portas estão abertas**. A regra dentro da entidade vale para todas.

Isso não quer dizer repetir tudo. A borda dá mensagens boas para erros de digitação. O domínio garante o que nunca pode ser quebrado.

> [!nao] Tudo no validador
>
> É comum achar no FluentValidation regras como "só cancela se não foi entregue". Funciona, até alguém cancelar por outro caminho, que não chama o validador. Regra de estado mora junto do estado.

> [!atencao] Exceção ou resultado?
>
> Cancelar um pedido entregue é algo **esperado**, e acontece todo dia: devolva um resultado. Exceção fica para o que não deveria acontecer nunca. Os dois jeitos estão em [erros sem exceção](/conceitos/erros-sem-excecao-o-tipo-result-em-csharp).
