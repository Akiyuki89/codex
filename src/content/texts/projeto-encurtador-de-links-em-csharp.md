> [!definicao]
>
> Um **encurtador** recebe um endereço enorme e devolve um pequeno. Quem abre o pequeno é **levado** ao grande. Parece um brinquedo, e ensina quatro coisas sérias: gerar códigos únicos, redirecionar, contar sem atrapalhar e se proteger de abuso.

> [!analogia] O guarda-volumes
>
> Você entrega a mala e recebe uma **ficha** com um número. A mala não está na ficha: a ficha só diz **onde procurar**. Duas malas com a mesma ficha seria um desastre, e por isso quem garante é o **armário**: cada porta aceita uma só.

```animacao
guarda-volumes-cs
```

## O código

Com letras e números, são 62 sinais. Cinco deles dão 916 milhões de combinações.

```csharp Program.cs
using System.Security.Cryptography;
using Npgsql;

const string Sinais = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

var builder = WebApplication.CreateBuilder(args);
builder.Logging.SetMinimumLevel(LogLevel.Warning);
builder.Services.AddNpgsqlDataSource(builder.Configuration.GetConnectionString("Lavanderia")!);
var app = builder.Build();

await using (var c = app.Services.GetRequiredService<NpgsqlDataSource>().CreateCommand(
    "create table if not exists links (codigo text primary key, destino text not null, visitas bigint not null default 0)"))
    await c.ExecuteNonQueryAsync();

app.MapPost("/links", async (NovoLink novo, NpgsqlDataSource banco, HttpRequest pedido) =>
{
    if (!Uri.TryCreate(novo.Destino, UriKind.Absolute, out var uri) || uri.Scheme is not ("http" or "https"))
        return Results.Problem("O endereço precisa começar com http ou https", statusCode: 400);

    for (var tentativa = 0; tentativa < 5; tentativa++)
    {
        var codigo = RandomNumberGenerator.GetString(Sinais, 5);
        await using var c = banco.CreateCommand("insert into links (codigo, destino) values ($1, $2) on conflict do nothing");
        c.Parameters.AddWithValue(codigo);
        c.Parameters.AddWithValue(uri.ToString());
        if (await c.ExecuteNonQueryAsync() == 1)                     // 0 = código repetido: sorteia outro
            return Results.Created($"/{codigo}", new { curto = $"{pedido.Scheme}://{pedido.Host}/{codigo}" });
    }
    return Results.StatusCode(503);
});

app.MapGet("/{codigo:length(5)}", async (string codigo, NpgsqlDataSource banco) =>
{
    await using var c = banco.CreateCommand("update links set visitas = visitas + 1 where codigo = $1 returning destino");
    c.Parameters.AddWithValue(codigo);
    return await c.ExecuteScalarAsync() is string destino ? Results.Redirect(destino) : Results.NotFound();
});

app.MapGet("/links/{codigo}/visitas", async (string codigo, NpgsqlDataSource banco) =>
{
    await using var c = banco.CreateCommand("select visitas from links where codigo = $1");
    c.Parameters.AddWithValue(codigo);
    return await c.ExecuteScalarAsync() is long n ? Results.Ok(new { visitas = n }) : Results.NotFound();
});
app.Run();

record NovoLink(string Destino);
```

```bash
criar() { curl -s -X POST localhost:5000/links -H 'Content-Type: application/json' -d "{\"destino\":\"$1\"}"; }
CURTO=$(criar "https://exemplo.com/lavanderia/promocoes/2027/janeiro?origem=folheto" | cut -d'"' -f4)
echo "virou: $CURTO"
curl -s -o /dev/null -w '%{http_code} -> %{redirect_url}\n' "$CURTO"
seq 200 | xargs -P 20 -I{} curl -s -o /dev/null "$CURTO"
curl -s "localhost:5000/links/${CURTO##*/}/visitas"; echo
criar "javascript:alert(1)"; echo
```

```text saída
virou: http://localhost:5000/v6Urc
302 -> https://exemplo.com/lavanderia/promocoes/2027/janeiro?origem=folheto
{"visitas":201}
{"type":"https://tools.ietf.org/html/rfc9110#section-15.5.1","title":"Bad Request","status":400,"detail":"O endereço precisa começar com http ou https"}
```

Duzentas visitas, vinte ao mesmo tempo, e a conta fechou em 201. O `visitas = visitas + 1` acontece **dentro do banco**, em um passo só. Ler, somar no C# e gravar perderia várias.

## Por que não o número da linha

O `id` 1, 2, 3 também é curto. Só que qualquer pessoa veria o link **seguinte** trocando um número, e saberia quantos você já criou. O sorteio com `RandomNumberGenerator` não deixa adivinhar. Ainda assim, link curto **não é segredo**: não o use para proteger nada.

## 301 ou 302

| Código | O navegador | Você conta as visitas? |
| --- | --- | --- |
| **301**, permanente | Guarda, e não volta a perguntar | Só a primeira |
| **302**, temporário | Pergunta toda vez | Todas |

## Quando crescer

A leitura é mil vezes mais comum que a criação. Duas melhorias, na ordem:

- **Cache** do destino, por alguns minutos.
- Contar em memória, e gravar **de dez em dez segundos**, com uma [fila interna](/conceitos/fila-em-memoria-com-channels-no-aspnet). Perder três visitas em uma queda não machuca ninguém.

## O lado feio

Encurtadores escondem o destino, e golpistas adoram isso. Um serviço público precisa de limite de criação por pessoa, conferência contra uma lista de sites perigosos, um botão de denúncia e um jeito de **desligar** um link. Para uso interno, aceite só os **seus** domínios como destino.

## Agora é com você

- Código escolhido pela pessoa, como `/natal`. Cuidado com `/links`.
- Validade: depois do dia 31, responde **410**.
- Um QR Code do link, com a biblioteca QRCoder.
- Visitas **por dia**, em um gráfico.

> [!nao] Letras parecidas
>
> Se alguém vai **digitar** o código do folheto, tire o zero, o O, o um, o I e o l. Sobram 57 sinais, e ninguém liga reclamando.

> [!atencao] O laço de redirecionamento
>
> Se alguém encurta o **próprio** endereço curto, e depois edita, um aponta para o outro sem fim. Recuse destinos do seu domínio.
