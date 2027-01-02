> [!definicao]
>
> No HTTP comum, o navegador pergunta e o servidor responde. Com **SignalR**, o servidor **avisa quando quiser**: "seu pedido ficou pronto". A conexão fica aberta, e os dois lados chamam **métodos** um do outro.

> [!analogia] O pager da lanchonete
>
> Sem ele, você vai ao balcão a cada dois minutos: "já está pronto?". Cansa você e cansa o balcão. Com o **pager**, você senta. Quando o lanche sai, ele **vibra**. A atendente chama só o **seu**, e não a lanchonete toda. Se você se afastar e perder o sinal, ele reconecta ao voltar.

```animacao
pager-da-lanchonete-cs
```

## A central e quem ouve

```csharp Program.cs
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

if (args is ["cliente", var nome, var pedido, var endereco])
{
    await using var conexao = new HubConnectionBuilder().WithUrl($"{endereco}/avisos").WithAutomaticReconnect().Build();
    conexao.On<int, string>("Mudou", (id, situacao) => Console.WriteLine($"{nome} ouviu: pedido {id} {situacao}"));
    await conexao.StartAsync();
    await conexao.InvokeAsync("Acompanhar", int.Parse(pedido));
    await Task.Delay(2500);
    return;
}

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR();
var app = builder.Build();

app.MapHub<Avisos>("/avisos");
app.MapPost("/pedidos/{id:int}/{situacao}", async (int id, string situacao, IHubContext<Avisos, IQuemOuve> avisos) =>
{
    await avisos.Clients.Group($"pedido-{id}").Mudou(id, situacao);   // de qualquer lugar da API
    return Results.NoContent();
});
app.Run();

public interface IQuemOuve { Task Mudou(int id, string situacao); }   // os métodos que existem do outro lado

public class Avisos : Hub<IQuemOuve>
{
    public Task Acompanhar(int id) => Groups.AddToGroupAsync(Context.ConnectionId, $"pedido-{id}");
}
```

```bash
dotnet run -- cliente Ana 7 http://localhost:5000 &
dotnet run -- cliente Davi 8 http://localhost:5000 &
sleep 4                                                   # dá tempo de os dois entrarem
curl -s -X POST localhost:5000/pedidos/7/lavando
curl -s -X POST localhost:5000/pedidos/7/pronto
wait
```

```text saída
Ana ouviu: pedido 7 lavando
Ana ouviu: pedido 7 pronto
(Davi não ouviu nada)
```

O Davi acompanha o pedido 8, e por isso ficou em silêncio. O **grupo** separou os dois.

## No navegador

```js trecho, com o pacote @microsoft/signalr
const conexao = new signalR.HubConnectionBuilder().withUrl('/avisos').withAutomaticReconnect().build()

conexao.on('Mudou', (id, situacao) => mostrar(id, situacao))
conexao.onreconnected(() => { conexao.invoke('Acompanhar', 7); recarregar() })   // entrou de novo no grupo

await conexao.start()
await conexao.invoke('Acompanhar', 7)
```

A terceira linha é a que todo mundo esquece. Ao reconectar, a conexão é **outra**: os grupos se perderam, e os avisos do intervalo também. Entre de novo e busque o estado atual pela API.

## Para quem mandar

| Destino | Código |
| --- | --- |
| Quem chamou | `Clients.Caller` |
| Um grupo | `Clients.Group("pedido-7")` |
| Uma pessoa, em todas as abas | `Clients.User(id)` |
| Todos | `Clients.All` |

## Segurança

Qualquer um pode chamar `Acompanhar(8)`. Confira no método se aquele pedido é **da pessoa**. O hub aceita `[Authorize]`, e `Context.User` é o mesmo do resto da API.

O navegador não consegue mandar o cabeçalho `Authorization` em um WebSocket. Com token, o SignalR o envia **na URL**. Cuide para que ela não apareça nos logs. Com cookie, nada muda.

## Várias cópias da API

A Ana está ligada à cópia 1, e o pedido mudou na cópia 2. A 2 não conhece a Ana. Duas saídas:

- um **Redis** no meio, com `AddStackExchangeRedis`, que repassa a todas;
- o **Azure SignalR Service**, que segura as conexões por você.

E o balanceador precisa mandar o mesmo cliente sempre para a **mesma** cópia, a menos que se use só WebSocket.

## SignalR, WebSocket ou SSE?

```ramos
Quem precisa falar?
Só o servidor, para avisar -> SSE: embutido no .NET 10, e mais leve
Os dois, com grupos e reconexão -> SignalR
Os dois, com um formato que não é seu -> WebSocket puro
```

> [!nao] Aviso não é registro
>
> Uma mensagem do SignalR que ninguém ouviu **some**. Grave a situação no banco primeiro e avise depois. O aviso diz "olhe de novo", e a verdade mora no banco.

> [!atencao] Conexão ocupa memória
>
> Dez mil pessoas com a aba aberta são dez mil conexões, mesmo paradas. Meça o limite antes do dia da promoção.
