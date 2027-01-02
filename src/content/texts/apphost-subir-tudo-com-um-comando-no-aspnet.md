> [!definicao]
>
> O **AppHost** é um programa pequeno que só tem a **lista**: estes são os pedaços, este usa aquele, este espera por aquele. Ao rodar, ele liga cada um, na ordem, e entrega os endereços por variáveis de ambiente.

> [!analogia] A festa de família
>
> Quem organiza tem uma folha: a tia traz a mesa, o primo traz o som, o som **precisa** de tomada, e ninguém põe a comida **antes** da mesa chegar. Cada um só sabe da própria parte. Quem chega pergunta "onde fica a cozinha?", e a resposta está na folha, e não na cabeça de alguém.

```animacao
folha-da-festa-cs
```

## Dois serviços que conversam

```csharp apphost.cs
#:package Aspire.Hosting.AppHost@17.0.2
#:package Aspire.Hosting.Dotnet@17.0.2

var app = DistributedApplication.CreateBuilder(args);

var precos = app.AddDotnetProject("precos", "./precos.cs")
                .WithHttpEndpoint();                       // sem porta fixa: ele escolhe uma livre

app.AddDotnetProject("api", "./api.cs")
   .WithHttpEndpoint(port: 5080)
   .WithReference(precos)                                  // conte à API onde ficam os preços
   .WaitFor(precos);                                       // e só a ligue depois deles

app.Build().Run();
```

```csharp precos.cs
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var app = WebApplication.Create(args);
app.MapGet("/precos/{peca}", (string peca) => peca == "camisa" ? 9.90m : 25.00m);
app.Run();
```

```csharp api.cs
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false
#:package Microsoft.Extensions.ServiceDiscovery@11.1.0

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddServiceDiscovery();
builder.Services.AddHttpClient("precos", c => c.BaseAddress = new("http://precos"))   // um nome, e não um endereço
                .AddServiceDiscovery();
var app = builder.Build();

app.MapGet("/total", async (string peca, int quantas, IHttpClientFactory clientes) =>
    quantas * await clientes.CreateClient("precos").GetFromJsonAsync<decimal>($"/precos/{peca}"));
app.MapGet("/onde", () => Environment.GetEnvironmentVariable("services__precos__http__0"));
app.Run();
```

```bash
curl -s "localhost:5080/total?peca=camisa&quantas=3"; echo
echo "endereço entregue pelo Aspire: $(curl -s localhost:5080/onde)"
```

```text saída
29.70
endereço entregue pelo Aspire: http://localhost:45027
```

A API pede a `http://precos`, e a **descoberta de serviços** troca o nome pelo endereço que veio na variável. Mudou a porta? Ninguém mexe no código.

## Com banco e cache

```csharp trecho de apphost.cs
var banco = app.AddPostgres("pg").WithDataVolume().AddDatabase("lavanderia");
var cache = app.AddRedis("cache");

app.AddDotnetProject("api", "../Api/Api.csproj")
   .WithReference(banco).WaitFor(banco)
   .WithReference(cache);
```

Ele baixa e liga os **containers**, cria uma senha, e entrega o texto de conexão pronto. Na API, aparece como uma configuração comum:

```csharp trecho de Program.cs
var conexao = builder.Configuration.GetConnectionString("lavanderia");
```

Precisa do Docker, ou do Podman, rodando. Cada um vem de um pacote: `Aspire.Hosting.PostgreSQL`, `Aspire.Hosting.Redis`.

Sem o `WithDataVolume`, o banco **nasce vazio** a cada partida. Para testes, ótimo. Para o dia a dia, irritante.

## Outras linguagens e programas

```csharp trecho de apphost.cs
app.AddViteApp("loja", "../loja").WithReference(api);           // pacote Aspire.Hosting.JavaScript
app.AddContainer("correio", "axllent/mailpit").WithHttpEndpoint(targetPort: 8025);
app.AddExecutable("relatorio", "python3", "../relatorio", "main.py");
```

## Segredos e opções

```csharp trecho de apphost.cs
var chave = app.AddParameter("chave-pix", secret: true);
api.WithEnvironment("Pix__Chave", chave);
```

Na primeira vez, o painel **pede** o valor, e o guarda fora do repositório. Nos registros, ele aparece escondido.

## ServiceDefaults

O modelo de projeto cria também uma pasta `ServiceDefaults`. É um arquivo comum, com um método `AddServiceDefaults()`, que liga OpenTelemetry, health checks, descoberta de serviços e repetição de chamadas. Cada API o chama, e todas ficam iguais. O código é **seu**: leia e mude.

## Testar com tudo ligado

O pacote `Aspire.Hosting.Testing` sobe o AppHost dentro de um teste:

```csharp trecho
var fabrica = await DistributedApplicationTestingBuilder.CreateAsync<Projects.AppHost>();
await using var app = await fabrica.BuildAsync();
await app.StartAsync();
var resposta = await app.CreateHttpClient("api").GetAsync("/total?peca=camisa&quantas=3");
```

## E em produção?

O AppHost não roda lá. `aspire publish` lê a mesma lista e **gera** os arquivos para o destino: Docker Compose, Kubernetes ou Azure, conforme o pacote que você adicionar. Também dá para ignorar isso, e publicar cada pedaço do seu jeito.

> [!nao] WaitFor olha a saúde
>
> Ele espera o outro estar **saudável**, e não só ligado. Para um banco, é quando ele responde de verdade. Para a sua API, registre um [health check](/conceitos/health-checks-no-aspnet) com `WithHttpHealthCheck("/pronto")`.

> [!atencao] A API precisa aguentar sozinha
>
> `WaitFor` só existe na sua máquina. Em produção, o banco pode demorar, ou cair no meio do dia. Mantenha as repetições de conexão.
