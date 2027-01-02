> [!definicao]
>
> **WebSocket** é uma conexão que fica **aberta** e em que os dois lados falam quando quiserem. Ela nasce de um pedido HTTP que pede para "mudar de assunto". É a peça crua que o SignalR usa por baixo.

> [!analogia] A ligação que fica na linha
>
> Por carta, cada assunto é um envelope, com endereço e selo. Por **telefone**, você disca uma vez, e depois os dois falam à vontade, até interrompendo. Ninguém diz o endereço a cada frase. Mas é preciso saber quando o outro **desligou**: silêncio pode ser respeito, ou pode ser a linha caída.

```animacao
ligacao-na-linha-cs
```

## Atender a ligação

```csharp Program.cs
using System.Net.WebSockets;
using System.Text;

if (args is ["cliente", var endereco])
{
    using var linha = new ClientWebSocket();
    await linha.ConnectAsync(new Uri(endereco), CancellationToken.None);
    foreach (var fala in new[] { "onde está o pedido 7?", new string('a', 5000) })
    {
        await linha.SendAsync(Encoding.UTF8.GetBytes(fala), WebSocketMessageType.Text, endOfMessage: true, CancellationToken.None);
        Console.WriteLine($"resposta: {await Linha.OuvirAsync(linha, CancellationToken.None)}");
    }
    await linha.CloseAsync(WebSocketCloseStatus.NormalClosure, "obrigado", CancellationToken.None);
    Console.WriteLine($"desligou: {linha.CloseStatus}");
    return;
}

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
var app = builder.Build();
app.UseWebSockets(new WebSocketOptions { KeepAliveInterval = TimeSpan.FromSeconds(30), KeepAliveTimeout = TimeSpan.FromSeconds(20) });

app.Map("/linha", async (HttpContext http) =>
{
    if (!http.WebSockets.IsWebSocketRequest) { http.Response.StatusCode = 400; return; }
    using var linha = await http.WebSockets.AcceptWebSocketAsync();

    while (await Linha.OuvirAsync(linha, http.RequestAborted) is { } fala)   // enquanto não desligar
        await linha.SendAsync(Encoding.UTF8.GetBytes($"ouvi {fala.Length} letras"), WebSocketMessageType.Text, true, http.RequestAborted);

    await linha.CloseAsync(WebSocketCloseStatus.NormalClosure, null, CancellationToken.None);
});
app.Run();

static class Linha
{
    const int Maximo = 64 * 1024;

    public static async Task<string?> OuvirAsync(WebSocket linha, CancellationToken cancelar)
    {
        var pedaco = new byte[1024];
        using var inteira = new MemoryStream();
        while (true)
        {
            var r = await linha.ReceiveAsync(pedaco, cancelar);
            if (r.MessageType == WebSocketMessageType.Close) return null;
            inteira.Write(pedaco, 0, r.Count);
            if (inteira.Length > Maximo) throw new InvalidDataException("mensagem grande demais");
            if (r.EndOfMessage) return Encoding.UTF8.GetString(inteira.ToArray());   // só agora está completa
        }
    }
}
```

```bash
dotnet run -- cliente ws://localhost:5000/linha
curl -s -o /dev/null -w "sem WebSocket: %{http_code}\n" localhost:5000/linha
```

```text saída
resposta: ouvi 21 letras
resposta: ouvi 5000 letras
desligou: NormalClosure
sem WebSocket: 400
```

A segunda mensagem tem 5000 letras, e o pedaço de leitura, 1024. Sem o laço até o `EndOfMessage`, o servidor leria só o começo e acharia que era tudo. É o erro **mais comum** com WebSocket.

## As regras

| Regra | Se esquecer |
| --- | --- |
| Uma leitura e **uma** escrita por vez | Exceção quando dois avisos saem juntos |
| O método não pode terminar | A conexão fecha com ele |
| Ter tamanho máximo | Uma mensagem gigante ocupa a memória toda |
| Conferir a origem | Outro site abre conexões com o cookie da pessoa |

Para vários remetentes, ponha um [`Channel`](/conceitos/fila-em-memoria-com-channels-no-aspnet) por conexão e uma tarefa só que escreve.

A última regra importa porque o CORS **não vale** para WebSocket. Liste os sites permitidos em `WebSocketOptions.AllowedOrigins`.

## A linha caída

O celular entrou no túnel. Ninguém mandou "desliguei". O servidor mandaria mensagens ao vazio por minutos. O `KeepAliveInterval` manda um toque de tempos em tempos, e o `KeepAliveTimeout` desiste se não houver resposta.

Atrás de um Nginx, ele também precisa saber que a conexão é longa: cabeçalhos `Upgrade` e `Connection`, e um prazo maior.

## Quando usar este, e não o SignalR

- O outro lado já fala um protocolo **próprio**: um equipamento, uma bolsa de valores, um jogo.
- Você precisa de cada byte, em binário.

Nos outros casos, o que você acabaria escrevendo, com grupos, reconexão e formato de mensagens, **já é** o SignalR.

> [!nao] Só avisar?
>
> Se apenas o servidor fala, o .NET 10 tem `TypedResults.ServerSentEvents`, que usa HTTP comum, e o navegador reconecta sozinho.

> [!atencao] Publicar derruba todos
>
> Cada nova versão fecha todas as linhas ao mesmo tempo, e todos religam juntos. Peça ao cliente que espere um tempo **sorteado** antes de voltar.
