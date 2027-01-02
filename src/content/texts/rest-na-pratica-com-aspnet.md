> [!definicao]
>
> **REST** é um jeito de desenhar APIs em que tudo gira em torno de **recursos**: pedidos, clientes, máquinas. Cada recurso tem um endereço, e os verbos do HTTP dizem o que fazer com ele.

> [!analogia] A estante organizada
>
> Uma estante em que cada coisa tem **lugar e etiqueta**: prateleira "clientes", caixa 12, pasta "pedidos". Quem nunca entrou ali acha o pedido 7 da Célia sem perguntar. A estante bagunçada também guarda tudo, com caixas chamadas "coisasDaCelia2" e "pegarPedidoNovo". Só o dono acha.

```animacao
estante-organizada-cs
```

## Nome é coisa, verbo é ação

| Ruim | Bom | Por quê |
| --- | --- | --- |
| `GET /buscarPedido?id=7` | `GET /pedidos/7` | O verbo já diz "buscar" |
| `POST /criarPedido` | `POST /pedidos` | Criar é pôr na coleção |
| `GET /pedidos/apagar/7` | `DELETE /pedidos/7` | `GET` nunca muda nada |
| `GET /pedidoCliente/12` | `GET /clientes/12/pedidos` | O endereço conta a relação |
| `POST /pedidos/7/mudarParaPronto` | `POST /pedidos/7/conclusao` | A ação vira uma coisa |

## A tabela completa de um recurso

| Pedido | Faz | Responde |
| --- | --- | --- |
| `GET /pedidos` | Lista, em páginas | 200 |
| `GET /pedidos/7` | Um | 200 ou 404 |
| `POST /pedidos` | Cria | 201 e `Location` |
| `PUT /pedidos/7` | Troca inteiro | 200 ou 204 |
| `PATCH /pedidos/7` | Muda uma parte | 200 ou 204 |
| `DELETE /pedidos/7` | Remove | 204 |

## Ações que não são "criar, ler, mudar, apagar"

Entregar um pedido muda a situação, avisa o cliente e emite recibo. Não é um simples `PATCH`. Duas saídas honestas:

- **Sub-recurso**: `POST /pedidos/7/entrega`. Você está criando uma entrega, e mais tarde pode consultá-la com `GET`.
- **Verbo no fim**: `POST /pedidos/7/entregar`. Não é REST puro, mas todo mundo entende.

Escolha uma e use sempre a mesma.

## Trabalho demorado

Gerar o relatório do ano leva três minutos. Não deixe o cliente pendurado. Responda **202 Accepted** com o endereço onde acompanhar:

```csharp Program.cs
using System.Collections.Concurrent;

var app = WebApplication.Create(args);
var relatorios = new ConcurrentDictionary<Guid, string>();

app.MapPost("/relatorios", () =>
{
    var id = Guid.CreateVersion7();
    relatorios[id] = "fazendo";
    _ = Task.Delay(300).ContinueWith(_ => relatorios[id] = "pronto");
    return Results.Accepted($"/relatorios/{id}", new { situacao = "fazendo" });
});

app.MapGet("/relatorios/{id:guid}", (Guid id) =>
    relatorios.TryGetValue(id, out var s) ? Results.Ok(new { situacao = s }) : Results.NotFound());

app.Run();
```

```bash
onde=$(curl -si -X POST localhost:5000/relatorios | tr -d '\r' | awk '/^Location/{print $2}')
curl -s localhost:5000$onde; echo
sleep 0.5
curl -s localhost:5000$onde
```

```text saída
{"situacao":"fazendo"}
{"situacao":"pronto"}
```

O `Task.Delay` faz as vezes do trabalho. Em produção, a tarefa vai para uma [fila](/conceitos/fila-em-memoria-com-channels-no-aspnet), para não sumir se o servidor reiniciar.

## Combinados que poupam reunião

- Endereços em minúsculas, com hífen: `/ordens-de-servico`.
- Coleção sempre no plural.
- No máximo um nível de aninhamento: `/clientes/12/pedidos`, e dali em diante `/pedidos/7`.
- Datas em ano-mês-dia, com fuso: `2027-01-12T14:30:00-03:00`.
- Todo erro no mesmo formato, o [Problem Details](/conceitos/problem-details-no-aspnet).

> [!nao] Espelhar o banco
>
> Uma API que expõe cada tabela como um endereço obriga o cliente a fazer seis pedidos para montar uma tela, e quebra quando a tabela muda. Desenhe a partir do que **quem usa** precisa.

> [!atencao] Links dentro da resposta
>
> O REST do livro manda incluir no JSON os próximos passos possíveis (HATEOAS). Na prática, poucas APIs fazem. Conheça o nome para entrevistas, e use só se alguém for de fato ler os links.
