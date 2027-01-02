> [!definicao]
>
> **gRPC** é um jeito de um programa chamar um **método de outro**, pela rede, quase como se fosse local. O contrato fica em um arquivo **`.proto`**. Dele, o .NET gera o servidor e o cliente, e as mensagens viajam em **binário**, menores que JSON.

> [!analogia] O interfone com botões
>
> No prédio, o interfone tem botões: "portaria", "garagem". Você aperta, e a pessoa **certa** atende. Não precisa de endereço, saudação ou carta. Os botões são **os mesmos nos dois lados**, porque saíram da mesma planta. E a linha pode ficar **aberta**, com a portaria avisando cada visita que chega.

```animacao
interfone-com-botoes-cs
```

## O contrato

```proto coletas.proto
syntax = "proto3";
option csharp_namespace = "Lavanderia";

service Coletas {
  rpc Agendar (Pedido) returns (Resposta);
  rpc Acompanhar (Codigo) returns (stream Passo);   // responde várias vezes
}

message Pedido   { string cliente = 1; double quilos = 2; }
message Resposta { int32 codigo = 1; }
message Codigo   { int32 codigo = 1; }
message Passo    { string texto = 1; }
```

Os números são a **identidade** de cada campo na mensagem. O nome nem viaja. Por isso um número, depois de publicado, **nunca** muda nem é reaproveitado.

## Servidor e cliente

```csharp Program.cs
using Grpc.Core;
using Grpc.Net.Client;
using Lavanderia;
using Microsoft.AspNetCore.Server.Kestrel.Core;

if (args is ["cliente", var endereco])
{
    using var canal = GrpcChannel.ForAddress(endereco);      // um canal por servidor, reaproveitado
    var coletas = new Coletas.ColetasClient(canal);

    var r = await coletas.AgendarAsync(new Pedido { Cliente = "Ana", Quilos = 4 }, deadline: DateTime.UtcNow.AddSeconds(3));
    Console.WriteLine($"agendada: {r.Codigo}");

    using var linha = coletas.Acompanhar(new Codigo { Codigo_ = r.Codigo });
    await foreach (var passo in linha.ResponseStream.ReadAllAsync()) Console.WriteLine($"  {passo.Texto}");

    try { await coletas.AgendarAsync(new Pedido { Cliente = "Davi", Quilos = -1 }); }
    catch (RpcException e) { Console.WriteLine($"{e.StatusCode}: {e.Status.Detail}"); }
    return;
}

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.WebHost.ConfigureKestrel(k => k.ConfigureEndpointDefaults(e => e.Protocols = HttpProtocols.Http2));   // sem TLS, só HTTP/2
builder.Services.AddGrpc();
var app = builder.Build();
app.MapGrpcService<ColetasServico>();
app.Run();

class ColetasServico : Coletas.ColetasBase
{
    public override Task<Resposta> Agendar(Pedido p, ServerCallContext c) => p.Quilos > 0
        ? Task.FromResult(new Resposta { Codigo = 7 })
        : throw new RpcException(new Status(StatusCode.InvalidArgument, "quilos precisa ser maior que zero"));

    public override async Task Acompanhar(Codigo k, IServerStreamWriter<Passo> linha, ServerCallContext c)
    {
        foreach (var texto in new[] { "motorista saiu", "chegou no portão", "coletado" })
        {
            await linha.WriteAsync(new Passo { Texto = texto }, c.CancellationToken);
            await Task.Delay(50, c.CancellationToken);
        }
    }
}
```

```bash
dotnet run -- cliente http://localhost:5000
```

```text saída
agendada: 7
  motorista saiu
  chegou no portão
  coletado
InvalidArgument: quilos precisa ser maior que zero
```

No `.csproj`, uma linha liga a geração de código:

```xml trecho
<Protobuf Include="coletas.proto" GrpcServices="Server" />
```

No projeto do cliente, o mesmo arquivo com `GrpcServices="Client"`.

## Quatro formas de conversa

| Tipo | Quem manda várias | Exemplo |
| --- | --- | --- |
| Comum | Ninguém | Agendar |
| Do servidor | Servidor | Acompanhar a coleta |
| Do cliente | Cliente | Mandar mil leituras de sensor |
| Dupla | Os dois, ao mesmo tempo | Conversa |

## Prazo

O gRPC **não tem prazo padrão**: sem `deadline`, a chamada espera para sempre. Com ele, o aviso de desistência chega **até o servidor**, que pode parar o que fazia.

## gRPC ou JSON?

| | gRPC | API com JSON |
| --- | --- | --- |
| Entre serviços seus | Ótimo | Bom |
| No navegador | Só com **gRPC-Web**, um intermediário | Natural |
| Ver com `curl` | Precisa do `grpcurl` | Natural |
| Contrato | Obrigatório | Opcional, com OpenAPI |
| Mandar aos poucos | Embutido | À parte |

Para terceiros, JSON. Entre dois serviços seus que conversam muito, gRPC.

## Mudar sem quebrar

Acrescentar um campo com número novo é seguro: quem é antigo ignora. Tirar também, desde que o número fique reservado: `reserved 2;`. Trocar o tipo de um campo quebra, e às vezes **sem erro**: o valor chega errado.

> [!nao] Dinheiro em `double`
>
> O `.proto` não tem `decimal`. Mande centavos em `int64`, ou um texto. O `double` acima é para quilos, onde um milésimo não vira reclamação.

> [!atencao] Balanceador
>
> O HTTP/2 mantém **uma** conexão para muitas chamadas. Um balanceador comum prende todas em um servidor só. Use um que entenda HTTP/2, como o [YARP](/conceitos/yarp-um-gateway-em-dotnet), ou balanceie no cliente.
