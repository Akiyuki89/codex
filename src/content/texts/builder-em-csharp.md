> [!definicao]
>
> Um **builder** é um objeto que **monta outro**, parte por parte. No fim, um método `Criar` confere se está tudo certo e entrega o resultado pronto. Serve quando a construção tem **muitas opções** ou **regras entre as partes**.

> [!analogia] O lanche na lanchonete
>
> "Pão integral, sem cebola, queijo duplo, para viagem." Você vai dizendo, e a atendente vai **anotando**. Ninguém entrega meio sanduíche no meio da conversa. Só quando você diz "é isso" ela confere, avisa que **faltou a carne**, e o lanche sai. Inteiro.

```animacao
lanche-anotado-cs
```

## Antes, tente o que a linguagem já dá

Muita gente aprende builder por causa disto:

```csharp trecho
var p = new Pedido("Ana", null, true, false, null, 3, true);   // o que é o segundo true?
```

Em C#, argumentos com nome, `required` e `init` já resolvem:

```csharp trecho
public record Pedido
{
    public required string Cliente { get; init; }
    public bool Expresso { get; init; }
    public string? Observacao { get; init; }
}

var p = new Pedido { Cliente = "Ana", Expresso = true };   // esquecer Cliente não compila
var outro = p with { Expresso = false };                   // uma cópia com uma mudança
```

Ficou claro e sem nenhuma classe a mais. O builder entra quando isso **não basta**.

## Quando há regras entre as partes

```csharp coleta.cs
var coleta = new RotaDeColeta()
    .SaindoDe("Loja Centro")
    .Passando("Ana", quilos: 4)
    .Passando("Hotel Sol", quilos: 80)
    .ComVeiculo("van", capacidade: 100)
    .Criar();
Console.WriteLine(coleta);

try { new RotaDeColeta().SaindoDe("Loja Centro").Passando("Hotel Sol", 80).ComVeiculo("moto", 20).Criar(); }
catch (InvalidOperationException erro) { Console.WriteLine($"recusada: {erro.Message}"); }

record Rota(string Origem, IReadOnlyList<string> Paradas, string Veiculo, decimal Quilos)
{
    public override string ToString() => $"{Veiculo}: {Origem} > {string.Join(" > ", Paradas)} ({Quilos} kg)";
}

class RotaDeColeta
{
    string? origem; (string Nome, decimal Capacidade)? veiculo;
    readonly List<(string Cliente, decimal Quilos)> paradas = [];

    public RotaDeColeta SaindoDe(string loja) { origem = loja; return this; }
    public RotaDeColeta Passando(string cliente, decimal quilos) { paradas.Add((cliente, quilos)); return this; }
    public RotaDeColeta ComVeiculo(string nome, decimal capacidade) { veiculo = (nome, capacidade); return this; }

    public Rota Criar()
    {
        var problemas = new List<string>();
        var total = paradas.Sum(p => p.Quilos);
        if (origem is null) problemas.Add("sem origem");
        if (paradas.Count == 0) problemas.Add("sem paradas");
        if (veiculo is null) problemas.Add("sem veículo");
        else if (total > veiculo.Value.Capacidade) problemas.Add($"{total} kg não cabem em {veiculo.Value.Nome}");
        if (problemas.Count > 0) throw new InvalidOperationException(string.Join("; ", problemas));

        return new Rota(origem!, [.. paradas.Select(p => p.Cliente)], veiculo!.Value.Nome, total);
    }
}
```

```bash
dotnet run coleta.cs
```

```text saída
van: Loja Centro > Ana > Hotel Sol (84 kg)
recusada: 80 kg não cabem em moto
```

A conta "cabe no veículo?" só faz sentido com **todas** as partes na mão. O `Criar` é o lugar dela. E a `Rota` que sai é imutável: não existe rota pela metade.

## Nos testes

É onde o builder mais rende em C#. Ele começa com um valor **válido**, e o teste muda só o que interessa:

```csharp trecho
public class UmPedido
{
    Pedido p = new() { Cliente = "Ana", Quilos = 3m, Situacao = Situacao.Pronto };

    public UmPedido ComQuilos(decimal q) { p = p with { Quilos = q }; return this; }
    public UmPedido Cancelado() { p = p with { Situacao = Situacao.Cancelado }; return this; }
    public Pedido Criar() => p;
}

var pedido = new UmPedido().Cancelado().Criar();   // o teste é sobre cancelados, e se vê
```

## Você usa todo dia

`WebApplication.CreateBuilder(args)` … `.Build()`. Também `StringBuilder`, `ModelBuilder` do EF Core, `UriBuilder` e `ConfigurationBuilder`. Todos acumulam partes e entregam no fim.

> [!nao] Builder gerado para tudo
>
> Uma ferramenta que cria um builder para cada classe duplica o projeto sem ganho. Três propriedades não precisam de lanchonete.

> [!atencao] Não reaproveite o mesmo
>
> O `UmPedido` guarda estado. Dois testes que dividem o mesmo builder se contaminam. Comece sempre com `new`.
