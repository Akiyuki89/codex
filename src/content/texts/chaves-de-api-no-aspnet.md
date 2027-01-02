> [!definicao]
>
> Uma **chave de API** é um código longo e sorteado que um **sistema** manda em cada chamada para se identificar. Não há tela de login nem pessoa digitando: o programa do parceiro tem a chave guardada.

> [!analogia] A senha do portão dos fornecedores
>
> O entregador de sabão não passa pela recepção. Ele digita o **código do fornecedor** no portão lateral. Cada fornecedor tem o **seu** código, que só abre o depósito. Um deixou de entregar? Apaga-se o código dele, e os outros continuam entrando. Com um código único para todos, seria preciso avisar todo mundo.

```animacao
portao-dos-fornecedores-cs
```

## Encaixar no ASP.NET

Muitos exemplos conferem a chave com um `if` em um middleware. Funciona, e fica fora do sistema de autorização. Um **`AuthenticationHandler`** transforma a chave em um usuário de verdade, com papéis e políticas:

```csharp Program.cs
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Chaves>();
builder.Services.AddAuthentication("Chave").AddScheme<AuthenticationSchemeOptions, PorChave>("Chave", null);
builder.Services.AddAuthorizationBuilder().AddPolicy("estoque", p => p.RequireClaim("pode", "estoque"));

var app = builder.Build();

// em produção, só um administrador chega aqui
app.MapPost("/parceiros/{nome}/chaves", (string nome, string pode, Chaves chaves) => chaves.Criar(nome, pode));
app.MapGet("/estoque", (ClaimsPrincipal u) => $"sabão: 40 kg, para {u.Identity!.Name}").RequireAuthorization("estoque");
app.Run();

class Chaves   // em produção, uma tabela
{
    readonly Dictionary<string, (string Nome, string Pode)> porResumo = [];

    public string Criar(string nome, string pode)
    {
        var chave = "lav_" + Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(24));
        porResumo[Resumo(chave)] = (nome, pode);
        return chave;   // mostrada uma vez, e nunca mais
    }

    public (string Nome, string Pode)? Achar(string chave) =>
        porResumo.TryGetValue(Resumo(chave), out var dono) ? dono : null;

    static string Resumo(string chave) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(chave)));
}

class PorChave(IOptionsMonitor<AuthenticationSchemeOptions> o, ILoggerFactory log, UrlEncoder url, Chaves chaves)
    : AuthenticationHandler<AuthenticationSchemeOptions>(o, log, url)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.TryGetValue("X-Api-Key", out var chave))
            return Task.FromResult(AuthenticateResult.NoResult());

        if (chaves.Achar(chave.ToString()) is not { } dono)
            return Task.FromResult(AuthenticateResult.Fail("chave desconhecida"));

        var eu = new ClaimsIdentity([new(ClaimTypes.Name, dono.Nome), new("pode", dono.Pode)], Scheme.Name);
        return Task.FromResult(AuthenticateResult.Success(new(new ClaimsPrincipal(eu), Scheme.Name)));
    }
}
```

```bash
ver() { curl -s -w " [%{http_code}]\n" localhost:5000/estoque "$@"; }
sabao=$(curl -s -X POST "localhost:5000/parceiros/SabaoSA/chaves?pode=estoque")
frete=$(curl -s -X POST "localhost:5000/parceiros/FreteJa/chaves?pode=entregas")

echo "a chave parece com: ${sabao:0:10}…, ${#sabao} letras"
ver
ver -H "X-Api-Key: lav_inventada"
ver -H "X-Api-Key: $frete"
ver -H "X-Api-Key: $sabao"
```

```text saída
a chave parece com: lav_d07404…, 52 letras
 [401]
 [401]
 [403]
sabão: 40 kg, para SabaoSA [200]
```

Sem chave e com chave falsa, 401. Com a do frete, que é verdadeira e não serve para o estoque, 403. Os números certos vieram de graça, porque a chave entrou no sistema normal.

## Uma boa chave

| Cuidado | Por quê |
| --- | --- |
| Prefixo, como `lav_` | Ferramentas que varrem código a reconhecem se vazar no Git |
| Sorteada com `RandomNumberGenerator` | `Random` e Guid não foram feitos para segredo |
| Só o resumo no banco | Copiar a tabela não dá acesso |
| Uma por parceiro e por ambiente | Cancelar uma não derruba as outras |
| Validade e último uso | Mostra as esquecidas |
| Duas ativas ao mesmo tempo | O parceiro troca sem parar |

Como a busca é pelo **resumo**, não há comparação letra por letra que revele a chave pelo tempo de resposta. Se um dia você comparar segredos diretamente, use `CryptographicOperations.FixedTimeEquals`.

## Quando a chave não serve

- **No navegador ou no aplicativo**: qualquer pessoa a extrai. Ali, use login.
- **Para saber qual pessoa fez**: a chave diz só o sistema.
- **Para operações muito sensíveis**: some assinatura do pedido, certificado do cliente ou token curto.

> [!nao] No endereço, não
>
> `?apiKey=…` funciona, e vai parar no log do servidor, no do proxy e no histórico. Cabeçalho, sempre, e com HTTPS.

> [!atencao] Combine com limite
>
> Uma chave vazada costuma aparecer como uma explosão de chamadas. Um [limite por chave](/conceitos/limite-de-requisicoes-no-aspnet) contém o estrago e acende o alarme.
