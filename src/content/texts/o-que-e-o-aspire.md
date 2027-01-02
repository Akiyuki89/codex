> [!definicao]
>
> O **Aspire** é uma ferramenta aberta da Microsoft para quem trabalha com **vários pedaços** ao mesmo tempo: API, tela, banco, cache, fila. Você escreve em **um arquivo** quais são e quem depende de quem. Um comando liga tudo, na ordem, e abre um painel.

> [!analogia] O maestro
>
> Trinta músicos ótimos, cada um começando quando quer: barulho. O **maestro** não toca nenhum instrumento. Ele sabe **quem entra quando**, espera o violino estar afinado, e ouve se alguém desafinou. No dia seguinte, qualquer orquestra que pegue a mesma partitura toca igual.

```animacao
maestro-e-partitura-cs
```

## A dor que ele resolve

Primeiro dia na equipe. O manual diz:

**Sem o Aspire**

```fluxo
Instale o Postgres -> Suba o Redis -> Copie sete senhas -> Rode a API -> Rode a tela -> Descubra que faltou a fila
```

**Com o Aspire**

```fluxo
git clone -> aspire run
```

## As três partes

| Parte | Faz |
| --- | --- |
| **AppHost** | O arquivo com a lista dos pedaços e das ligações |
| **Painel** | Uma página que mostra tudo rodando, com logs e rastros |
| **Integrações** | Pacotes prontos para Postgres, Redis, RabbitMQ e dezenas de outros |

E a linha de comando, o `aspire`, que liga, para, lista e mostra os registros.

## O menor possível

```csharp apphost.cs
#:package Aspire.Hosting.AppHost@17.0.2
#:package Aspire.Hosting.Dotnet@17.0.2

var app = DistributedApplication.CreateBuilder(args);

app.AddDotnetProject("api", "./api.cs").WithHttpEndpoint(port: 5080);

app.Build().Run();
```

```csharp api.cs
#:sdk Microsoft.NET.Sdk.Web
#:property PublishAot=false

var app = WebApplication.Create(args);
app.MapGet("/", () => $"oi, eu me chamo {Environment.GetEnvironmentVariable("OTEL_SERVICE_NAME")}");
app.Run();
```

```bash
aspire describe
curl -s localhost:5080
```

```text depois de aspire start
Name  Type     State    Health   URLs
----  -------  -------  -------  ---------------------
api   Project  Running  Healthy  http://localhost:5080
oi, eu me chamo api
```

O `aspire start` ligou em segundo plano, e o `describe` listou o que está de pé. A API ganhou um **nome**, sem ninguém configurar: o Aspire entrega essas variáveis a cada pedaço.

## Precisa ser tudo C#?

Não. Há como ligar projetos de Node, Python, Go, qualquer container e qualquer programa. Desde a versão 13, a marca perdeu o ".NET" do nome, e o próprio AppHost pode ser escrito em **TypeScript**.

## Aspire ou Docker Compose?

| | Docker Compose | Aspire |
| --- | --- | --- |
| Descreve em | YAML | Código, com ajuda do editor |
| O seu projeto roda | Dentro de um container | Direto, com depurador |
| Painel com rastros | Você monta | Já vem |
| Endereços e senhas | Você copia | Ele gera e entrega |
| Serve em produção | Em um servidor só | Gera os arquivos para outros |

Uma equipe pequena com uma API e um banco vive bem com o [Compose](/conceitos/docker-compose). O Aspire começa a brilhar no **terceiro pedaço**.

## O que ele não é

Não é servidor, não é nuvem, e não muda a sua API. Desligue o Aspire, e a API continua rodando sozinha, com `dotnet run`. Essa é a parte mais tranquila de adotá-lo: **dá para voltar atrás** apagando um arquivo.

## Instalar

```bash terminal
dotnet tool install --global Aspire.Cli
aspire doctor        # confere Docker, certificado e SDK
aspire init          # cria o apphost.cs na pasta
```

O `init` pode tentar registrar um **certificado de desenvolvimento** como confiável no seu computador, para usar HTTPS local. É normal, e um aviso do sistema pode aparecer.

> [!nao] Muda depressa
>
> O Aspire saiu na versão 8, pulou para a 13, e em janeiro de 2027 está na 17. Entre a 13 e a 17, o SDK próprio do AppHost virou pacote comum, e `AddProject` ganhou companheiros novos. Confira a versão antes de copiar um exemplo.

> [!atencao] Comece por um pedaço
>
> Não converta tudo em um dia. Crie o AppHost só com a API e o banco. Quando a equipe se acostumar ao painel, ela mesma vai pedir o resto.
