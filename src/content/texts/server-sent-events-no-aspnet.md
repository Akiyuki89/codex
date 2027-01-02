> [!definicao]
>
> **Server-Sent Events** (SSE, eventos enviados pelo servidor) é uma resposta HTTP que **não acaba**. O servidor deixa a conexão aberta e vai mandando uma novidade de cada vez. Serve para andamento, avisos e texto que aparece aos poucos.

> [!analogia] O rádio da lavanderia
>
> Ligar de cinco em cinco minutos perguntando "já acabou?" cansa todo mundo. Em vez disso, a Rute liga o **rádio**: quem estiver ouvindo escuta "pedido 7, enxaguando", "pedido 7, secando", "pedido 7, pronto". Quem ouve não responde pelo rádio. Se quiser falar, telefona.

```animacao
radio-da-lavanderia-cs
```

## Transmitir

Um método com `yield return` produz os eventos, e o ASP.NET cuida do resto:

```csharp Program.cs
using System.Net.ServerSentEvents;
using System.Runtime.CompilerServices;

var app = WebApplication.Create(args);

app.MapGet("/pedidos/{id:int}/andamento", (int id, CancellationToken cancelar) =>
    TypedResults.ServerSentEvents(Andamento(id, cancelar)));

app.Run();

static async IAsyncEnumerable<SseItem<Etapa>> Andamento(
    int id, [EnumeratorCancellation] CancellationToken cancelar)
{
    string[] etapas = ["lavando", "enxaguando", "secando", "pronto"];

    for (var i = 0; i < etapas.Length; i++)
    {
        yield return new SseItem<Etapa>(new(id, etapas[i]), eventType: "etapa") { EventId = $"{i + 1}" };
        await Task.Delay(200, cancelar);
    }
}

record Etapa(int Pedido, string Situacao);
```

```bash
curl -sN localhost:5000/pedidos/7/andamento
```

```text saída
event: etapa
data: {"pedido":7,"situacao":"lavando"}
id: 1

event: etapa
data: {"pedido":7,"situacao":"enxaguando"}
id: 2

event: etapa
data: {"pedido":7,"situacao":"secando"}
id: 3

event: etapa
data: {"pedido":7,"situacao":"pronto"}
id: 4
```

O formato é texto puro: cada evento tem tipo, dado e número, e uma linha em branco separa um do outro. O `-N` do `curl` mostra na hora, sem esperar juntar.

## Ouvir no navegador

```js trecho
const radio = new EventSource('/pedidos/7/andamento')

radio.addEventListener('etapa', (evento) => {
  const { situacao } = JSON.parse(evento.data)
  document.querySelector('#situacao').textContent = situacao
  if (situacao === 'pronto') radio.close()
})
```

Sem o `close()`, o navegador entende que a conexão caiu e **liga de novo** em poucos segundos. Ao voltar, ele manda o cabeçalho `Last-Event-ID` com o número do último evento. Se você olhar esse número, pode continuar de onde parou, em vez de recomeçar.

## SSE, WebSocket ou perguntar sempre?

| | Perguntar sempre | SSE | WebSocket e SignalR |
| --- | --- | --- | --- |
| Direção | Cliente pergunta | Servidor conta | Os dois falam |
| Protocolo | HTTP comum | HTTP comum | Outro protocolo |
| Reconexão | Não se aplica | O navegador faz | O SignalR faz |
| Bom para | Novidade rara | Andamento, avisos, texto de IA | Chat, jogo, edição em conjunto |

As respostas de inteligência artificial que aparecem palavra por palavra usam quase sempre SSE.

## Cuidados

- **Cancelamento.** Quando a pessoa fecha a aba, o `CancellationToken` avisa. Sem ele, o laço continuaria trabalhando para ninguém.
- **Proxy.** Alguns servidores no caminho guardam a resposta e soltam tudo no fim. No Nginx, desligue o *buffering* nesse endereço.
- **Muita gente ouvindo.** Cada ouvinte é uma conexão aberta. Espera assíncrona ocupa pouco, e mesmo assim há um limite.

> [!nao] EventSource não manda cabeçalho
>
> No navegador, o `EventSource` não aceita `Authorization`. Use cookie ou leia o fluxo com `fetch`. Não ponha o token no endereço, porque ele fica nos logs.

> [!atencao] O evento tem de nascer em algum lugar
>
> Aqui o método inventa as etapas. Na vida real ele espera por novidades em um [channel](/conceitos/channels-a-esteira-entre-tarefas-no-dotnet) ou em um aviso do Redis. Evite consultar o banco a cada segundo para cada ouvinte.
