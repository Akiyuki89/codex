> [!definicao]
>
> O sistema é dividido pelo **motivo de mudar**. As regras da lavanderia mudam quando a Rute muda de ideia. O banco muda quando a técnica muda. Se as duas coisas estão no mesmo arquivo, cada mudança arrisca a outra.

> [!analogia] O restaurante e o fornecedor
>
> A receita diz "dois tomates". Ela **não** diz o nome da feira, nem a placa do caminhão. Troca-se de fornecedor na terça, e o molho continua igual. Se a receita citasse a placa, o caminhão quebrado fecharia a cozinha.

```animacao
receita-e-fornecedor-cs
```

## Os projetos

```arvore
Rede.slnx
├── Dominio/  # regras: pedido, dinheiro. Nenhum pacote
├── Aplicacao/  # os casos de uso e as portas
├── Infra/  # EF Core, PostgreSQL, RabbitMQ
├── Api/  # rotas, login, limites
├── Avisador/  # segundo programa: lê a fila e avisa
├── Testes/  # unidade, arquitetura e API inteira
└── Medir/  # as medições de desempenho
```

A seta aponta para quem é conhecido:

**Quem conhece quem**

```fluxo
Api e Avisador -> Infra -> Aplicacao -> Dominio
```

Nunca ao contrário. O `Dominio` não sabe que existe internet.

## As portas

A aplicação precisa guardar pedidos, e **não quer saber como**. Ela escreve o que precisa:

```csharp Aplicacao/Portas.cs
public enum Gravacao { Guardado, Repetido, Lotado }

public interface IPedidos
{
    Task<Gravacao> GuardarReservaAsync(Pedido pedido, CancellationToken c);
    Task<Pedido?> PorChaveAsync(string cliente, string chave, CancellationToken c);
    Task<Pedido?> AcharAsync(Guid id, CancellationToken c);
    Task<bool> SalvarAsync(Pedido pedido, CancellationToken c);
}

public interface ITabelaDePrecos { Dinheiro? Preco(string tipo); }

public interface IVagas { Task<IReadOnlyList<VagasDaUnidade>> DoDiaAsync(DateOnly dia, CancellationToken c); }
public sealed record VagasDaUnidade(int Unidade, string Nome, IReadOnlyList<Horario> Horarios);
public sealed record Horario(int Hora, int Livres);
```

`GuardarReservaAsync` não devolve só "deu certo". Ela conta as **três** coisas que podem acontecer, e obriga quem chama a pensar nelas.

## O caso de uso

Uma classe, uma tarefa. Ela lê como uma conversa:

```csharp Aplicacao/Reservar.cs
public sealed record PedirReserva(string Cliente, string Chave, int Unidade, DateTimeOffset Janela, IReadOnlyDictionary<string, int> Pecas);

public sealed class Reservar(IPedidos pedidos, ITabelaDePrecos tabela, TimeProvider relogio)
{
    public async Task<Resultado<Pedido>> ExecutarAsync(PedirReserva r, CancellationToken c)
    {
        List<Peca> pecas = [];
        foreach (var (tipo, quantas) in r.Pecas)
        {
            if (quantas < 1) return new Falha("quantidade", $"{tipo}: a quantidade começa em 1");
            if (tabela.Preco(tipo) is not { } preco) return new Falha("peca-desconhecida", $"não lavamos {tipo}");
            pecas.Add(new(tipo, quantas, preco));
        }

        var novo = Pedido.Reservar(r.Unidade, r.Cliente, r.Chave, r.Janela, pecas, relogio.GetUtcNow());
        if (novo.Falha is not null) return novo;

        return await pedidos.GuardarReservaAsync(novo.Valor, c) switch
        {
            Gravacao.Guardado => novo,
            Gravacao.Lotado => new Falha("lotado", "não há vaga neste horário"),
            _ => await DevolverOAntigoAsync(novo.Valor, c)
        };
    }

    async Task<Resultado<Pedido>> DevolverOAntigoAsync(Pedido novo, CancellationToken c)
    {
        var antigo = await pedidos.PorChaveAsync(novo.Cliente, novo.Chave, c);
        var mesmo = antigo is not null && antigo.Unidade == novo.Unidade && antigo.Janela == novo.Janela && antigo.Pecas.SequenceEqual(novo.Pecas);
        return mesmo ? antigo! : new Falha("chave-reusada", "esta chave já foi usada em outro pedido");
    }
}
```

Três cuidados que não aparecem na primeira leitura:

- O **preço vem da tabela**, e não do celular. Quem manda o preço no pedido está oferecendo desconto a qualquer um.
- O relógio entra pelo construtor, como [`TimeProvider`](/conceitos/timespan-medir-tempo-e-timeprovider-em-csharp). Assim, o teste escolhe que horas são.
- A mesma chave com **outro** conteúdo é recusada. Devolver o pedido antigo ali seria mentir.

## Quem cumpre

```csharp Infra/Montagem.cs (parte)
public static IServiceCollection AddRede(this IServiceCollection s, string banco, string fila)
{
    s.AddSingleton(TimeProvider.System);
    s.AddDbContext<RedeDb>(o => o.UseNpgsql(banco));
    s.AddScoped<IPedidos, PedidosNoBanco>().AddScoped<IVagas, VagasNoBanco>();
    s.AddScoped<Reservar>().AddScoped<MudarPedido>();
    s.AddSingleton<ITabelaDePrecos, Tabela>();
    s.AddSingleton<IFila>(_ => new FilaNoRabbit(fila));
    return s;
}
```

Trocar o RabbitMQ por outra fila muda **uma linha** aqui e uma classe na `Infra`.

## A regra vigiada

Regra escrita em um documento dura até a primeira sexta-feira corrida. Esta é um teste:

```csharp Testes/ArquiteturaTestes.cs
public class ArquiteturaTestes
{
    static string[] UsadosPor(Type t) => [.. t.Assembly.GetReferencedAssemblies().Select(a => a.Name!).Where(n => !n.StartsWith("System."))];

    [Fact]
    public void O_dominio_nao_conhece_ninguem() => Assert.Empty(UsadosPor(typeof(Pedido)));

    [Fact]
    public void A_aplicacao_so_conhece_o_dominio() => Assert.Equal(["Dominio"], UsadosPor(typeof(Reservar)));
}
```

Ele lê o programa compilado e pergunta de quem cada parte depende.

## Uma versão para todos

Com sete projetos, as versões dos pacotes ficam em **um** arquivo, o `Directory.Packages.props`:

```xml Directory.Packages.props
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
    <CentralPackageTransitivePinningEnabled>true</CentralPackageTransitivePinningEnabled>
  </PropertyGroup>
  <ItemGroup>
    <PackageVersion Include="Npgsql.EntityFrameworkCore.PostgreSQL" Version="10.0.4" />
    <PackageVersion Include="Microsoft.EntityFrameworkCore.Design" Version="10.0.16" />
    <PackageVersion Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="10.0.16" />
    <PackageVersion Include="Microsoft.AspNetCore.Mvc.Testing" Version="10.0.16" />
    <PackageVersion Include="Microsoft.Extensions.Hosting" Version="10.0.16" />
    <PackageVersion Include="RabbitMQ.Client" Version="7.3.1" />
    <PackageVersion Include="xunit.v3" Version="4.0.4" />
    <PackageVersion Include="Microsoft.EntityFrameworkCore" Version="10.0.16" />
    <PackageVersion Include="Microsoft.EntityFrameworkCore.Relational" Version="10.0.16" />
    <PackageVersion Include="Microsoft.Bcl.Cryptography" Version="10.0.16" />
  </ItemGroup>
</Project>
```

As três últimas linhas têm história. Ao montar o projeto, o `dotnet build` **recusou** compilar: um pacote trazido por outro, o `Microsoft.Bcl.Cryptography` 10.0.2, tinha uma falha de segurança conhecida. Com `TreatWarningsAsErrors`, o aviso virou erro. Fixamos a versão corrigida ali. As duas do EF Core entraram depois, quando dois pacotes pediram versões diferentes e **os testes quebraram**.

> [!nao] Seis projetos é muito?
>
> Para um sistema de duas telas, sim: pastas dentro de um projeto bastam. A separação em projetos serve para o compilador vigiar a fronteira por você.

> [!atencao] Interface para tudo
>
> Só há interface aqui onde existe **troca de verdade**: banco, fila, tabela de preços. `Pedido` e `Dinheiro` não têm. Uma interface com uma única implementação para sempre é papelada.
