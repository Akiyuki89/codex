> [!definicao]
>
> O **Docker Compose** lê um arquivo com a lista de containers e liga todos com **um comando**. Para uma API .NET, o caso mais comum é a API e o Postgres. Serve para desenvolver, para testar, e até para um servidor pequeno.

> [!analogia] A república
>
> Cada estudante tem o seu quarto, e a casa tem uma **lista na porta**. Ninguém decora o número do quarto: grita "ô, banco!", e ele responde. Se alguém muda de quarto, o nome é o mesmo. E as coisas importantes ficam no **armário da casa**, e não no quarto de quem vai embora.

```animacao
republica-e-armario-cs
```

## A API

```csharp Program.cs
using Npgsql;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.SetMinimumLevel(LogLevel.Warning);
builder.Services.AddNpgsqlDataSource(builder.Configuration.GetConnectionString("Loja")!);
var app = builder.Build();

await using (var c = app.Services.GetRequiredService<NpgsqlDataSource>().CreateCommand("create table if not exists pedidos (id serial, cliente text)"))
    await c.ExecuteNonQueryAsync();

app.MapPost("/pedidos/{cliente}", async (string cliente, NpgsqlDataSource banco) =>
{
    await using var c = banco.CreateCommand("insert into pedidos (cliente) values ($1)");
    c.Parameters.AddWithValue(cliente);
    await c.ExecuteNonQueryAsync();
});
app.MapGet("/pedidos", async (NpgsqlDataSource banco) =>
    $"{await banco.CreateCommand("select count(*) from pedidos").ExecuteScalarAsync()} pedidos guardados\n");
app.Run();
```

## A lista

```yaml compose.yaml
services:
  api:
    build: .
    ports: ["127.0.0.1:5000:8080"]
    environment:
      ConnectionStrings__Loja: Host=banco;Database=loja;Username=loja;Password=${SENHA_DO_BANCO}
    depends_on:
      banco: { condition: service_healthy }      # espera o banco RESPONDER

  banco:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: loja
      POSTGRES_DB: loja
      POSTGRES_PASSWORD: ${SENHA_DO_BANCO}
    volumes: [dados:/var/lib/postgresql/data]    # o armário da casa
    healthcheck:
      test: pg_isready -U loja
      interval: 1s
      retries: 30

volumes:
  dados:
```

O endereço do banco é **`banco`**, o nome do serviço. Não é `localhost`: dentro do container da API, `localhost` é ela mesma. É o tropeço número um de todo mundo.

```bash
export SENHA_DO_BANCO=so-na-minha-maquina
docker compose up -d --build --wait
curl -X POST localhost:5000/pedidos/Ana; curl -X POST localhost:5000/pedidos/Davi
curl localhost:5000/pedidos
echo "--- apagando os containers e ligando de novo"
docker compose down; docker compose up -d --wait
curl localhost:5000/pedidos
```

```text saída
2 pedidos guardados
--- apagando os containers e ligando de novo
2 pedidos guardados
```

Os containers sumiram, e os pedidos ficaram: estavam no **volume**. Já o `docker compose down -v` apaga o volume também. Esse `-v` merece respeito.

## Esperar direito

`depends_on` sozinho só espera o container **ligar**. O Postgres leva uns segundos para aceitar conexões, e a API cai antes. O `condition: service_healthy`, junto do `healthcheck`, resolve. E a API ainda precisa saber **tentar de novo**: o banco também reinicia em um dia comum.

## Para desenvolver

Muita gente roda **só o banco** no Compose, e a API no editor, com o depurador. Aí, sim, o endereço é `localhost`, com a porta publicada.

```bash terminal
docker compose up -d banco
dotnet watch
```

## No servidor

Dá para usar em um servidor só, com três cuidados: `restart: unless-stopped`, imagem com **versão** em vez de `build`, e a porta do banco **sem publicar**. Quem escreve `5432:5432` em um servidor abre o banco para a internet, e o Docker passa por cima do firewall comum do Linux.

> [!nao] Onde fica a senha
>
> Em um arquivo `.env`, ao lado do `compose.yaml`, e **fora do Git**. Ponha no repositório um `.env.exemplo`, sem valores.

> [!atencao] Compose ou Aspire?
>
> O [Aspire](/conceitos/o-que-e-o-aspire) faz o mesmo para desenvolver, com painel e sem container para a API. O Compose é mais conhecido, vale para qualquer linguagem, e roda no servidor.
