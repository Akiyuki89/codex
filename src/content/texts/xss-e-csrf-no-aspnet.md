> [!definicao]
>
> Dois nomes parecidos, duas falhas diferentes. **XSS**: um texto escrito por um visitante aparece na sua página e o navegador o **executa como código**. **CSRF**: uma página **de outro site** faz o navegador da pessoa mandar um pedido ao seu, e o cookie vai junto.

> [!analogia] O bilhete no mural e a carta assinada
>
> **XSS**: no mural da escola, alguém prende um bilhete imitando a letra da diretora: "entreguem as chaves ao portador". Quem lê obedece, porque está no mural **oficial**. **CSRF**: alguém põe uma folha debaixo da sua mão enquanto você assina uma pilha de papéis. A assinatura é **verdadeira**; você só não sabia o que estava assinando.

```animacao
mural-e-assinatura-cs
```

## XSS: escapar na saída

**Escapar** é trocar os sinais especiais por códigos que o navegador **mostra** em vez de executar. Razor e Blazor já fazem isso:

```csharp Program.cs
using System.Text.Encodings.Web;

var app = WebApplication.Create(args);

app.MapGet("/recado", (string texto) =>
    Results.Content($"<p>{HtmlEncoder.Default.Encode(texto)}</p>", "text/html; charset=utf-8"));

app.Run();
```

```bash
curl -s -G localhost:5000/recado --data-urlencode 'texto=Lavar <b>a frio</b> & secar'; echo
```

```text saída
<p>Lavar &lt;b&gt;a frio&lt;/b&gt; &amp; secar</p>
```

O navegador mostra os sinais de menor e maior **como texto**. Nada vira negrito, e nada viraria script.

| Lugar | Situação |
| --- | --- |
| `@Model.Texto` no Razor, `@texto` no Blazor | Escapado |
| `@Html.Raw(…)`, `MarkupString` | **Cru**. Só com texto **seu** |
| API que devolve JSON | O risco passa para quem desenha a tela |
| React com `{texto}` | Escapado |
| `dangerouslySetInnerHTML`, `innerHTML` | **Cru** |

Precisa aceitar negrito e links do visitante? Limpe com uma lista do que é **permitido**, usando uma biblioteca como a `HtmlSanitizer`. Escrever a limpeza com expressões regulares costuma falhar.

A segunda camada é o cabeçalho **CSP**, que diz ao navegador de onde scripts podem vir. Está em [cabeçalhos de segurança](/conceitos/https-hsts-e-cabecalhos-de-seguranca-no-aspnet). A terceira é o `HttpOnly` no cookie: mesmo com a falha, o script não o lê.

## CSRF: provar que o pedido nasceu na sua página

O navegador manda o cookie **sozinho**. Então, receber o cookie não prova que a pessoa quis fazer aquilo. Duas proteções:

**1. `SameSite`.** Com `Lax`, o padrão do ASP.NET, o navegador não manda o cookie em um `POST` vindo de outro site.

**2. Antiforgery.** O servidor põe na página um código que **só ela** conhece, e o exige de volta:

```csharp trecho
builder.Services.AddAntiforgery(o => o.HeaderName = "X-CSRF-TOKEN");

app.UseAntiforgery();   // confere formulários sozinho

app.MapGet("/csrf", (IAntiforgery a, HttpContext http) =>
    new { token = a.GetAndStoreTokens(http).RequestToken });
```

No Razor Pages, no MVC e no Blazor, o formulário já leva o código. Em minimal APIs, `UseAntiforgery` confere os endpoints que recebem **formulário**. Para JSON, peça a conferência com `await a.ValidateRequestAsync(http)`.

## Quem precisa de quê

```ramos
Como a minha API reconhece a pessoa?
Cookie, com formulário ou JavaScript -> Cuide de CSRF
Token no cabeçalho Authorization -> CSRF não se aplica: o navegador não o envia sozinho
Qualquer uma que mostre texto de visitante -> Cuide de XSS, sempre
```

## Um hábito que ajuda nos dois

`GET` **nunca muda nada**. Um link como `/pedidos/7/apagar` pode ser disparado por uma imagem em outra página, por um robô de busca ou pelo navegador carregando adiantado. Mudança é `POST`, `PUT` ou `DELETE`.

> [!nao] XSS vence o antiforgery
>
> Se há um script estranho **dentro** da sua página, ele lê o código e faz o que quiser em nome da pessoa. Por isso o XSS é o mais grave dos dois, e vem primeiro.

> [!atencao] Pratique em lugar feito para isso
>
> Para ver essas falhas acontecendo de verdade, use laboratórios próprios, como os da PortSwigger Web Security Academy, que são gratuitos e autorizados. Nunca teste em site dos outros.
