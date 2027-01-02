> [!definicao]
>
> **HTTP** é o combinado que navegadores, aplicativos e servidores usam para conversar. Um lado manda um **pedido** (*request*), o outro devolve uma **resposta** (*response*). Os dois são textos, com partes em lugares fixos.

> [!analogia] A comanda da lavanderia
>
> Toda roupa entra com uma comanda. No alto, **o que fazer**: lavar, passar, buscar. Depois, **de qual pedido**: número 7. Ao lado, **observações**: cliente com pressa, alergia a amaciante. E, junto, **o pacote de roupas**. Na saída, a Rute carimba a comanda: "pronto", "não achei esse pedido" ou "a máquina quebrou".

```animacao
comanda-da-lavanderia-cs
```

## O que vai

| Parte | Na comanda | Exemplo |
| --- | --- | --- |
| Verbo | O que fazer | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| Caminho | De qual pedido | `/pedidos/7` |
| Consulta (*query*) | Detalhe do pedido | `?urgente=sim` |
| Cabeçalhos | Observações | `Accept: application/json` |
| Corpo | O pacote | `{"cliente":"Célia"}` |

Os verbos dizem a **intenção**: `GET` só olha, `POST` cria, `PUT` troca inteiro, `PATCH` muda um pedaço, `DELETE` remove.

## O que volta

O número da resposta se chama **status**. O primeiro algarismo já conta quase tudo:

| Faixa | Quer dizer | Exemplos |
| --- | --- | --- |
| 2xx | Deu certo | `200` ok, `201` criado, `204` feito, sem nada a mostrar |
| 3xx | Procure em outro lugar | `301` mudou de endereço, `304` não mudou, use a sua cópia |
| 4xx | O problema está no pedido | `400` mal escrito, `401` quem é você?, `403` você não pode, `404` não existe |
| 5xx | O problema está no servidor | `500` quebrou, `503` fora do ar |

Uma frase para guardar: **4xx é culpa de quem pediu, 5xx é culpa de quem atende**.

## Ver a conversa

Este servidor repete tudo o que recebeu. Assim dá para enxergar cada parte:

```csharp Program.cs
var app = WebApplication.Create(args);

app.Map("/{**caminho}", async (HttpContext http) =>
{
    using var leitor = new StreamReader(http.Request.Body);
    var corpo = await leitor.ReadToEndAsync();

    return $"""
        verbo:    {http.Request.Method}
        caminho:  {http.Request.Path}
        consulta: {http.Request.QueryString}
        aceita:   {http.Request.Headers.Accept}
        corpo:    {corpo}

        """;
});

app.Run();
```

```xml Lavanderia.csproj
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
```

Ligue com `dotnet run` e, em outro terminal, faça dois pedidos com o `curl`:

```bash
curl -s "localhost:5000/pedidos/7?urgente=sim" -H "Accept: application/json"
curl -s -X POST localhost:5000/pedidos -d '{"cliente":"Célia","camisas":4}'
```

```text saída
verbo:    GET
caminho:  /pedidos/7
consulta: ?urgente=sim
aceita:   application/json
corpo:    
verbo:    POST
caminho:  /pedidos
consulta: 
aceita:   */*
corpo:    {"cliente":"Célia","camisas":4}
```

`-X` escolhe o verbo, `-H` põe um cabeçalho e `-d` manda um corpo. O `{**caminho}` quer dizer "qualquer endereço".

## Ver a resposta por inteiro

Com `-i`, o `curl` mostra também o status e os cabeçalhos:

```bash
curl -si localhost:5000/oi | head -4
```

```text saída
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8
Date: Fri, 01 Jan 2027 21:23:24 GMT
Server: Kestrel
```

Primeiro vem o status, depois os cabeçalhos, depois o corpo. O `Kestrel` no cabeçalho `Server` é o servidor do ASP.NET se apresentando.

## HttpContext: a comanda em C#

Cada pedido vira um objeto `HttpContext`, com três gavetas que você vai usar muito:

- `http.Request`: o que chegou.
- `http.Response`: o que vai sair.
- `http.User`: quem está pedindo, depois do [login](/conceitos/autenticacao-e-autorizacao-no-aspnet).

No dia a dia você quase não mexe nele. O ASP.NET tira da comanda só o que o seu código pediu, como você verá em [A primeira API](/conceitos/a-primeira-api-no-aspnet).

> [!nao] O servidor não tem memória
>
> Cada pedido chega como se fosse o primeiro. O HTTP não sabe que foi a mesma pessoa há dois segundos. Por isso existem [cookies](/conceitos/cookies-no-aspnet) e [tokens](/conceitos/jwt-no-aspnet): é o cliente mostrando o crachá toda vez.

> [!atencao] GET não muda nada
>
> Navegadores, buscadores e antivírus visitam endereços `GET` por conta própria. Se `GET /pedidos/7/apagar` apaga de verdade, um robô curioso limpa a sua lavanderia. Mudança é com `POST`, `PUT`, `PATCH` ou `DELETE`.
