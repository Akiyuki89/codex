> [!definicao]
>
> Um **monólito modular** é **um** programa, com **uma** publicação, dividido por dentro em **módulos** que não se misturam. Pedidos, Entregas e Cobrança têm cada um as suas classes e tabelas. Conversam só por uma **porta combinada**.

> [!analogia] O prédio de apartamentos
>
> Um prédio só, um portão, um endereço. Dentro, apartamentos. A vizinha do 12 não entra na sua cozinha para pegar sal: **toca a campainha**. Você pode reformar a sala sem avisar o prédio. Casas separadas dariam mais liberdade, e cada uma pediria **o próprio** muro, portão e conta de água.

```animacao
predio-e-moradores-cs
```

## A planta

```arvore
Lavanderia
├── Lavanderia.Api
│   └── Program.cs
├── Pedidos
│   ├── Pedidos.Contratos
│   └── Pedidos
└── Entregas
    ├── Entregas.Contratos
    └── Entregas
```

Cada módulo são **dois** projetos. `Contratos` é a campainha: interfaces e records, sem nenhuma regra. O outro é o apartamento, com quase tudo `internal`.

## A campainha

```csharp Entregas.Contratos/IEntregas.cs
namespace Entregas.Contratos;

public record PrazoDeEntrega(string Bairro, int Dias);
public interface IEntregas { PrazoDeEntrega Prazo(string bairro); }
```

```csharp Entregas/Modulo.cs
using Entregas.Contratos;
using Microsoft.Extensions.DependencyInjection;
namespace Entregas;

public static class Modulo   // a única classe pública
{
    public static IServiceCollection AddEntregas(this IServiceCollection s) =>
        s.AddSingleton<Rotas>().AddScoped<IEntregas, Servico>();
}

internal class Servico(Rotas rotas) : IEntregas
{
    public PrazoDeEntrega Prazo(string bairro) => new(bairro, rotas.DiasAte(bairro));
}

internal class Rotas { public int DiasAte(string bairro) => bairro == "Centro" ? 1 : 3; }   // cozinha: ninguém vê
```

```csharp Pedidos/Modulo.cs
using Entregas.Contratos;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
namespace Pedidos;

public static class Modulo
{
    public static void MapPedidos(this IEndpointRouteBuilder app) =>
        app.MapGet("/pedidos/{id:int}/previsao", (int id, string bairro, IEntregas entregas) =>   // tocou a campainha
            new { id, entregas.Prazo(bairro).Dias });
}
```

```csharp Api/Program.cs
using Entregas;
using Pedidos;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Services.AddEntregas();
var app = builder.Build();
app.MapPedidos();
app.Run();
```

```bash
curl -s "localhost:5000/pedidos/7/previsao?bairro=Norte"; echo
```

```text saída
{"id":7,"dias":3}
```

O módulo de Pedidos referencia **só os contratos** de Entregas. Entrar na cozinha não compila:

```csharp Pedidos/Atalho.cs
namespace Pedidos;
class Atalho { int Dias() => new Entregas.Rotas().DiasAte("Norte"); }
```

O resultado:

```text saída do compilador
error CS0234: The type or namespace name 'Rotas' does not exist in the namespace 'Entregas' (are you missing an assembly reference?) 
```

## As tabelas também

É onde a maioria falha. O código está separado, e um `JOIN` atravessa tudo. Dê a cada módulo um **schema** do PostgreSQL e o seu próprio `DbContext`:

```csharp trecho
internal class EntregasDb(DbContextOptions<EntregasDb> o) : DbContext(o)
{
    protected override void OnModelCreating(ModelBuilder m) => m.HasDefaultSchema("entregas");
}
```

| Preciso de | Faça |
| --- | --- |
| Um dado do outro módulo, agora | Pergunte pela interface do contrato |
| Reagir a algo que aconteceu lá | Ouça um evento, de preferência com [outbox](/conceitos/outbox-em-csharp) |
| Um relatório que junta tudo | Uma leitura à parte, feita para isso |

Não há chave estrangeira entre schemas de módulos diferentes. Guarda-se só o `Id`.

## Por que não microsserviços logo?

| | Monólito modular | Microsserviços |
| --- | --- | --- |
| Chamada entre partes | Nanossegundos, não falha | Rede: demora e falha |
| Transação | Uma | Nenhuma em comum |
| Publicar | Um de cada vez, tudo junto | Independentes |
| Fronteira errada | Mover arquivos | Mover times, dados e contratos |

A última linha decide. No começo, ninguém acerta as fronteiras. Aqui, corrigir custa uma tarde.

E se um dia Entregas precisar crescer sozinha? Ela já tem contrato, tabelas e testes próprios. Troca-se a implementação de `IEntregas` por um cliente HTTP.

> [!nao] `InternalsVisibleTo`
>
> Ele abre os `internal` para outro projeto. Use para o projeto de **testes** do módulo. Usá-lo para outro módulo é fazer uma cópia da chave.

> [!atencao] Um módulo chamado Comum
>
> Se Pedidos e Entregas dependem de `Comum`, e todo dia alguém põe algo lá, os apartamentos ganharam uma parede a menos. Ali, só tipos muito estáveis, como `Dinheiro` e `Cpf`.
