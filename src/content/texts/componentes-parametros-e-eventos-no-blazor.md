> [!definicao]
>
> Um **componente** é um arquivo `.razor` com HTML e C# juntos. Vira uma **etiqueta** que você usa em outras telas: `<Peca Nome="camisa" />`. O pai manda dados por **parâmetros**. O filho avisa o pai por **eventos**.

> [!analogia] A marmita e o bilhete
>
> A mãe põe a comida na marmita e manda **para baixo**, com a criança. A criança não muda o cardápio por conta própria. Quer outra coisa? Manda um **bilhete para cima**: "acabou o arroz". A mãe lê e decide, e amanhã vem diferente. Dados descem, recados sobem.

```animacao
marmita-e-bilhete-cs
```

## Pai e filho

```razor Peca.razor
@using Microsoft.AspNetCore.Components.Web
<li>
    @Nome: @Quantas
    <button @onclick="() => AoMudar.InvokeAsync(Quantas + 1)">+</button>
    @ChildContent
</li>

@code {
    [Parameter, EditorRequired] public string Nome { get; set; } = "";
    [Parameter] public int Quantas { get; set; }
    [Parameter] public EventCallback<int> AoMudar { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }
}
```

```razor Cesto.razor
<ul>
@foreach (var nome in pecas.Keys)
{
    <Peca @key="nome" Nome="@nome" Quantas="pecas[nome]" AoMudar="n => pecas[nome] = n">
        @if (nome == "vestido") { <em>delicado</em> }
    </Peca>
}
</ul>
<p>No cesto: @pecas.Values.Sum()</p>

@code {
    readonly SortedDictionary<string, int> pecas = new() { ["camisa"] = 1, ["vestido"] = 1 };
}
```

Uma pessoa clica, o filho **avisa**, o pai muda o dado, e os dois se redesenham. O filho nunca altera o próprio `Quantas`: na próxima vez que o pai desenhasse, a mudança sumiria.

## Testar sem navegador

A biblioteca **bUnit** monta o componente na memória e clica por você:

```csharp CestoTestes.cs
using Bunit;
using Lavanderia;

public class CestoTestes : BunitContext
{
    [Fact]
    public void Clicar_soma_no_cesto()
    {
        var tela = Render<Cesto>();
        tela.FindAll("button")[0].Click();
        tela.FindAll("button")[0].Click();

        Assert.Equal("No cesto: 4", tela.Find("p").TextContent);
        File.WriteAllText(Path.Combine(AppContext.BaseDirectory, "../../../tela.html"), tela.Markup);
    }
}
```

O resultado:

```text saída
passed CestoTestes.Clicar_soma_no_cesto
Test run summary: Passed!
  total: 1
  failed: 0
  succeeded: 1
```

E a tela, depois dos dois cliques:

```html tela.html
<ul><li>camisa: 3
    <button>+</button>
    </li><li>vestido: 1
    <button>+</button>
    <em>delicado</em></li></ul>
<p>No cesto: 4</p>
```

A gravação do arquivo está ali só para mostrar o resultado a você. Um teste comum para no `Assert`.

## A vida de um componente

| Método | Quando | Serve para |
| --- | --- | --- |
| `OnInitializedAsync` | Nasceu | Buscar dados |
| `OnParametersSetAsync` | O pai mandou algo novo | Buscar outro pedido quando o `Id` muda |
| `OnAfterRenderAsync(primeira)` | Já está na tela | Chamar JavaScript |
| `DisposeAsync` | Saiu da tela | Parar timers, cancelar inscrições |

O erro comum é buscar só no `OnInitialized`. Ao trocar de `/pedidos/7` para `/pedidos/8`, o componente **é o mesmo**: só o parâmetro muda.

## Ligar um campo

`@bind` une o campo e a variável nos dois sentidos:

```razor trecho
<input @bind="nome" @bind:event="oninput" />
<p>Oi, @nome</p>
```

Sem o `oninput`, ele só atualiza quando a pessoa **sai** do campo.

## `@key` em listas

Sem ele, ao remover o primeiro item, o Blazor reaproveita as caixas pela **posição**, e o texto digitado em uma aparece na outra. Com `@key`, cada linha segue o seu dado.

> [!nao] Redesenhar na hora errada
>
> O Blazor redesenha depois de um evento de tela. Se o dado mudou por fora, por um timer ou um aviso do servidor, chame `await InvokeAsync(StateHasChanged)`.

> [!atencao] Componente de quatrocentas linhas
>
> Vale o mesmo que para classes. Separe o que **busca** do que **desenha**: um componente de página e vários pequenos, que só recebem parâmetros, são fáceis de testar e de reaproveitar.
