> [!definicao]
>
> Um membro **static** (estático) pertence à **classe**, e não a um objeto. Existe um só, com ou sem objetos criados. Chama-se pelo nome da classe, como em `Math.Max(3, 9)` e `Console.WriteLine(...)`.

> [!analogia] O relógio da parede
>
> Cada funcionário tem o **seu relógio de pulso**. Um está adiantado, outro parou. Na parede há **um** relógio, e é ele que vale para a loja. Se alguém acerta o da parede, acerta para todos. O de pulso é o membro comum: cada objeto tem o seu. O da parede é o **static**.

```animacao
relogio-da-parede-cs
```

## Um para todos

```csharp contador.cs
Pedido a = new("Célia");
Pedido b = new("Beto");
Pedido c = new("Ana");

Console.WriteLine($"{c.Cliente} é o pedido {c.Numero}");
Console.WriteLine($"{a.Cliente} é o pedido {a.Numero}");
Console.WriteLine($"Criados até agora: {Pedido.Criados}");

class Pedido
{
    public static int Criados { get; private set; }

    public string Cliente { get; }
    public int Numero { get; }

    public Pedido(string cliente)
    {
        Criados++;
        Cliente = cliente;
        Numero = Criados;
    }
}
```

```bash
dotnet run contador.cs
```

```text saída
Ana é o pedido 3
Célia é o pedido 1
Criados até agora: 3
```

`Cliente` e `Numero` são de cada pedido. `Criados` é da classe, e por isso se lê `Pedido.Criados`, sem objeto nenhum.

## Métodos que não precisam de objeto

Uma conta que só depende do que recebe não precisa de um objeto em volta:

```csharp medidas.cs
Console.WriteLine(Medidas.ParaLitros(5));
Console.WriteLine(Medidas.BaldeEmLitros);

static class Medidas
{
    public const int BaldeEmLitros = 12;

    public static int ParaLitros(int baldes) => baldes * BaldeEmLitros;
}
```

```bash
dotnet run medidas.cs
```

```text saída
60
12
```

A classe inteira é `static`. Com isso, o compilador proíbe o `new Medidas()` e recusa qualquer membro comum dentro dela. São assim `Math`, `Console`, `File` e `Path`.

## O erro mais comum

```csharp semobjeto.cs
Console.WriteLine(Cesto.Resumo());

class Cesto
{
    public int Pecas { get; set; }

    public static string Resumo() => $"{Pecas} peças";
}
```

```bash
dotnet run semobjeto.cs
```

```text saída
semobjeto.cs(7,41): error CS0120: An object reference is required for the non-static field, method, or property 'Cesto.Pecas'
```

O recado, *an object reference is required*, pergunta: "peças **de qual** cesto?". Um método static não tem objeto, logo não tem `this`. Há dois consertos: tirar o `static`, ou receber o cesto como parâmetro.

O contrário funciona. Um método comum pode usar os membros static à vontade.

## Preparar uma vez

Valores fixos que não cabem em `const` ficam em `static readonly`:

| | `const` | `static readonly` |
| --- | --- | --- |
| Tipos | Números, textos, bool, enum | Qualquer um |
| Quando recebe o valor | Na compilação | Na primeira vez em que a classe é usada |
| Exemplo | `const int Litros = 12;` | `static readonly TimeSpan Prazo = TimeSpan.FromDays(2);` |

Se a preparação tem mais de uma linha, há o **construtor estático**. Ele roda uma vez só, sozinho, antes do primeiro uso:

```csharp preparo.cs
Console.WriteLine("Loja aberta");
Console.WriteLine(Tabela.Preco("camisa"));
Console.WriteLine(Tabela.Preco("calça"));

static class Tabela
{
    private static readonly Dictionary<string, decimal> Precos = [];

    static Tabela()
    {
        Console.WriteLine("(montando a tabela)");
        Precos["camisa"] = 9.50m;
        Precos["calça"] = 12m;
    }

    public static decimal Preco(string peca) => Precos[peca];
}
```

```bash
dotnet run preparo.cs
```

```text saída
Loja aberta
(montando a tabela)
9,50
12
```

## Chamar sem o nome da classe

```csharp
using static System.Math;

Console.WriteLine(Max(3, 9) + Abs(-4));
```

O `using static` traz os membros para perto. Use com moderação: `Max` sozinho obriga quem lê a adivinhar de onde veio.

```ramos
static ou não?
É uma conta que só usa os parâmetros -> static
Usa dados do objeto -> Comum
É um valor fixo para o programa todo -> const ou static readonly
É um dado que muda e várias telas usam -> Nenhum dos dois. Um objeto entregue a quem precisa
```

> [!nao] E as letras estáticas em lambdas?
>
> Dá para escrever `static x => x * 2`. Ali, `static` é uma promessa: "esta função não usa nada de fora". O compilador confere. O assunto está em [closures](/conceitos/closures-e-captura-de-variaveis-em-csharp).

> [!atencao] static que guarda estado
>
> Em um site, cem pessoas usam o programa **ao mesmo tempo**. Um `static string ClienteAtual` é o relógio da parede: o último que mexeu vale para todos, e a Célia vê o pedido do Beto. Dado de uma pessoa nunca vai em `static`. Na web, quem entrega objetos compartilhados do jeito certo é a [injeção de dependência](/conceitos/injecao-de-dependencia-no-aspnet).
