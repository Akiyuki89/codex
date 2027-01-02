> [!definicao]
>
> Um **Dockerfile** é a receita de uma **imagem**: um pacote com a API, o .NET e o pedaço de Linux de que ela precisa. Quem tiver a imagem roda a API **igual a você**. A receita do .NET tem duas etapas: uma cozinha grande, com o SDK, e uma bandeja pequena, só com o necessário.

> [!analogia] A mudança em caixas
>
> Para mudar de casa, você não leva a **oficina do marceneiro** que fez o armário. Leva o armário. E arruma as caixas com esperto: o que **quase nunca muda** vai embaixo, e o que você mexe todo dia, em cima. Assim, trocar uma camiseta não desmonta a pilha inteira.

```animacao
mudanca-em-caixas-cs
```

## A receita

```csharp Program.cs
var app = WebApplication.Create(args);
app.MapGet("/", () => $"lavanderia aberta, usuário {Environment.UserName}");
app.Run();
```

```dockerfile Dockerfile
# 1. a cozinha: tem o SDK, e não vai para a produção
FROM mcr.microsoft.com/dotnet/sdk:10.0-alpine AS cozinha
WORKDIR /src
COPY *.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish --no-restore -o /pronto

# 2. a bandeja: só o .NET para rodar, e a sua pasta
FROM mcr.microsoft.com/dotnet/aspnet:10.0-alpine
WORKDIR /app
COPY --from=cozinha /pronto .
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Lavanderia.dll"]
```

```text arquivo .dockerignore
bin
obj
.git
**/appsettings.Development.json
```

```bash
docker build -t lavanderia .
docker run -d --name api -p 5000:8080 lavanderia
curl localhost:5000
```

```text saída
lavanderia aberta, usuário app
```

## O tamanho de cada etapa

```bash
docker images
```

```text saída
mcr.microsoft.com/dotnet/sdk:10.0-alpine  1.12GB
lavanderia:latest                         187MB
```

A cozinha fica de fora. Menos tamanho é também menos coisa para atacar, e menos tempo para baixar.

## Por que copiar o .csproj antes

O Docker guarda cada passo. Se nada mudou até ali, ele **pula**. Mude só o `Program.cs`, e construa de novo:

```bash
echo '// mudei' >> Program.cs
docker build --progress plain -t lavanderia . 2>&1 | grep -E 'CACHED|DONE [0-9.]+s$'
```

```text saída
guardado   [cozinha 2/6] WORKDIR /src
guardado   [cozinha 3/6] COPY *.csproj .
guardado   [cozinha 5/6] COPY . .
guardado   [stage-1 2/3] WORKDIR /app
guardado   [cozinha 4/6] RUN dotnet restore
guardado   [cozinha 6/6] RUN dotnet publish --no-restore -o /pronto
guardado   [stage-1 3/3] COPY --from=cozinha /pronto .
```

O `restore` só repete quando o `.csproj` muda. Ele, que baixa as bibliotecas, ficou **guardado**. Com tudo copiado de uma vez, ele rodaria a cada vírgula trocada. Até a última cópia foi pulada: um comentário não muda o programa compilado.

## Qual imagem de base

| Final do nome | Traz |
| --- | --- |
| `10.0` | Debian ou Ubuntu comum, a mais compatível |
| `10.0-alpine` | Bem pequena. Outra biblioteca de C por baixo |
| `10.0-noble-chiseled` | Ubuntu sem terminal nem instalador: quase nada para atacar |
| `…-extra` | A mesma, com acentos, idiomas e fusos |

Se a API formata datas e dinheiro em português, confira: as versões mínimas **não trazem** os idiomas. Ou use a `-extra`, ou instale o pacote `icu-libs`.

## A porta

Desde o .NET 8, a imagem escuta na **8080**, e não na 80, porque um usuário comum não pode abrir portas baixas. Para mudar: `ASPNETCORE_HTTP_PORTS=9000`.

## Vários projetos na solução

Copie **todos** os `.csproj`, cada um na sua pasta, o `Directory.Packages.props` e o `NuGet.config`, antes do `restore`. É chato de manter. Para isso, existe o [jeito sem Dockerfile](/conceitos/imagem-sem-dockerfile-com-dotnet-publish).

> [!nao] O certificado fica fora
>
> Dentro do container, use HTTP. Quem cuida do HTTPS é o proxy, na frente. Pôr certificado dentro da imagem obriga a refazê-la a cada renovação.

> [!atencao] Segredos na receita
>
> `ENV Senha=…` e `COPY .env .` ficam gravados para sempre em uma camada, mesmo que você apague no passo seguinte. Segredo entra na hora de **rodar**, por variável ou cofre.
