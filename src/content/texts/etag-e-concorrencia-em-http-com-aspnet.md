> [!definicao]
>
> **ETag** é um cabeçalho com a "impressão digital" da versão atual de um recurso. Com ele, o cliente pergunta "mudou desde a última vez?" e também diz "só grave se ainda estiver assim".

> [!analogia] Duas pessoas, um caderno
>
> Rute e Jonas tiram cópia da mesma página do caderno. Os dois corrigem em casa. Jonas volta e passa a dele a limpo. Depois vem a Rute e passa a dela **por cima**: o trabalho do Jonas sumiu, e ninguém viu. Se cada página tivesse um carimbo de versão, a Rute ouviria: "a sua cópia é da versão 1, e o caderno está na 2. Olhe antes de gravar".

```animacao
duas-pessoas-um-caderno-cs
```

## Os dois usos no mesmo endereço

```csharp Program.cs
var app = WebApplication.Create(args);
var ficha = new Ficha("Célia", "sem amaciante", Versao: 1);
var tranca = new Lock();

app.MapGet("/fichas/1", (HttpRequest pedido, HttpResponse resposta) =>
{
    var atual = ficha;
    var etag = $"\"{atual.Versao}\"";
    resposta.Headers.ETag = etag;

    return pedido.Headers.IfNoneMatch == etag
        ? Results.StatusCode(304)
        : Results.Ok(new { atual.Cliente, atual.Observacao });
});

app.MapPut("/fichas/1", (NovaObservacao nova, HttpRequest pedido) =>
{
    if (pedido.Headers.IfMatch.Count == 0)
        return Results.Problem("Diga qual versão você leu, em If-Match.", statusCode: 428);

    lock (tranca)
    {
        if (pedido.Headers.IfMatch != $"\"{ficha.Versao}\"")
            return Results.Problem("A ficha mudou desde que você a leu.", statusCode: 412);

        ficha = ficha with { Observacao = nova.Texto, Versao = ficha.Versao + 1 };
        return Results.NoContent();
    }
});

app.Run();

record Ficha(string Cliente, string Observacao, int Versao);
record NovaObservacao(string Texto);
```

Primeiro, a economia. Na segunda leitura, o cliente mostra o carimbo que já tem:

```bash
url=localhost:5000/fichas/1
curl -si $url | grep -E "ETag|{"
curl -s -o /dev/null -w "\nde novo: %{http_code}, %{size_download} bytes\n" $url -H 'If-None-Match: "1"'
```

```text saída
ETag: "1"
{"cliente":"Célia","observacao":"sem amaciante"}

de novo: 304, 0 bytes
```

`304` quer dizer "use a sua cópia". Para uma foto ou uma lista grande, a diferença é enorme.

Agora, a proteção. Jonas e Rute leram a versão 1:

```bash
gravar() { curl -s -w " [%{http_code}]\n" -X PUT localhost:5000/fichas/1 -H "Content-Type: application/json" "$@"; }

gravar -H 'If-Match: "1"' -d '{"texto":"alergia a perfume"}'   # Jonas
gravar -H 'If-Match: "1"' -d '{"texto":"passar a ferro"}'      # Rute
gravar -d '{"texto":"qualquer coisa"}'                         # sem dizer a versão
```

```text saída
 [204]
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.13","title":"Precondition Failed","status":412,"detail":"A ficha mudou desde que você a leu."} [412]
{"title":"Precondition Required","status":428,"detail":"Diga qual versão você leu, em If-Match."} [428]
```

A alergia da Célia foi salva. Sem o carimbo, a Rute teria apagado esse aviso sem saber.

## De onde tirar a versão

| Fonte | Quando |
| --- | --- |
| Coluna de versão do banco | Melhor opção: o [EF Core](/conceitos/concorrencia-otimista-no-ef-core) já a confere ao gravar |
| Data da última mudança | Serve, com cuidado: duas mudanças podem cair no mesmo instante |
| Hash do conteúdo | Quando não há coluna; custa calcular |

Com o banco, a conferência tem de acontecer **dentro da gravação**, e não antes dela. Entre ler e gravar cabe a mudança de outra pessoa.

## E quando dá 412?

O programa relê a ficha, mostra as duas versões e pergunta. Tentar de novo sozinho com a versão nova seria o mesmo que não ter proteção nenhuma.

> [!nao] As aspas fazem parte
>
> O valor é `"1"`, com aspas duplas dentro do cabeçalho. Sem elas, clientes e proxies podem ignorar. Um `W/` na frente marca a versão "fraca", que não serve para `If-Match`.

> [!atencao] 428 é um convite
>
> Exigir `If-Match` e responder 428 quando falta obriga quem integra a pensar na concorrência no primeiro dia, e não depois do primeiro dado perdido.
