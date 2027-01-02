> [!definicao]
>
> **Estado** é tudo que a tela precisa lembrar: o texto digitado, o filtro, o carrinho. No Blazor, ele fica em variáveis do componente ou em um **serviço** dividido. Formulários usam o **`EditForm`**, que valida com os atributos das suas classes.

> [!analogia] O bloco, o mural e o arquivo
>
> O garçom anota a mesa no **bloco do bolso**: só ele usa, e joga fora depois. O que a equipe toda precisa saber vai no **mural**. E o que não pode se perder se faltar luz vai para o **arquivo**. Pôr tudo no mural vira confusão. Pôr a conta do mês no bolso é um perigo.

```animacao
bloco-mural-e-arquivo-cs
```

## Um formulário

```csharp Modelo.cs
using System.ComponentModel.DataAnnotations;

namespace Lavanderia;

public class NovaColeta
{
    [Required(ErrorMessage = "Diga o seu nome")] public string? Cliente { get; set; }
    [Range(1, 50, ErrorMessage = "De 1 a 50 quilos")] public int Quilos { get; set; } = 1;
}

public class Carrinho                       // o mural: um serviço dividido pelos componentes
{
    public int Coletas { get; private set; }
    public event Action? Mudou;
    public void Somar() { Coletas++; Mudou?.Invoke(); }
}
```

```razor Agendar.razor
@using Microsoft.AspNetCore.Components.Forms
@inject Carrinho Carrinho

<EditForm Model="nova" OnValidSubmit="Salvar" FormName="agendar">
    <DataAnnotationsValidator />
    <label>Nome <InputText @bind-Value="nova.Cliente" /></label>
    <ValidationMessage For="() => nova.Cliente" />
    <label>Quilos <InputNumber @bind-Value="nova.Quilos" /></label>
    <ValidationMessage For="() => nova.Quilos" />
    <button>Agendar</button>
</EditForm>

@code {
    NovaColeta nova = new();
    void Salvar() { Carrinho.Somar(); nova = new(); }   // um objeto novo limpa a tela
}
```

```razor Topo.razor
@inject Carrinho Carrinho
@implements IDisposable
<header>Coletas: @Carrinho.Coletas</header>

@code {
    protected override void OnInitialized() => Carrinho.Mudou += Redesenhar;
    public void Dispose() => Carrinho.Mudou -= Redesenhar;      // sem isto, a tela fechada não sai da memória
    void Redesenhar() => InvokeAsync(StateHasChanged);
}
```

Os dois componentes não se conhecem. Um teste mostra a conversa:

```csharp AgendarTestes.cs
using Bunit;
using Lavanderia;
using Microsoft.Extensions.DependencyInjection;

public class AgendarTestes : BunitContext
{
    public AgendarTestes() => Services.AddScoped<Carrinho>();

    [Fact]
    public void Vazio_mostra_o_erro_e_nao_soma()
    {
        var topo = Render<Topo>(); var tela = Render<Agendar>();
        tela.Find("form").Submit();
        Assert.Equal("Diga o seu nome", tela.Find(".validation-message").TextContent);
        Assert.Equal("Coletas: 0", topo.Find("header").TextContent);
    }

    [Fact]
    public void Preenchido_atualiza_o_topo()
    {
        var topo = Render<Topo>(); var tela = Render<Agendar>();
        tela.Find("input").Change("Ana");
        tela.Find("form").Submit();
        topo.WaitForAssertion(() => Assert.Equal("Coletas: 1", topo.Find("header").TextContent));
    }
}
```

O resultado:

```text saída
passed AgendarTestes.Vazio_mostra_o_erro_e_nao_soma
passed AgendarTestes.Preenchido_atualiza_o_topo
Test run summary: Passed!
  total: 2
  failed: 0
  succeeded: 2
```

## Onde guardar

| Lugar | Dura | Exemplo |
| --- | --- | --- |
| Variável do componente | Enquanto está na tela | Menu aberto |
| Serviço *scoped* | Server: a visita. WebAssembly: a aba | Carrinho |
| Endereço da página | F5, favorito, link enviado | Filtro, página 3 |
| `ProtectedLocalStorage` | Fechar o navegador | Rascunho |
| Banco | Sempre | O pedido |

O **endereço** é o mais esquecido, e o que mais agrada quem usa: o botão voltar funciona, e dá para mandar o link com o filtro.

## Cuidado com o singleton

No modo Server, um serviço *singleton* é **um para todas as pessoas**. O carrinho da Ana apareceria para o Davi. Use *scoped*.

E o *scoped* ali dura a visita toda, que pode ser de horas. Um `DbContext` *scoped* ficaria aberto esse tempo todo. Com Blazor Server, use a **fábrica** de contextos e crie um por operação.

## Formulário sem interatividade

Em uma página Static SSR, o mesmo `EditForm` funciona com um POST comum. Três diferenças: `FormName` é obrigatório, o modelo leva `[SupplyParameterFromForm]`, e o atributo `Enhance` evita recarregar a tela inteira.

> [!nao] Cascata
>
> `<CascadingValue Value="tema">` entrega um valor a todos os componentes de dentro, sem passar de um em um. Serve para tema e usuário. Para dados que mudam muito, prefira o serviço.

> [!atencao] A rede caiu no modo Server
>
> A tela fica cinza, tentando voltar. Se demorar demais, o estado se perde. Salve rascunhos de formulários longos, e não deixe a pessoa descobrir isso depois de vinte minutos digitando.
