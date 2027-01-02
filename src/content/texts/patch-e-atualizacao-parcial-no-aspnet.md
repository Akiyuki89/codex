> [!definicao]
>
> **PATCH** muda **uma parte** do recurso. O desafio é saber o que o cliente quis dizer com um campo que não veio: ele quer **apagar** ou **deixar como está**?

> [!analogia] O bilhete de alteração
>
> A Célia manda um bilhete: "troque o telefone para 5555-1234". Ela não escreveu nada sobre o endereço. É óbvio que o endereço **continua**. Mas, se ela escrever "endereço: (nada)", ela quer que **apague**. Um formulário com todos os campos em branco não deixa ver a diferença.

```animacao
bilhete-de-alteracao-cs
```

## O problema do DTO comum

```csharp trecho
record Mudanca(string? Telefone, string? Endereco);
```

Os JSON `{"telefone":"5555"}` e `{"telefone":"5555","endereco":null}` viram **o mesmo objeto**: `Endereco` nulo nos dois. A intenção se perdeu.

## Merge Patch: olhar o que veio

O jeito mais natural é mandar um JSON só com o que muda. Para enxergar a ausência, um tipo pequeno guarda se o campo **veio**:

```csharp Program.cs
using System.Text.Json;
using System.Text.Json.Serialization;

var app = WebApplication.Create(args);
var cliente = new Cliente("Célia", "5555-0000", "Rua das Flores, 12");

app.MapPatch("/clientes/1", (MudancaCliente m) =>
{
    if (m.Telefone is { Veio: true, Valor: null })
        return Results.Problem("O telefone não pode ficar vazio.", statusCode: 400);

    cliente = cliente with
    {
        Telefone = m.Telefone.Veio ? m.Telefone.Valor! : cliente.Telefone,
        Endereco = m.Endereco.Veio ? m.Endereco.Valor : cliente.Endereco,
    };
    return Results.Ok(cliente);
});

app.Run();

record Cliente(string Nome, string Telefone, string? Endereco);

class MudancaCliente
{
    public Campo<string?> Telefone { get; set; }
    public Campo<string?> Endereco { get; set; }
}

[JsonConverter(typeof(CampoConversor))]
readonly record struct Campo<T>(bool Veio, T Valor);

class CampoConversor : JsonConverter<Campo<string?>>
{
    public override bool HandleNull => true;   // queremos saber do null também

    public override Campo<string?> Read(ref Utf8JsonReader leitor, Type tipo, JsonSerializerOptions o) =>
        new(true, leitor.GetString());

    public override void Write(Utf8JsonWriter w, Campo<string?> campo, JsonSerializerOptions o) =>
        w.WriteStringValue(campo.Valor);
}
```

```bash
mudar() { curl -s -w " [%{http_code}]\n" -X PATCH localhost:5000/clientes/1 -H "Content-Type: application/json" -d "$1"; }

mudar '{"telefone":"5555-1234"}'
mudar '{"endereco":null}'
mudar '{"telefone":null}'
```

```text saída
{"nome":"Célia","telefone":"5555-1234","endereco":"Rua das Flores, 12"} [200]
{"nome":"Célia","telefone":"5555-1234","endereco":null} [200]
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"Bad Request","status":400,"detail":"O telefone não pode ficar vazio."} [400]
```

No primeiro, o endereço ficou. No segundo, foi apagado. O conversor só é chamado para campos **presentes** no JSON. Os ausentes ficam com o padrão, `Veio = false`.

## JSON Patch: uma lista de instruções

Há um segundo formato, com operações explícitas:

```json
[
  { "op": "replace", "path": "/telefone", "value": "5555-1234" },
  { "op": "remove", "path": "/endereco" }
]
```

O pacote `Microsoft.AspNetCore.JsonPatch.SystemTextJson` lê e aplica essas operações. Ele ajuda em documentos grandes, com listas dentro. Aplique **em um DTO**, e nunca direto na entidade: o cliente escolhe o caminho, e escolheria `/desconto`.

## Talvez você não precise de PATCH

```ramos
O que a pessoa está fazendo?
Editando um formulário inteiro -> PUT com todos os campos
Uma ação com nome, como cancelar -> POST em um sub-recurso
Mudando um campo solto, entre muitos -> PATCH
```

`POST /pedidos/7/cancelamento` diz muito mais do que `PATCH {"situacao":"cancelado"}`, e permite ter a regra, a permissão e o log daquela ação.

> [!nao] Listas dentro do objeto
>
> No *merge patch*, uma lista é trocada **inteira**. Não dá para dizer "acrescente este item". Para isso, dê um endereço à lista: `POST /clientes/1/telefones`.

> [!atencao] Junte com ETag
>
> Quem muda só um campo também pode atropelar o outro. Um `PATCH` que calcula algo a partir do valor antigo merece um [If-Match](/conceitos/etag-e-concorrencia-em-http-com-aspnet).
