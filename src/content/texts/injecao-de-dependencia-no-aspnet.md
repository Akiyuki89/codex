> [!definicao]
>
> **Injeção de dependência** é receber pronto aquilo de que você precisa, em vez de criar lá dentro. A classe declara no construtor "preciso de um avisador", e o ASP.NET entrega um. O lugar onde as peças são registradas se chama **contêiner de serviços**.

> [!analogia] O avental no gancho
>
> Quando a passadeira chega para trabalhar, ela não costura o próprio avental nem compra o ferro. Ela diz: "preciso de um avental e de um ferro". A Rute já deixou tudo combinado e **entrega na porta**. Se amanhã o ferro for de outra marca, a passadeira nem precisa saber.

```animacao
avental-no-gancho-cs
```

## O problema

Veja uma classe que cria o que usa:

```csharp trecho
public class Balcao
{
    private readonly AvisoPorSms aviso = new("chave-do-sms", "11-5555-0000");
}
```

Três dores nascem dessa linha. Para trocar SMS por e-mail, é preciso mexer no balcão. Para testar o balcão, sai um SMS de verdade. E a chave do serviço ficou no meio do código.

## A solução em três passos

**1. Um contrato**, dizendo o que se espera. **2. Uma classe** que cumpre. **3. Um registro** ligando os dois:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddScoped<IAviso, AvisoNoConsole>();
builder.Services.AddScoped<Balcao>();

var app = builder.Build();

app.MapPost("/pedidos/{id:int}/pronto", (int id, Balcao balcao) => balcao.MarcarPronto(id));

app.Run();

public interface IAviso
{
    void Enviar(string cliente, string texto);
}

public class AvisoNoConsole : IAviso
{
    public void Enviar(string cliente, string texto) =>
        Console.WriteLine($"[aviso para {cliente}] {texto}");
}

public class Balcao(IAviso aviso)
{
    public string MarcarPronto(int id)
    {
        aviso.Enviar("Célia", $"o pedido {id} está pronto");
        return $"pedido {id} marcado";
    }
}
```

```bash
curl -s -X POST localhost:5000/pedidos/7/pronto; echo
```

```text saída
pedido 7 marcado
[aviso para Célia] o pedido 7 está pronto
```

Repare que ninguém escreveu `new Balcao(...)`. O endpoint pediu um `Balcao`. Para montá-lo, o ASP.NET viu que faltava um `IAviso`, olhou no registro, criou um `AvisoNoConsole` e encaixou tudo.

**Como o pedido é montado**

```fluxo
O endpoint pede Balcao | Está registrado?
Balcao pede IAviso | Quem atende IAviso?
O registro responde | AvisoNoConsole
O ASP.NET cria os dois | De dentro para fora
```

## Trocar sem mexer no balcão

Chegou o serviço de e-mail? Só uma linha muda:

```csharp trecho
builder.Services.AddScoped<IAviso, AvisoPorEmail>();
```

## Onde dá para pedir

| Lugar | Como |
| --- | --- |
| Construtor de uma classe registrada | `class Balcao(IAviso aviso)` |
| Endpoint | Um parâmetro a mais na função |
| Controller | No construtor |
| Middleware | Nos parâmetros do `InvokeAsync` |
| No início do programa | `using var s = app.Services.CreateScope();` e então `s.ServiceProvider.GetRequiredService<T>()` |

## O erro que todo mundo encontra

Esqueceu de registrar? O recado é este:

```text saída
Unable to resolve service for type 'IAviso' while attempting to activate 'Balcao'.
```

Leia de trás para frente: ao montar o `Balcao`, faltou alguém para atender `IAviso`. Em desenvolvimento isso aparece logo ao ligar, antes do primeiro cliente.

> [!nao] Não peça o contêiner inteiro
>
> Receber `IServiceProvider` e sair buscando peças lá dentro esconde do que a classe precisa. Quem lê o construtor tem de enxergar a lista completa. Se ela ficou com oito itens, a classe está fazendo coisa demais.

> [!atencao] Interface para tudo?
>
> Não precisa. `Balcao` foi registrado sem interface e funciona. Crie interface quando existe mais de uma versão (SMS e e-mail), quando a peça fala com o mundo lá fora ou quando o teste precisa de uma de mentira.
