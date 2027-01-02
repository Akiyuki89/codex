> [!definicao]
>
> Um teste de **ponta a ponta** abre o navegador, digita, clica e olha a tela, **como uma pessoa**. Ele passa por tudo: página, API e banco. O **Playwright**, da Microsoft, faz isso a partir do C#.

> [!analogia] O cliente misterioso
>
> A rede contrata alguém que entra na loja **como cliente**, pede, paga e sai. Ele não abre a cozinha nem confere o estoque. Só diz: "consegui comprar" ou "o caixa travou". É caro e demorado, então se manda um por semana, para o **essencial**. Ninguém contrata mil clientes misteriosos.

```animacao
cliente-misterioso-cs
```

## Comprar como uma pessoa

```html pagina.html
<!doctype html>
<html lang="pt-BR">
<title>Lavanderia da Rute</title>
<h1>Novo pedido</h1>
<form>
  <label>Cliente <input name="cliente" required></label>
  <label>Quilos <input name="quilos" type="number" min="1" required></label>
  <button>Calcular</button>
</form>
<p role="status"></p>
<script>
  document.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault()
    const d = new FormData(e.target)
    setTimeout(() => {   // a resposta demora um pouco, como na vida real
      document.querySelector('[role=status]').textContent =
        `${d.get('cliente')}, são R$ ${(d.get('quilos') * 7).toFixed(2).replace('.', ',')}`
    }, 300)
  })
</script>
```

```csharp NovoPedidoTestes.cs
using Microsoft.Playwright;
using static Microsoft.Playwright.Assertions;

public class NovoPedidoTestes : IAsyncLifetime
{
    IPlaywright playwright = null!;
    IBrowser navegador = null!;

    public async ValueTask InitializeAsync()
    {
        playwright = await Playwright.CreateAsync();
        navegador = await playwright.Chromium.LaunchAsync();
    }

    public async ValueTask DisposeAsync() { await navegador.CloseAsync(); playwright.Dispose(); }

    [Fact]
    public async Task Calcula_o_preco()
    {
        var pagina = await navegador.NewPageAsync(new() { Locale = "pt-BR" });
        await pagina.GotoAsync(new Uri(Path.GetFullPath("../../../pagina.html")).AbsoluteUri);

        await pagina.GetByLabel("Cliente").FillAsync("Ana");
        await pagina.GetByLabel("Quilos").FillAsync("4");
        await pagina.GetByRole(AriaRole.Button, new() { Name = "Calcular" }).ClickAsync();

        await Expect(pagina.GetByRole(AriaRole.Status)).ToHaveTextAsync("Ana, são R$ 28,00");
    }

    [Fact]
    public async Task Nao_calcula_sem_o_nome()
    {
        var pagina = await navegador.NewPageAsync();
        await pagina.GotoAsync(new Uri(Path.GetFullPath("../../../pagina.html")).AbsoluteUri);

        await pagina.GetByLabel("Quilos").FillAsync("4");
        await pagina.GetByRole(AriaRole.Button, new() { Name = "Calcular" }).ClickAsync();

        await Expect(pagina.GetByRole(AriaRole.Status)).ToBeEmptyAsync();
    }
}
```

```text saída
passed NovoPedidoTestes.Nao_calcula_sem_o_nome
passed NovoPedidoTestes.Calcula_o_preco
Test run summary: Passed!
  total: 2
  failed: 0
  succeeded: 2
```

A resposta demorou 300 milissegundos, e o teste **não tem nenhuma espera escrita**. O `Expect` confere de novo até dar certo ou passar de cinco segundos.

Antes da primeira vez, baixe os navegadores com o script que vem no build:

```bash terminal
pwsh bin/Debug/net10.0/playwright.ps1 install chromium
```

## Procurar como uma pessoa

| Preferência | Exemplo |
| --- | --- |
| Papel e nome | `GetByRole(AriaRole.Button, new() { Name = "Calcular" })` |
| Rótulo do campo | `GetByLabel("Cliente")` |
| Texto | `GetByText("são R$")` |
| Marca própria para testes | `GetByTestId("total")` |
| Classe ou posição | `Locator(".btn > span:nth-child(2)")`: evite, quebra com qualquer ajuste visual |

Um bônus: se o teste não acha o campo pelo rótulo, quem usa leitor de tela **também não acha**.

## Quando falha no servidor

Grave um rastro, com fotos de cada passo, a rede e o console:

```csharp trecho
await contexto.Tracing.StartAsync(new() { Screenshots = true, Snapshots = true });
// … o teste …
await contexto.Tracing.StopAsync(new() { Path = "rastro.zip" });
```

Abra o arquivo em `trace.playwright.dev`, e percorra o teste como um filme.

## Entrar uma vez só

Fazer login em cada teste é lento. Entre uma vez, guarde os cookies com `StorageStateAsync` e comece os outros já dentro.

## Quantos?

Uma dúzia, para o que **não pode parar**: entrar, fazer um pedido, pagar. As regras e as mensagens de erro ficam nos testes mais rápidos. Um conjunto de trezentos testes de tela leva uma hora e falha por motivos que não são defeitos.

E o **Selenium**? É o veterano, ainda presente em muitas empresas. Para projeto novo, o Playwright espera sozinho e dá menos falhas à toa.

> [!nao] Dados dividem a mesma loja
>
> Dois testes que usam "a cliente Ana" se atrapalham. Crie dados próprios, pela API, no começo de cada um, e só o que interessa pela tela.

> [!atencao] Gerador de código
>
> `playwright.ps1 codegen https://localhost:5001` abre um navegador que **escreve o teste** enquanto você clica. Use como rascunho, e depois troque as buscas frágeis.
