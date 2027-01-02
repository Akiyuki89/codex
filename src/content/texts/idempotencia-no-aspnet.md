> [!definicao]
>
> Uma operação é **idempotente** quando fazê-la duas vezes dá no mesmo que fazer uma. Apertar o botão do elevador de novo não chama dois elevadores. Já "cobrar R$ 38" feito duas vezes cobra R$ 76.

> [!analogia] O número na ficha
>
> A Célia entrega a roupa, a luz acaba, e ela não sabe se o pedido foi anotado. Ela volta e repete. Sem cuidado, vira **dois pedidos**. Por isso, cada ficha já vem com um **número impresso**. Ao ver o número repetido, a Rute não abre outro pedido: mostra o recibo do primeiro.

```animacao
numero-na-ficha-cs
```

## Por que isso acontece sempre

O servidor fez o trabalho, e a resposta se perdeu no caminho. O celular só sabe que **não chegou nada**, e tenta de novo. Ele está certo em tentar. Quem precisa reconhecer a repetição é o servidor.

## Um filtro que reconhece a chave

```csharp Program.cs
using System.Collections.Concurrent;

var app = WebApplication.Create(args);
var cobrados = 0;

app.MapPost("/pagamentos", async (Pagamento p) =>
{
    await Task.Delay(100);                       // conversa com o banco
    var numero = Interlocked.Increment(ref cobrados);
    return new { recibo = numero, p.Valor };
})
.AddEndpointFilter<Idempotencia>();

app.MapGet("/total", () => $"cobranças feitas: {cobrados}");
app.Run();

record Pagamento(decimal Valor);

class Idempotencia : IEndpointFilter
{
    private static readonly ConcurrentDictionary<string, Lazy<Task<object?>>> Respostas = new();

    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext c, EndpointFilterDelegate proximo)
    {
        var chave = c.HttpContext.Request.Headers["Idempotency-Key"].ToString();
        if (chave is { Length: 0 or > 100 })
            return Results.Problem("Envie o cabeçalho Idempotency-Key.", statusCode: 400);

        var resposta = Respostas.GetOrAdd(chave, _ => new(() => proximo(c).AsTask()));
        try { return await resposta.Value; }
        catch { Respostas.TryRemove(chave, out _); throw; }   // falhou: pode tentar de novo
    }
}
```

```bash
pagar() { curl -s localhost:5000/pagamentos -H "Content-Type: application/json" -H "Idempotency-Key: $1" -d '{"valor":38}'; echo; }

pagar ficha-001
pagar ficha-001                     # o celular repetiu
pagar ficha-002 & pagar ficha-002 & # duas ao mesmo tempo
wait
curl -s localhost:5000/total
```

```text saída
{"recibo":1,"valor":38}
{"recibo":1,"valor":38}
{"recibo":2,"valor":38}{"recibo":2,"valor":38}

cobranças feitas: 2
```

Quatro pedidos, duas cobranças. Até as duas que chegaram **juntas** viraram uma: o `Lazy` garante que só a primeira trabalha, e a outra espera o mesmo resultado.

## Em produção, a chave mora no banco

O dicionário do exemplo some ao reiniciar, cresce sem parar e não é visto pela segunda cópia da API. A versão de verdade grava a chave **na mesma transação** do pagamento, com um índice único:

**Dentro de uma transação**

```fluxo
Grava a chave | O índice único recusa a repetida
Faz o trabalho | Cria o pagamento
Grava a resposta junto da chave | Para devolver igual
Confirma tudo | Ou nada aconteceu
```

Se a chave já existe, busque a resposta guardada. Apague chaves com mais de 24 horas ou mais.

## Detalhes que separam o certo do quase

- **Quem cria a chave é o cliente**, antes da primeira tentativa, e repete a mesma. Se criar outra a cada tentativa, não serve de nada.
- **Guarde também quem pediu.** A chave da Célia não pode devolver o recibo para o Otávio.
- **Mesma chave, corpo diferente** é erro do cliente: responda 422.
- **Guarde só o sucesso** e os erros definitivos. Um "tente mais tarde" não deve ficar congelado.

> [!nao] Procurar por parecidos
>
> "Se houver um pagamento igual no último minuto, ignore" parece resolver, e um dia bloqueia dois pagamentos legítimos de mesmo valor. Só a chave distingue repetição de coincidência.

> [!atencao] Quando o banco já ajuda
>
> Se o pedido tem um número natural e único, como o da nota fiscal, um índice único nele já dá idempotência de graça. A chave extra é para quando esse número não existe.
