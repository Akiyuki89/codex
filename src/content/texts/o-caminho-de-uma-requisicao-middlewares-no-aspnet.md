> [!definicao]
>
> **Middleware** é uma etapa colocada entre a porta e o seu código. Todo pedido passa por elas em fila, uma depois da outra. A fila inteira se chama **pipeline** (encanamento).

> [!analogia] O corredor da lavanderia
>
> A roupa entra e segue por um corredor de mesas. Na primeira, **anotam a hora**. Na segunda, **conferem o nome** do cliente. Na terceira, **lavam**. E então ela volta pelo mesmo corredor, ao contrário: a mesa do nome **cola a etiqueta**, a mesa da hora **anota quanto demorou**. Se o nome não bate, a segunda mesa devolve a roupa dali mesmo, e a máquina nem liga.

```animacao
corredor-de-mesas-cs
```

## Ida e volta

Três mesas, com um recado em cada passagem:

```csharp Program.cs
var app = WebApplication.Create(args);

app.Use(async (http, next) =>
{
    Console.WriteLine("1. mesa da hora: entrou");
    await next(http);
    Console.WriteLine("5. mesa da hora: saiu");
});

app.Use(async (http, next) =>
{
    Console.WriteLine("2. mesa do nome: entrou");
    await next(http);
    Console.WriteLine("4. mesa do nome: saiu");
});

app.MapGet("/lavar", () =>
{
    Console.WriteLine("3. lavando");
    return "limpo";
});

app.Run();
```

```bash
curl -s localhost:5000/lavar
```

No terminal do servidor aparece:

```text saída
1. mesa da hora: entrou
2. mesa do nome: entrou
3. lavando
4. mesa do nome: saiu
5. mesa da hora: saiu
```

O `await next(http)` é o ponto em que a roupa vai para a próxima mesa. Tudo **antes** dele acontece na ida. Tudo **depois**, na volta.

## Encerrar no meio

Uma etapa que não chama `next` barra o pedido ali:

```csharp trecho
app.Use(async (http, next) =>
{
    if (http.Request.Headers["X-Cliente"].Count == 0)
    {
        http.Response.StatusCode = 401;
        await http.Response.WriteAsync("Quem é você?");
        return; // a roupa nem chega à máquina
    }

    await next(http);
});
```

É assim que login, limite de pedidos e cache funcionam por dentro: respondem cedo e poupam o resto.

## Os que já vêm prontos

| Middleware | O que faz |
| --- | --- |
| `UseExceptionHandler` | Transforma erro em resposta educada |
| `UseHttpsRedirection` | Manda quem veio por HTTP para HTTPS |
| `UseStaticFiles` | Entrega arquivos prontos, como imagens |
| `UseCors` | Diz quais sites podem chamar a API |
| `UseAuthentication` | Descobre quem está pedindo |
| `UseAuthorization` | Decide se a pessoa pode |
| `UseRateLimiter` | Segura quem pede demais |

## Use, Map e Run

| Método | Faz |
| --- | --- |
| `app.Use(...)` | Põe uma etapa na fila |
| `app.Map("/admin", ...)` | Abre um corredor separado para um endereço |
| `app.UseWhen(condição, ...)` | Faz um desvio que volta ao corredor principal |
| `app.Run(delegado)` | Última mesa: nada vem depois |
| `app.Run()` | Sem nada entre parênteses, é outra coisa: liga o servidor |

> [!nao] Mexer na resposta tarde demais
>
> Depois que o corpo começa a sair, os cabeçalhos já foram. Tentar mudá-los na volta dá o erro "Headers are read-only, response has already started". Mude antes do `next`, ou registre com `http.Response.OnStarting`.

> [!atencao] Middleware ou filtro?
>
> Middleware vale para **tudo** e não sabe qual função vai atender. Quando a regra é de alguns endereços e precisa ver os parâmetros, prefira um [filtro de endpoint](/conceitos/filtros-de-endpoint-no-aspnet).
