> [!definicao]
>
> O SDK do .NET sabe montar uma **imagem de container** sozinho. Ele publica a API, baixa a base certa, põe a pasta em cima e entrega pronta. Sem Dockerfile, e sem precisar do Docker na máquina que constrói.

> [!analogia] O bolo da caixinha
>
> Fazer do zero permite escolher tudo, e errar tudo. Na **caixinha**, a farinha já vem medida: você diz o sabor, e sai um bom bolo. Quer recheio de três andares? Aí, volte à receita.

```animacao
bolo-da-caixinha-cs
```

## Um comando

```csharp Program.cs
var app = WebApplication.Create(args);
app.MapGet("/", () => $"lavanderia aberta, usuário {Environment.UserName}");
app.Run();
```

```xml Lavanderia.csproj
<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <ContainerRepository>lavanderia</ContainerRepository>
    <ContainerImageTags>1.4.0;latest</ContainerImageTags>
    <ContainerFamily>noble-chiseled</ContainerFamily>
  </PropertyGroup>
</Project>
```

```bash
dotnet publish -t:PublishContainer
```

```text saída
  Building image 'lavanderia' with tags '1.4.0,latest' on top of base image 'mcr.microsoft.com/dotnet/aspnet:10.0-noble-chiseled-extra'.
  Pushed image 'lavanderia:1.4.0, latest' to local registry via 'docker'.
```

Ele escolheu a base sozinho: viu que é uma API web, qual o .NET, e acrescentou a `-extra`, porque o projeto não desligou os idiomas.

## Rodar

```bash
docker run -d --rm --name api -p 5000:8080 lavanderia:1.4.0
curl localhost:5000
docker exec api sh
```

```text saída
lavanderia aberta, usuário app
exec: "sh": executable file not found in $PATH
```

O usuário já é o **`app`**, e não o root. E não há terminal lá dentro: quem invadir a API não encontra nem um `sh` para começar. O nome disso é imagem *chiseled*, talhada.

## Mandar direto para um registro

```bash terminal
docker login ghcr.io
dotnet publish -t:PublishContainer -p:ContainerRegistry=ghcr.io -p:ContainerRepository=minha-loja/api
```

Sobe direto, sem guardar na máquina. Muito útil no CI, em que às vezes não há Docker. Sem Docker e sem registro, ele grava um arquivo: `-p:ContainerArchiveOutputPath=imagem.tar.gz`.

## Para dois processadores

```xml trecho do .csproj
<RuntimeIdentifiers>linux-x64;linux-arm64</RuntimeIdentifiers>
```

Sai uma imagem que serve no servidor comum e no ARM, que costuma ser mais barato. Com o Dockerfile, isso pede mais ferramentas.

## Opções que mais se usam

| No .csproj | Faz |
| --- | --- |
| `ContainerFamily` | `alpine`, `noble`, `noble-chiseled` |
| `ContainerBaseImage` | Troca a base inteira |
| `ContainerPort` | Anuncia outra porta |
| `ContainerEnvironmentVariable` | Uma variável fixa |
| `ContainerUser` | Outro usuário |
| `ContainerLabel` | Etiquetas de versão e origem |

## Quando volta o Dockerfile

```ramos
A imagem precisa de quê?
Só da API -> dotnet publish
De um programa do sistema, como ffmpeg -> Dockerfile
De uma etapa de Node, para compilar a tela -> Dockerfile
De uma base da empresa, já pronta -> dotnet publish, com ContainerBaseImage
```

Não há como escrever `RUN apk add`. O SDK só **empilha arquivos**; ele não executa nada dentro da imagem. Por isso não precisa do Docker.

> [!nao] Depurar sem terminal
>
> `docker exec` não serve em uma imagem talhada. Use os registros, e um container de **depuração** ao lado, com `docker debug` ou `kubectl debug`. Se precisar mesmo entrar, troque a família para `alpine` por um dia.

> [!atencao] Etiqueta latest
>
> Use sempre uma versão ou o código do commit. Com `latest`, ninguém sabe o que está rodando, e voltar atrás vira adivinhação.
