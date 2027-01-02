> [!definicao]
>
> O **YARP** é uma biblioteca da Microsoft para montar um **proxy reverso**: um programa que fica **na frente** dos outros, recebe cada pedido e repassa a quem cuida daquilo. Quem está de fora vê um endereço só.

> [!analogia] A recepção do hospital
>
> Você não sai procurando a sala do raio X. Para na **recepção**, diz o que tem, e ela indica: segundo andar, sala 4. Se a sala 4 está cheia, manda para a 5. Se a 5 **fechou**, ninguém mais é enviado para lá. Ela confere o seu documento na entrada. Mas não dá **diagnóstico**.

```animacao
recepcao-do-hospital-cs
```

## Duas rotas, três destinos

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddReverseProxy().LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));
var app = builder.Build();

app.MapReverseProxy();

// os serviços de verdade seriam outros programas; aqui, de mentira, no mesmo
app.MapGet("/copia-a/pedidos/{id}", (string id) => $"pedido {id}, pela cópia A");
app.MapGet("/copia-b/pedidos/{id}", (string id) => $"pedido {id}, pela cópia B");
app.MapGet("/entregas-v1/rotas", (HttpRequest r) => $"rotas de hoje (X-Loja: {r.Headers["X-Loja"]})");
app.Run();
```

```json appsettings.json
{
  "ReverseProxy": {
    "Routes": {
      "pedidos":  { "ClusterId": "pedidos",  "Match": { "Path": "/api/pedidos/{**resto}" },
                    "Transforms": [ { "PathRemovePrefix": "/api" } ] },
      "entregas": { "ClusterId": "entregas", "Match": { "Path": "/api/entregas/{**resto}" },
                    "Transforms": [ { "PathPattern": "/{**resto}" }, { "RequestHeader": "X-Loja", "Set": "rute" } ] }
    },
    "Clusters": {
      "pedidos":  { "LoadBalancingPolicy": "RoundRobin",
                    "Destinations": { "a": { "Address": "http://localhost:5000/copia-a/" },
                                      "b": { "Address": "http://localhost:5000/copia-b/" } } },
      "entregas": { "Destinations": { "unica": { "Address": "http://localhost:5000/entregas-v1/" } } }
    }
  }
}
```

```bash
for i in 1 2 3; do curl -s localhost:5000/api/pedidos/7; echo; done
curl -s localhost:5000/api/entregas/rotas; echo
curl -s -o /dev/null -w "%{http_code}\n" localhost:5000/api/outra-coisa
```

```text saída
pedido 7, pela cópia B
pedido 7, pela cópia A
pedido 7, pela cópia B
rotas de hoje (X-Loja: rute)
404
```

As cópias A e B se revezaram. Mudou o `appsettings.json`? O YARP **relê** sozinho, sem reiniciar.

## Os nomes

| Peça | Responde |
| --- | --- |
| **Route** | Que pedidos? Por caminho, host, cabeçalho ou método |
| **Cluster** | Qual serviço, e como dividir entre as cópias |
| **Destination** | Cada cópia, com o endereço |
| **Transform** | O que mudar no caminho e nos cabeçalhos |

## Cópia doente

```json trecho do cluster
"HealthCheck": { "Active": { "Enabled": true, "Interval": "00:00:10", "Path": "/saude" } }
```

Ele visita cada cópia e tira da lista a que não responde.

## O que pôr na recepção

Por ser um ASP.NET comum, tudo que você já sabe vale: `RequireAuthorization`, limite de requisições, CORS, logs, certificado. Bons moradores:

- conferir login, para que nada sem crachá passe;
- limitar por cliente;
- guardar o token longe do navegador: o **BFF**, um gateway por aplicativo, com cookie de um lado e token do outro.

Maus moradores: juntar respostas de quatro serviços com regras, calcular desconto, falar com banco.

## Trocar um sistema velho aos poucos

Este é o melhor uso para muita gente. O YARP fica na frente do sistema antigo e repassa **tudo** para ele. Cada rota reescrita passa a ir para o novo. Um dia, a última rota muda, e o antigo é desligado. Chama-se **figueira estranguladora**, e a Microsoft recomenda esse caminho para [sair do .NET Framework](/conceitos/migrar-do-dotnet-framework).

## YARP, Nginx ou o da nuvem?

```ramos
Preciso de lógica em C# na entrada?
Sim: login próprio, regras por cliente -> YARP
Não, e tenho um servidor -> Nginx ou Caddy
Não, e estou na nuvem -> O gateway do provedor
Estou no Kubernetes -> O gateway do próprio cluster
```

> [!nao] Ponto único de falha
>
> Ele caiu, **tudo** caiu. Rode ao menos duas cópias e publique com mais cuidado que o resto.

> [!atencao] Quem é o cliente?
>
> Os serviços de trás passam a ver o IP **do gateway**. O YARP manda o original em `X-Forwarded-For`. O serviço precisa ligar `UseForwardedHeaders` e confiar **só** no endereço do gateway.
