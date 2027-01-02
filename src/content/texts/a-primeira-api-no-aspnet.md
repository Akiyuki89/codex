> [!definicao]
>
> Uma **API** é uma porta do seu programa feita para **outros programas**. Em vez de uma página bonita, ela devolve dados, quase sempre em **JSON**, um texto com nomes e valores que qualquer linguagem entende.

> [!analogia] O guichê dos fundos
>
> A frente da lavanderia é para gente: tem sofá e cafezinho. Nos fundos há um **guichê para os entregadores**. Ninguém quer sofá ali. O entregador diz "pedido 7", o guichê responde com uma etiqueta padronizada, e pronto. A API é o guichê dos entregadores.

```animacao
guiche-dos-fundos-cs
```

## O projeto

```bash
dotnet new web -n Lavanderia
cd Lavanderia
```

Troque o `Program.cs` por este:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var pedidos = new List<Pedido>
{
    new(1, "Célia", 4, "lavando"),
    new(2, "Otávio", 1, "pronto"),
};

app.MapGet("/pedidos", () => pedidos);

app.MapGet("/pedidos/{id}", (int id) =>
    pedidos.Find(p => p.Id == id) is { } pedido
        ? Results.Ok(pedido)
        : Results.NotFound());

app.MapPost("/pedidos", (NovoPedido novo) =>
{
    var pedido = new Pedido(pedidos.Count + 1, novo.Cliente, novo.Pecas, "recebido");
    pedidos.Add(pedido);
    return Results.Created($"/pedidos/{pedido.Id}", pedido);
});

app.Run();

record Pedido(int Id, string Cliente, int Pecas, string Situacao);
record NovoPedido(string Cliente, int Pecas);
```

Rode com `dotnet run`. O terminal mostra o endereço, algo como `http://localhost:5000`. O número da porta pode ser outro: ele fica em `Properties/launchSettings.json`.

## Testar

Listar todos:

```bash
curl -s localhost:5000/pedidos
```

```json resposta
[{"id":1,"cliente":"Célia","pecas":4,"situacao":"lavando"},{"id":2,"cliente":"Otávio","pecas":1,"situacao":"pronto"}]
```

Criar um, e depois buscar por ele:

```bash
curl -si -X POST localhost:5000/pedidos -H "Content-Type: application/json" -d '{"cliente":"Jonas","pecas":7}' | grep -v -i "date\|server\|transfer"
echo; echo ---
curl -s localhost:5000/pedidos/3
```

```text saída
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Location: /pedidos/3

{"id":3,"cliente":"Jonas","pecas":7,"situacao":"recebido"}

---
{"id":3,"cliente":"Jonas","pecas":7,"situacao":"recebido"}
```

Repare em três coisas: o status `201 Created`, o cabeçalho `Location` dizendo onde o novo pedido mora, e o JSON da etiqueta pronta.

E um que não existe:

```bash
curl -s -o /dev/null -w "%{http_code}\n" localhost:5000/pedidos/99
```

```text saída
404
```

## Linha por linha

| Trecho | O que faz |
| --- | --- |
| `CreateBuilder(args)` | Abre a caixa de peças: configuração, logs, serviços |
| `builder.Build()` | Monta o servidor com as peças escolhidas |
| `MapGet("/pedidos", …)` | Quando alguém fizer `GET /pedidos`, rode este código |
| `{id}` | Um buraco no endereço; o valor cai no parâmetro `id` |
| `(NovoPedido novo)` | O JSON do corpo vira um objeto C# |
| `Results.NotFound()` | Resposta 404 |
| `app.Run()` | Abre a porta e espera. Nada depois desta linha roda até desligar |

Você nunca escreveu "transforme em JSON" nem "leia o número do endereço". O ASP.NET olha os **tipos dos parâmetros** e descobre de onde tirar cada um.

## O que falta para ser de verdade

Esta API tem quatro buracos de propósito, e cada um tem o seu módulo:

- [ ] Os pedidos somem ao reiniciar: falta um [banco de dados](/conceitos/o-que-e-um-orm-e-o-que-e-o-ef-core).
- [ ] Aceita `pecas: -3`: falta [validação](/conceitos/validacao-embutida-nas-minimal-apis-no-aspnet).
- [ ] Qualquer pessoa cria pedidos: falta [login](/conceitos/autenticacao-e-autorizacao-no-aspnet).
- [ ] Duas pessoas ao mesmo tempo podem ganhar o mesmo número: uma `List` comum não aguenta [vários atendimentos juntos](/conceitos/condicao-de-corrida-em-csharp).

> [!nao] 415 na hora de criar
>
> Se o `POST` devolver `415 Unsupported Media Type`, faltou o cabeçalho `Content-Type: application/json`. Sem ele, o servidor não sabe que o corpo é JSON.

> [!atencao] Mudou o código, nada mudou?
>
> O servidor ligado continua com a versão antiga. Pare com Ctrl+C e rode de novo, ou use `dotnet watch`, que reinicia sozinho a cada mudança salva.
