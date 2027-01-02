> [!definicao]
>
> O comando **`dotnet`** cria, roda, testa e publica. Aqui estão os que se usam, separados pelo que você quer fazer.

> [!analogia] O painel do elevador
>
> Vinte botões, e você usa **quatro** por dia. Os outros, procura na hora, com o dedo no ar.

## O que existe aqui

```text
10.0.405

10.0.405
11.0.101

ASP.NET Core Empty                            web
ASP.NET Core Web API                          webapi
ASP.NET Core Web API (native AOT)             webapiaot
Blazor Web App                                blazor
Class Library                                 classlib
Console App                                   console
dotnet gitignore file                         gitignore,.gitignore
EditorConfig file                             editorconfig,.editorconfig
global.json file                              globaljson,global.json
Solution File                                 sln,solution
Worker Service                                worker
xUnit Test Project                            xunit
```

O nome curto, na segunda coluna, é o que vai depois de `dotnet new`.

## Começar

| Comando | Faz |
| --- | --- |
| `dotnet run ola.cs` | Roda um arquivo, sem projeto |
| `dotnet project convert ola.cs` | Transforma o arquivo em projeto |
| `dotnet new webapi -n Api` | Cria uma API |
| `dotnet new sln` | Cria a solução |
| `dotnet sln add Api` | Põe o projeto na solução |
| `dotnet new gitignore` | O que o Git deve ignorar |
| `dotnet new globaljson --sdk-version 10.0.405` | Fixa a versão do SDK |

## Dia a dia

| Comando | Faz |
| --- | --- |
| `dotnet watch` | Roda, e recarrega ao salvar |
| `dotnet run --project Api -- --porta 80` | Depois do `--`, é para o **seu** programa |
| `dotnet build` | Compila |
| `dotnet build -warnaserror` | Aviso vira erro |
| `dotnet clean` | Apaga o compilado |
| `dotnet format` | Arruma o código |
| `dotnet format --verify-no-changes` | Só confere, para o robô |

## Pacotes

| Comando | Faz |
| --- | --- |
| `dotnet package add Dapper` | Instala |
| `dotnet package remove Dapper` | Tira |
| `dotnet package list --outdated` | O que tem versão nova |
| `dotnet package list --vulnerable --include-transitive` | O que tem falha conhecida |
| `dotnet package search polly` | Procura |
| `dotnet nuget why Api Newtonsoft.Json` | Quem trouxe este pacote? |
| `dotnet reference add ../Dominio` | Liga a outro projeto |

Nas versões até a 9, a ordem era outra: `dotnet add package Dapper`. Ainda funciona.

## Testar

| Comando | Faz |
| --- | --- |
| `dotnet test` | Todos |
| `dotnet test --filter "Nome~Desconto"` | Só os que têm isso no nome |
| `dotnet watch test` | De novo, a cada mudança |
| `dotnet test --list-tests` | Só a lista |

As opções de filtro mudam conforme a plataforma de testes. Com a nova, a *Microsoft Testing Platform*, veja `dotnet test -h`.

## Publicar

| Comando | Faz |
| --- | --- |
| `dotnet publish -c Release -o saida` | A pasta que vai ao servidor |
| `… -r linux-x64 --self-contained` | Leva o .NET junto |
| `… -p:PublishSingleFile=true` | Um arquivo só |
| `… -p:PublishAot=true` | Nativo, abre na hora |
| `… /t:PublishContainer` | Uma imagem, sem Dockerfile |
| `dotnet pack` | Um pacote NuGet |

## Segredos e certificado

| Comando | Faz |
| --- | --- |
| `dotnet user-secrets init` | Liga os segredos locais no projeto |
| `dotnet user-secrets set "Smtp:Senha" "…"` | Guarda fora da pasta do código |
| `dotnet dev-certs https --trust` | Certificado de desenvolvimento |

## Ferramentas

| Comando | Faz |
| --- | --- |
| `dotnet tool install dotnet-ef` | Instala, e anota no projeto |
| `dotnet tool restore` | Instala as que o projeto anota |
| `dnx dotnet-counters` | Roda **sem** instalar |
| `dotnet-counters monitor -p PID` | Números ao vivo de um programa |
| `dotnet-trace`, `dotnet-dump` | Onde gasta, e o que há na memória |

> [!atencao] Debug no ar
>
> `dotnet run` usa **Debug**. Para medir, e para publicar, peça `-c Release`. O `publish` já usa Release por padrão desde o .NET 8.
