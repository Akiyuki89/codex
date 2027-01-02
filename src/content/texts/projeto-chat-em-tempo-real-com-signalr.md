> [!definicao]
>
> Um **chat** é o projeto clássico para aprender **tempo real**: a mensagem aparece na tela do outro sem ele apertar nada. Com [SignalR](/conceitos/signalr-no-aspnet), o transporte está pronto. O trabalho é nas regras: salas, histórico e quem está presente.

> [!analogia] O mural da república
>
> Alguém grita na sala, e quem está ali **ouve na hora**. Quem chega depois não ouviu nada. Por isso há um **mural**: escreve-se primeiro no mural, e depois se grita. Quem acordou tarde lê as últimas dez, e entra na conversa.

```animacao
mural-e-grito-cs
```

## O servidor e dois clientes

Um programa só, com os dois lados, para você ver a conversa no terminal:

```csharp Program.cs
using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddSignalR(o => o.MaximumReceiveMessageSize = 4_000);
builder.Services.AddSingleton<Mural>();
var app = builder.Build();
app.MapHub<Chat>("/chat");
await app.StartAsync();

var endereco = app.Urls.First() + "/chat";
await using var ana = await EntrarAsync("ana");
await ana.InvokeAsync("Dizer", "sala-1", "a máquina 3 quebrou");
await ana.InvokeAsync("Dizer", "sala-1", "alguém tem o telefone do técnico?");
await Task.Delay(100);

Console.WriteLine("--- davi chega depois");
await using var davi = await EntrarAsync("davi");
await davi.InvokeAsync("Dizer", "sala-1", "tenho, já liguei");
await Task.Delay(100);

Console.WriteLine("--- davi sai");
await davi.StopAsync();
await Task.Delay(200);
await app.StopAsync();

async Task<HubConnection> EntrarAsync(string nome)
{
    var c = new HubConnectionBuilder().WithUrl($"{endereco}?nome={nome}").WithAutomaticReconnect().Build();
    c.On<Mensagem>("Chegou", m => Console.WriteLine($"  [tela de {nome}] {m.Quem}: {m.Texto}"));
    c.On<string[]>("Presentes", p => Console.WriteLine($"  [tela de {nome}] na sala: {string.Join(", ", p)}"));
    await c.StartAsync();
    foreach (var m in await c.InvokeAsync<Mensagem[]>("Entrar", "sala-1")) Console.WriteLine($"  [tela de {nome}] (antes) {m.Quem}: {m.Texto}");
    return c;
}

record Mensagem(string Quem, string Texto, DateTime Quando);

class Mural                                                // na vida real, uma tabela
{
    readonly ConcurrentQueue<Mensagem> mensagens = new();
    public readonly ConcurrentDictionary<string, string> Presentes = new();
    public void Guardar(Mensagem m) { mensagens.Enqueue(m); while (mensagens.Count > 50) mensagens.TryDequeue(out _); }
    public Mensagem[] Ultimas() => [.. mensagens.TakeLast(10)];
    public string[] Nomes() => [.. Presentes.Values.Distinct().Order()];
}

class Chat(Mural mural) : Hub
{
    string Nome => Context.GetHttpContext()!.Request.Query["nome"]!;      // na vida real, do login

    public async Task<Mensagem[]> Entrar(string sala)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, sala);
        mural.Presentes[Context.ConnectionId] = Nome;
        await Clients.Group(sala).SendAsync("Presentes", mural.Nomes());
        return mural.Ultimas();
    }

    public async Task Dizer(string sala, string texto)
    {
        if (string.IsNullOrWhiteSpace(texto) || texto.Length > 500) throw new HubException("mensagem vazia ou longa demais");
        var m = new Mensagem(Nome, texto, DateTime.UtcNow);
        mural.Guardar(m);                                                  // primeiro o mural
        await Clients.Group(sala).SendAsync("Chegou", m);                  // depois o grito
    }

    public override async Task OnDisconnectedAsync(Exception? erro)
    {
        mural.Presentes.TryRemove(Context.ConnectionId, out _);
        await Clients.All.SendAsync("Presentes", mural.Nomes());
    }
}
```

```bash
dotnet run
```

```text saída
  [tela de ana] na sala: ana
  [tela de ana] ana: a máquina 3 quebrou
  [tela de ana] ana: alguém tem o telefone do técnico?
--- davi chega depois
  [tela de ana] na sala: ana, davi
  [tela de davi] na sala: ana, davi
  [tela de davi] (antes) ana: a máquina 3 quebrou
  [tela de davi] (antes) ana: alguém tem o telefone do técnico?
  [tela de ana] davi: tenho, já liguei
  [tela de davi] davi: tenho, já liguei
--- davi sai
  [tela de ana] na sala: ana
```

Davi chegou depois e recebeu as duas mensagens antigas. E a tela da Ana soube que ele entrou, e que saiu, sem perguntar nada.

## A tela de verdade

```js trecho
const chat = new signalR.HubConnectionBuilder().withUrl('/chat').withAutomaticReconnect().build()

chat.on('Chegou', (m) => {
  const li = document.createElement('li')
  li.textContent = `${m.quem}: ${m.texto}`          // textContent, e nunca innerHTML
  lista.append(li)
})
await chat.start()
```

Com `innerHTML`, uma mensagem com código dentro **rodaria** no navegador de todos da sala.

## O que complica na vida real

| Problema | Saída |
| --- | --- |
| Uma pessoa, três abas | Presença por **conexão**, e mostre nomes sem repetir |
| A rede caiu por dez segundos | Ao voltar, peça o que veio depois da última que você tem |
| Duas cópias da API | Redis ligando as duas |
| Entrar em sala alheia | Confira a permissão **dentro** do `Entrar` e do `Dizer` |
| Alguém manda mil por minuto | Um limite por pessoa |

O terceiro engana: tudo funciona na sua máquina, e em produção metade da sala não ouve a outra.

## "Digitando…"

Mande no máximo um aviso **a cada dois segundos**, e apague da tela depois de três sem notícia. Nada disso vai para o banco.

## Agora é com você

- Salas privadas, com convite.
- Mostrar "visto".
- Imagens, com o arquivo em outro lugar, e só o endereço na mensagem.
- Busca nas mensagens antigas.

> [!nao] Chat ou aviso?
>
> Muitas vezes, o pedido é só "a tela precisa se atualizar sozinha". Para isso, um fluxo de [eventos do servidor](/conceitos/server-sent-events-no-aspnet) é menor que um chat inteiro.

> [!atencao] Guarde com regra
>
> Conversa é dado pessoal. Decida por quanto tempo guarda, quem pode ler e como apagar quando a pessoa pedir.
