> [!definicao]
>
> O **tempo de vida** diz **quantas cópias** de um serviço o ASP.NET cria e quando joga fora. São três opções: uma para sempre (*singleton*), uma por pedido (*scoped*) ou uma nova a cada uso (*transient*).

> [!analogia] Máquina, cesto e luva
>
> A **máquina de lavar** é uma só, e todos os clientes dividem: *singleton*. O **cesto** é um por cliente: enquanto a roupa da Célia anda pela lavanderia, o cesto é dela, e depois volta vazio: *scoped*. A **luva descartável** é nova a cada tarefa: *transient*. Ninguém compra uma máquina por cliente, e ninguém mistura dois clientes no mesmo cesto.

```animacao
maquina-cesto-e-luva-cs
```

## Ver com os próprios olhos

Cada serviço ganha um número quando nasce. Dentro de um pedido, peço cada um duas vezes:

```csharp Program.cs
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<Maquina>();
builder.Services.AddScoped<Cesto>();
builder.Services.AddTransient<Luva>();

var app = builder.Build();

app.MapGet("/", (Maquina m1, Maquina m2, Cesto c1, Cesto c2, Luva l1, Luva l2) =>
    $"máquina {m1.N} e {m2.N} | cesto {c1.N} e {c2.N} | luva {l1.N} e {l2.N}\n");

app.Run();

class Maquina { static int total; public int N { get; } = ++total; }
class Cesto   { static int total; public int N { get; } = ++total; }
class Luva    { static int total; public int N { get; } = ++total; }
```

```bash
curl -s localhost:5000
curl -s localhost:5000
```

```text saída
máquina 1 e 1 | cesto 1 e 1 | luva 1 e 2
máquina 1 e 1 | cesto 2 e 2 | luva 3 e 4
```

A máquina é sempre a 1. O cesto é o mesmo dentro do pedido e muda no seguinte. A luva muda toda vez.

## Qual escolher

| Tempo de vida | Use para | Exemplos |
| --- | --- | --- |
| `AddSingleton` | Coisa cara de criar, sem dado de cliente, segura para muitos ao mesmo tempo | Cache, configuração, relógio |
| `AddScoped` | Trabalho de um pedido | Banco de dados, regras de negócio |
| `AddTransient` | Peça leve e sem memória | Um formatador, um calculador |

Na dúvida, comece com `AddScoped`.

## O erro clássico: cesto preso na máquina

Se um singleton pede um scoped, o cesto do primeiro cliente fica **preso para sempre** dentro da máquina, e todos os outros passam a usar o mesmo. Com um banco de dados, isso mistura clientes e quebra sob movimento. O ASP.NET se recusa a ligar quando percebe:

```csharp trecho
builder.Services.AddScoped<Cesto>();
builder.Services.AddSingleton<Maquina>();

class Maquina(Cesto cesto);
```

O resultado:

```text saída
Cannot consume scoped service 'Cesto' from singleton 'Maquina'.
```

Essa conferência só vem ligada no ambiente de **desenvolvimento**. Outro motivo para nunca testar só em produção.

Quando um singleton precisa mesmo de um banco, ele abre um escopo na hora e fecha em seguida:

```csharp trecho
public class Maquina(IServiceScopeFactory escopos)
{
    public async Task LavarAsync()
    {
        using var escopo = escopos.CreateScope();
        var banco = escopo.ServiceProvider.GetRequiredService<LavanderiaContext>();
        // usa o banco e devolve no fim
    }
}
```

## Quem joga fora

Se o serviço implementa `IDisposable`, o ASP.NET chama `Dispose` sozinho: no fim do pedido para scoped e transient, ao desligar para singleton. Não chame `Dispose` em algo que você recebeu pronto. Quem empresta é que recolhe.

> [!nao] Singleton com lista dentro
>
> Um singleton é usado por vários pedidos **ao mesmo tempo**. Uma `List` comum lá dentro corrompe. Use uma [coleção para várias threads](/conceitos/colecoes-para-varias-threads-em-csharp) ou guarde no banco.

> [!atencao] Transient que se acumula
>
> Um transient com `Dispose` pedido direto no contêiner principal só é recolhido quando o programa desliga. Peça sempre de dentro de um escopo.
