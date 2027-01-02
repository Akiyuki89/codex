> [!definicao]
>
> **Blazor** é o jeito do .NET de fazer telas que **reagem a cliques** usando C# em vez de JavaScript. A tela é feita de **componentes**. Você escolhe **onde** o C# roda: no servidor, no navegador, ou em lugar nenhum, só gerando HTML.

> [!analogia] O teatro, o telefone e o kit
>
> Um **cartaz** na parede: bonito, e não conversa. Um atendente **por telefone**: você fala, ele responde na hora, e se a ligação cai, acabou. Um **kit** que chega pelo correio: demora a chegar, e depois funciona **na sua casa**, até sem telefone. Nenhum é o melhor. Para o horário da loja, o cartaz resolve.

```animacao
cartaz-telefone-e-kit-cs
```

## Os modos

| Modo | O C# roda | Ao clicar | Paga com |
| --- | --- | --- | --- |
| **Static SSR** | No servidor, uma vez | Nada: é HTML. Formulários funcionam | Sem interação |
| **Interactive Server** | No servidor, com a tela ligada por [SignalR](/conceitos/signalr-no-aspnet) | Vai e volta pela rede | Uma conexão e memória por aba aberta |
| **Interactive WebAssembly** | No navegador | Na hora, local | Baixar o .NET na primeira visita |
| **Interactive Auto** | Servidor na primeira vez, navegador nas outras | Conforme o caso | Precisa funcionar nos **dois** lugares |

## Ver a diferença

```csharp Program.cs
using Lavanderia;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddRazorComponents().AddInteractiveServerComponents();
var app = builder.Build();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();
app.Run();
```

```razor App.razor
@using Microsoft.AspNetCore.Components.Web
@using static Microsoft.AspNetCore.Components.Web.RenderMode
<!doctype html>
<html lang="pt-BR">
<body>
    <Contador Titulo="parado" />
    <Contador Titulo="vivo" @rendermode="InteractiveServer" />
    <script src="@Assets["_framework/blazor.web.js"]"></script>
</body>
</html>
```

```razor Contador.razor
@using Microsoft.AspNetCore.Components.Web
<p>@Titulo: @vezes <button @onclick="() => vezes++">mais um</button></p>

@code {
    [Parameter] public string Titulo { get; set; } = "";
    int vezes;
}
```

```razor Inicio.razor
@page "/"
```

```bash
curl -s localhost:5000/
```

```html o que chega ao navegador
<!doctype html>
<html lang="pt-BR">
<body>
<p>parado: 0 <button>mais um</button></p>
<!-- Blazor: server, com uma chave -->
<p>vivo: 0 <button>mais um</button></p>
<!-- Blazor: fim -->
</body></html>
```

Os dois chegaram como HTML. Só o segundo veio **marcado**: o script encontra a marca, abre a conexão e dá vida ao botão. No primeiro, o botão aparece e **não faz nada**. É a surpresa número um de quem começa.

## Prerender: dois nascimentos

O componente interativo roda **duas vezes**: uma para o HTML chegar rápido, outra quando ganha vida. Uma busca no banco, no `OnInitializedAsync`, acontece duas vezes, e a tela pode piscar. No .NET 10, marque a propriedade com `[PersistentState]`, e o valor da primeira é aproveitado na segunda.

## Qual escolher

```ramos
O que esta tela faz?
Mostra, e tem um formulário ou outro -> Static SSR
Sistema interno, rede boa, poucas centenas de pessoas -> Server
Público grande, ou precisa funcionar sem rede -> WebAssembly
Rica, mas ninguém pode esperar a primeira carga -> Auto
```

O modo pode ser **por componente**: a página inteira parada, e só o carrinho vivo. É o melhor ponto de partida.

## O que cuidar em cada um

- **Server**: publicar uma versão nova derruba as conexões. E cada clique depende da distância até o servidor.
- **WebAssembly**: o código vai para o navegador, e **qualquer um lê**. Nada de segredo ali. Ele fala com o banco por uma API, como qualquer outro.

## Vale a pena?

Para uma equipe que vive em C#, com telas internas, rende muito: uma linguagem só, e as mesmas classes nos dois lados. Para um site público com muita animação, e para quem já tem equipe de front-end, [React, Angular ou Vue](/conceitos/react-angular-ou-vue-com-api-aspnet) têm mais bibliotecas e mais gente.

> [!nao] Nomes antigos
>
> "Blazor Server" e "Blazor WebAssembly" já foram **projetos** separados. Desde o .NET 8, são modos no mesmo projeto, o **Blazor Web App**. Tutoriais com `_Host.cshtml` são de antes.

> [!atencao] Blazor Hybrid
>
> Os mesmos componentes rodam dentro de um aplicativo de celular ou computador com o **.NET MAUI**. Sem servidor e sem WebAssembly.
