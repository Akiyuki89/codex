> [!definicao]
>
> Quando a etapa cresce, ela merece **uma classe só dela**. O ASP.NET reconhece um middleware pelo formato: um construtor que recebe o próximo da fila (`RequestDelegate`) e um método `InvokeAsync` que recebe o pedido.

> [!analogia] Contratar alguém para a mesa
>
> No começo, a própria Rute anotava a hora em um papelzinho. Com o movimento, ela contrata **uma pessoa para essa mesa**. Essa pessoa chega uma vez, no início do dia, e atende **todas** as roupas. Por isso não pode guardar no bolso o nome do cliente: o próximo já está na frente dela.

```animacao
pessoa-da-mesa-da-hora-cs
```

## A classe

Este middleware dá um número a cada pedido e mede quanto ele demorou:

```csharp Cronometro.cs
public class Cronometro(RequestDelegate proximo, ILogger<Cronometro> log)
{
    public async Task InvokeAsync(HttpContext http)
    {
        var numero = Guid.NewGuid().ToString("N")[..8];
        var inicio = TimeProvider.System.GetTimestamp();

        http.Response.Headers["X-Pedido"] = numero;

        await proximo(http);

        var levou = TimeProvider.System.GetElapsedTime(inicio);
        log.LogInformation("{Verbo} {Caminho} deu {Status} (lento: {Lento})",
            http.Request.Method, http.Request.Path, http.Response.StatusCode, levou.TotalMilliseconds > 500);
    }
}

public static class CronometroExtensao
{
    public static IApplicationBuilder UseCronometro(this IApplicationBuilder app) =>
        app.UseMiddleware<Cronometro>();
}
```

E o uso fica com uma linha:

```csharp Program.cs
var app = WebApplication.Create(args);

app.UseCronometro();

app.MapGet("/rapido", () => "ok");
app.MapGet("/demorado", async () => { await Task.Delay(600); return "ufa"; });

app.Run();
```

```bash
curl -s localhost:5000/rapido
curl -s localhost:5000/demorado
curl -s localhost:5000/nada
```

```text saída
info: Cronometro[0]
      GET /rapido deu 200 (lento: False)
info: Cronometro[0]
      GET /demorado deu 200 (lento: True)
info: Cronometro[0]
      GET /nada deu 404 (lento: False)
```

Até o endereço que não existe passou pela mesa: deu 404 e foi anotado. O número `X-Pedido` foi junto na resposta. Se um cliente reclamar, ele manda esse número e você acha a linha certa.

## As três partes

| Parte | Quando roda | O que pode receber |
| --- | --- | --- |
| Construtor | Uma vez, ao ligar | O próximo da fila e serviços únicos |
| `InvokeAsync` | A cada pedido | O `HttpContext` e serviços por pedido |
| Método `Use…` | Ao montar o corredor | Só deixa o `Program.cs` legível |

## Serviço por pedido: no método, não no construtor

O banco de dados, por exemplo, é criado para cada pedido. Peça por ele no `InvokeAsync`:

```csharp trecho
public async Task InvokeAsync(HttpContext http, LavanderiaContext banco)
{
    // banco é deste pedido
    await proximo(http);
}
```

No construtor, o ASP.NET avisa com o erro "Cannot resolve scoped service". A razão está em [tempo de vida](/conceitos/tempo-de-vida-singleton-scoped-e-transient-no-aspnet).

> [!nao] Campo compartilhado
>
> Como a classe é uma só, um campo `string cliente` seria disputado por todos os pedidos ao mesmo tempo, e a Célia receberia a roupa do Otávio. Dados do pedido moram em variáveis locais ou em `http.Items`.

> [!atencao] Deixe as exceções passarem
>
> Não embrulhe o `await proximo(http)` em um `try` que engole o erro. Quem cuida disso é o [tratamento global](/conceitos/tratamento-global-de-excecoes-com-iexceptionhandler-no-aspnet), na primeira mesa do corredor. Para medir mesmo quando há erro, use `try` com `finally`.
