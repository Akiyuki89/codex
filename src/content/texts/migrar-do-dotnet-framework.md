> [!definicao]
>
> O **.NET Framework** é o .NET antigo, de 2002, que só roda no Windows. Muitas empresas vivem dele. A última versão, a 4.8.1, recebe correções junto com o Windows, mas **não ganha nada novo**. Migrar é levar o sistema para o .NET moderno, e o segredo é fazer isso **aos pedaços**.

> [!analogia] A reforma com a padaria aberta
>
> Fechar seis meses para reformar, e reabrir perfeita? Os fregueses já foram para a outra. A padaria esperta põe um **tapume**, reforma o canto do café, abre, e passa para o forno. Nunca deixa de vender pão.

```animacao
padaria-em-reforma-cs
```

## Vale a pena?

| Motivo bom | Motivo fraco |
| --- | --- |
| A conta do Windows Server pesa | "Está velho" |
| Bibliotecas pararam de dar suporte | "Todo mundo usa o novo" |
| Precisa de container, ou de Linux | "Aproveitamos e mudamos tudo" |
| Ninguém quer trabalhar no antigo | |

Um sistema interno, parado, que funciona, pode ficar onde está. Ponha o esforço no que **muda toda semana**.

## O mapa

| No antigo | No novo |
| --- | --- |
| `Global.asax` | `Program.cs` |
| `web.config`, `ConfigurationManager` | `appsettings.json`, `IConfiguration` |
| `HttpContext.Current` | Injeção de `IHttpContextAccessor`, ou parâmetro |
| `HttpModule`, `HttpHandler` | Middleware, endpoint |
| Web API 2 e MVC 5 | Controllers do ASP.NET Core: bem parecidos |
| **Web Forms** | **Não existe.** Razor Pages ou Blazor, refazendo a tela |
| WCF, como servidor | CoreWCF, ou gRPC e REST |
| Entity Framework 6 | O EF6 roda no novo. Depois, EF Core |
| Serviço do Windows | `BackgroundService` |

## A ordem

**De dentro para fora**

```fluxo
Testes nas partes que dão dinheiro -> .csproj no formato novo -> Bibliotecas em netstandard2.0 -> Proxy na frente -> Rotas, uma a uma -> Desligar o antigo
```

**`netstandard2.0`** é a ponte: uma biblioteca assim serve aos **dois** lados. As regras de negócio vão primeiro, e o sistema antigo continua usando as mesmas.

## Rota por rota

Uma API nova, vazia, recebe **todos** os pedidos. O que ela sabe fazer, faz. O resto, passa adiante:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddHttpForwarder();
var app = builder.Build();

app.MapGet("/pedidos/{id:int}", (int id) => $"pedido {id}, pelo sistema NOVO\n");       // já migrada

app.MapForwarder("/{**resto}", app.Configuration["Antigo"]!).WithOrder(int.MaxValue);    // o que falta
app.Run();
```

```bash
curl -s localhost:5000/pedidos/7
curl -s localhost:5000/relatorios/anual
curl -s localhost:5000/clientes
```

```text saída
pedido 7, pelo sistema NOVO
/relatorios/anual, pelo sistema antigo
/clientes, pelo sistema antigo
```

A cada semana, mais uma linha em cima, e menos trabalho embaixo. No dia em que o antigo não recebe mais nada, desligue.

## Dividir o login e a sessão

Os dois sistemas precisam reconhecer a **mesma pessoa**. O pacote `Microsoft.AspNetCore.SystemWebAdapters`, da Microsoft, faz os dois lados dividirem sessão e autenticação durante a mudança. Ele também traz um `HttpContext` parecido com o antigo, para as bibliotecas que dependiam de `System.Web`.

## Armadilhas

- **Textos e cultura**: no novo, comparar e ordenar textos usa outra tabela, e alguns resultados mudam.
- **Codificação**: `Encoding.Default` virou UTF-8. Arquivos velhos em Windows-1252 pedem `CodePagesEncodingProvider`.
- **`async` diferente**: sem o contexto do antigo, `.Result` deixa de travar, e passa a só gastar threads.
- **`BinaryFormatter`**: foi removido, por segurança. Dados gravados com ele precisam ser convertidos **antes**.

> [!nao] Trocar tudo de uma vez
>
> Reescrever do zero parece mais limpo. Leva o dobro do tempo, o antigo continua mudando enquanto isso, e as regras que ninguém anotou se perdem. Quase nunca é a melhor escolha.

> [!atencao] Não melhore junto
>
> Migre **igual**, com os mesmos defeitos conhecidos. Depois, conserte. Se você muda a regra e a plataforma no mesmo dia, ninguém descobre de quem é a culpa.
