> [!definicao]
>
> O Blazor cuida da tela em C#, mas algumas coisas só o **navegador** faz, e por JavaScript: copiar para a área de transferência, abrir a câmera, usar uma biblioteca de gráficos. A ponte entre os dois chama-se **JS interop**.

> [!analogia] O intérprete no balcão
>
> Você fala português, e o técnico, só inglês. Um **intérprete** leva a pergunta e traz a resposta. Funciona, e cada frase é uma **viagem**. Em vez de traduzir palavra por palavra, mande o recado **inteiro** de uma vez. E não adianta chamar o intérprete **antes** de o técnico chegar.

```animacao
interprete-no-balcao-cs
```

## Chamar uma função

```js Copiar.razor.js
export async function copiar(texto) {
  await navigator.clipboard.writeText(texto)
  return texto.length
}
```

```razor Copiar.razor
@using Microsoft.AspNetCore.Components.Web
@using Microsoft.JSInterop
@inject IJSRuntime Js
@implements IAsyncDisposable

<button @onclick="CopiarCodigo">Copiar código</button>
<span role="status">@aviso</span>

@code {
    [Parameter, EditorRequired] public string Codigo { get; set; } = "";
    IJSObjectReference? modulo;
    string? aviso;

    async Task CopiarCodigo()
    {
        modulo ??= await Js.InvokeAsync<IJSObjectReference>("import", "./Copiar.razor.js");
        try { aviso = $"{await modulo.InvokeAsync<int>("copiar", Codigo)} letras copiadas"; }
        catch (JSException) { aviso = "O navegador não deixou copiar"; }
    }

    public async ValueTask DisposeAsync()
    {
        try { if (modulo is not null) await modulo.DisposeAsync(); }
        catch (JSDisconnectedException) { }        // a pessoa fechou a aba: não há mais com quem falar
    }
}
```

O arquivo tem o nome do componente mais `.js`, e mora ao lado dele. Ele é um **módulo**: só carrega quando for usado, e as funções não se misturam com as de outros.

## Testar a ponte

O bUnit faz o papel do navegador e confere o que foi pedido a ele:

```csharp CopiarTestes.cs
using Bunit;
using Lavanderia;
using Microsoft.JSInterop;

public class CopiarTestes : BunitContext
{
    [Fact]
    public void Copia_e_avisa()
    {
        var modulo = JSInterop.SetupModule("./Copiar.razor.js");
        modulo.Setup<int>("copiar", "PED-7").SetResult(5);

        var tela = Render<Copiar>(p => p.Add(c => c.Codigo, "PED-7"));
        tela.Find("button").Click();
        Assert.Equal("5 letras copiadas", tela.Find("span").TextContent);
    }

    [Fact]
    public void Avisa_quando_o_navegador_recusa()
    {
        JSInterop.SetupModule("./Copiar.razor.js").Setup<int>("copiar", "PED-7").SetException(new JSException("negado"));

        var tela = Render<Copiar>(p => p.Add(c => c.Codigo, "PED-7"));
        tela.Find("button").Click();
        Assert.Equal("O navegador não deixou copiar", tela.Find("span").TextContent);
    }
}
```

O resultado:

```text saída
passed CopiarTestes.Avisa_quando_o_navegador_recusa
passed CopiarTestes.Copia_e_avisa
Test run summary: Passed!
  total: 2
  failed: 0
  succeeded: 2
```

Isso testa o lado **C#**. A função em JavaScript, de verdade, pede um navegador, com o [Playwright](/conceitos/testes-de-ponta-a-ponta-com-playwright-para-dotnet).

## Na hora certa

Durante o prerender, não há navegador: a chamada lança exceção. Use em resposta a um clique, ou no `OnAfterRenderAsync`:

```csharp trecho
protected override async Task OnAfterRenderAsync(bool primeiraVez)
{
    if (primeiraVez) await Js.InvokeVoidAsync("grafico.montar", elemento, dados);
}
```

## O caminho de volta

JavaScript também chama C#: um mapa avisa que a pessoa clicou em um ponto.

```csharp trecho
eu = DotNetObjectReference.Create(this);
await modulo.InvokeVoidAsync("ouvirCliques", eu);

[JSInvokable] public void Clicou(double latitude, double longitude) { … }
```

Guarde o `eu` e chame `Dispose` ao sair. Senão, o componente fica preso na memória.

## Usar uma biblioteca de gráficos

Dê a ela uma caixa **só dela**: um `<div @ref="elemento">` vazio, em que o Blazor não põe nada. Se os dois mexerem no mesmo pedaço da página, um desfaz o trabalho do outro.

Antes de escrever a ponte, procure um componente pronto. Há bibliotecas completas, abertas e pagas: **MudBlazor**, **Radzen**, **Fluent UI**.

## O preço da viagem

| Modo | Cada chamada |
| --- | --- |
| Server | Atravessa a internet, ida e volta |
| WebAssembly | Local, e ainda assim converte para JSON |

Mande a lista inteira em **uma** chamada, e nunca um item por vez dentro de um laço.

> [!nao] Quase não precisa
>
> Foco em um campo, rolagem, guardar no navegador, baixar arquivo: o Blazor já tem jeito próprio para vários desses. Olhe a documentação antes de abrir um `.js`.

> [!atencao] Texto do usuário
>
> `InvokeVoidAsync("eval", texto)` roda qualquer coisa que a pessoa escrever. Passe sempre os dados como **argumentos** de uma função sua.
