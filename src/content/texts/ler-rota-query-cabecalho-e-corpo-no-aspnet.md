> [!definicao]
>
> Antes de chamar a sua função, o ASP.NET preenche cada parâmetro com um pedaço do pedido. Essa ligação se chama ***binding***. Ele adivinha a origem pelo **nome** e pelo **tipo**, e você pode dizer de onde quer com um atributo.

> [!analogia] Preencher a ficha para o cliente
>
> O cliente chega falando tudo de uma vez. A atendente separa: o **número do pedido** está na comanda, o **"é urgente"** ele disse em voz alta, o **cartão fidelidade** está na mão, as **roupas** estão na sacola. Ela preenche cada campo da ficha com a fonte certa e só então chama a Rute, com a ficha pronta.

```animacao
ficha-preenchida-cs
```

## As regras do palpite

```ramos
De onde vem o parâmetro?
O nome está na rota, como {id} -> Da rota
É um tipo registrado nos serviços -> Da injeção de dependência
É HttpContext, CancellationToken ou ClaimsPrincipal -> Do próprio pedido
É texto, número, data ou enum -> Da consulta, depois do ?
É uma classe ou record -> Do corpo, em JSON
```

Todas ao mesmo tempo:

```csharp Program.cs
using Microsoft.AspNetCore.Mvc;

var app = WebApplication.Create(args);

app.MapPost("/clientes/{cliente:int}/pedidos", (
    int cliente,                                      // rota
    bool urgente,                                     // consulta
    Entrega? entrega,                                 // consulta, opcional
    [FromHeader(Name = "X-Fidelidade")] string? cartao, // cabeçalho
    NovoPedido pedido) =>                             // corpo
    $"cliente {cliente}, urgente: {urgente}, entrega: {entrega?.ToString() ?? "não"}, " +
    $"cartão: {cartao ?? "nenhum"}, {pedido.Pecas.Length} peças\n");

app.MapGet("/pecas", (string[] tipo) => string.Join(" + ", tipo) + "\n");

app.Run();

record NovoPedido(string[] Pecas);
enum Entrega { Balcao, Casa }
```

```bash
url=localhost:5000/clientes/12/pedidos
json="Content-Type: application/json"

curl -s "$url?urgente=true&entrega=Casa" -H "$json" -H "X-Fidelidade: RT-88" -d '{"pecas":["camisa","calça"]}'
curl -s "$url?urgente=false" -H "$json" -d '{"pecas":["terno"]}'
curl -s "localhost:5000/pecas?tipo=camisa&tipo=meia"
```

```text saída
cliente 12, urgente: True, entrega: Casa, cartão: RT-88, 2 peças
cliente 12, urgente: False, entrega: não, cartão: nenhum, 1 peças
camisa + meia
```

Um vetor de textos recolhe as repetições: `?tipo=camisa&tipo=meia`.

## O que acontece quando falta

`bool urgente` não aceita nulo, então é **obrigatório**. `Entrega?` e `string?` aceitam, então são opcionais. Sem o `urgente`, a sua função nem é chamada:

```bash
curl -s -o /dev/null -w "%{http_code}\n" localhost:5000/clientes/12/pedidos -H "Content-Type: application/json" -d '{"pecas":[]}'
```

```text saída
400
```

Quer um valor quando não vier nada? Use o valor padrão do C#: `(int pagina = 1)`.

## Muitos parâmetros: junte em um

Sete parâmetros deixam a função ilegível. Reúna em um tipo e avise com `[AsParameters]`:

```csharp trecho
app.MapGet("/pedidos", ([AsParameters] Filtro f) => …);

record struct Filtro(
    string? Situacao,
    DateOnly? Desde,
    int Pagina = 1,
    int PorPagina = 20);
```

O endereço continua igual: `/pedidos?situacao=pronto&pagina=2`. Só o código ficou arrumado.

## Um tipo seu na rota

Se o código do pedido é algo como `RT-0088`, ensine o tipo a se ler. O ASP.NET procura um método `TryParse`:

```csharp trecho
public readonly record struct CodigoPedido(int Numero)
{
    public static bool TryParse(string? texto, out CodigoPedido codigo)
    {
        codigo = default;
        if (texto is null || !texto.StartsWith("RT-")) return false;
        if (!int.TryParse(texto.AsSpan(3), out var n)) return false;
        codigo = new(n);
        return true;
    }
}
```

Daí em diante, `(CodigoPedido codigo)` funciona em qualquer endpoint, e um código torto vira 400 sozinho.

> [!nao] Corpo em GET
>
> Um `GET` com corpo é ignorado por muitos servidores e proxies no caminho. Se os filtros não cabem na consulta, crie um `POST /pedidos/busca`.

> [!atencao] A consulta fica registrada
>
> O endereço inteiro, com tudo depois do `?`, aparece no histórico do navegador e nos logs de todos os servidores do caminho. Nunca ponha senha, token ou CPF ali. Lugar de segredo é cabeçalho ou corpo.
