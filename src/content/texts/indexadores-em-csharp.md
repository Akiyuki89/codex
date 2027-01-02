> [!definicao]
>
> Um **indexador** permite usar **colchetes** em um objeto seu: `armario[3]`, `precos["camisa"]`. Ele funciona como uma [propriedade](/conceitos/propriedades-init-e-required-em-csharp), com `get` e `set`, só que recebe um valor e se chama `this`.

> [!analogia] As caixas de correio do prédio
>
> Na entrada do prédio há um painel com caixas: 11, 12, 21, 22. O carteiro não diz "painel, por favor execute a busca da caixa do apartamento 21". Ele **aponta**: 21. E pode pôr ou tirar uma carta. Por trás do painel há uma parede, parafusos e uma ordem qualquer que ninguém precisa conhecer. Os colchetes são o dedo apontando.

```animacao
caixas-de-correio-cs
```

## O primeiro indexador

```csharp armario.cs
Armario a = new(4);
a[1] = "pedido da Célia";
a[4] = "pedido do Beto";

Console.WriteLine(a[1]);
Console.WriteLine(a[2] ?? "(vazio)");

class Armario(int portas)
{
    private readonly string?[] _vaos = new string?[portas];

    public string? this[int porta]
    {
        get => _vaos[porta - 1];
        set => _vaos[porta - 1] = value;
    }
}
```

```bash
dotnet run armario.cs
```

```text saída
pedido da Célia
(vazio)
```

- `this[int porta]` é o indexador. O que vai nos colchetes chega em `porta`.
- As portas do armário de verdade começam no **1**, e o array começa no 0. A conta ficou escondida em um lugar só.

Essa é a graça: quem usa pensa em portas, e não em posições de memória.

## Cuidar da porta que não existe

Sem conferência, `a[9]` daria um erro sobre o **array**, que ninguém de fora conhece. Diga algo útil:

```csharp confere.cs
Armario a = new(4);
Console.WriteLine(a[9]);

class Armario(int portas)
{
    private readonly string?[] _vaos = new string?[portas];

    public string? this[int porta]
    {
        get => _vaos[Posicao(porta)];
        set => _vaos[Posicao(porta)] = value;
    }

    private int Posicao(int porta)
    {
        if (porta < 1 || porta > _vaos.Length)
            throw new ArgumentOutOfRangeException(nameof(porta), $"As portas vão de 1 a {_vaos.Length}");

        return porta - 1;
    }
}
```

```bash
dotnet run confere.cs
```

```text saída
Unhandled exception. System.ArgumentOutOfRangeException: As portas vão de 1 a 4 (Parameter 'porta')
```

## Com texto

A chave não precisa ser número. Uma tabela de preços que não liga para maiúsculas:

```csharp precos.cs
Tabela t = new();
Console.WriteLine(t["Camisa"]);
Console.WriteLine(t["sofá"]?.ToString() ?? "não trabalhamos com isso");

class Tabela
{
    private readonly Dictionary<string, decimal> _precos = new(StringComparer.OrdinalIgnoreCase)
    {
        ["camisa"] = 9.50m,
        ["calça"] = 12m
    };

    public decimal? this[string peca]
        => _precos.TryGetValue(peca, out decimal preco) ? preco : null;
}
```

```bash
dotnet run precos.cs
```

```text saída
9,50
não trabalhamos com isso
```

Com a seta direta, só há leitura. E a decisão de devolver vazio, em vez de derrubar o programa como faz o [Dictionary](/conceitos/dictionary-achar-pela-chave-em-csharp), é sua.

## Com dois valores

```csharp agenda.cs
Agenda agenda = new();
agenda[DayOfWeek.Monday, 9] = "Célia";
agenda[DayOfWeek.Monday, 14] = "Beto";

Console.WriteLine(agenda[DayOfWeek.Monday, 9] ?? "livre");
Console.WriteLine(agenda[DayOfWeek.Friday, 9] ?? "livre");

class Agenda
{
    private readonly Dictionary<(DayOfWeek, int), string> _horas = [];

    public string? this[DayOfWeek dia, int hora]
    {
        get => _horas.GetValueOrDefault((dia, hora));
        set
        {
            if (value is null) _horas.Remove((dia, hora));
            else _horas[(dia, hora)] = value;
        }
    }
}
```

```bash
dotnet run agenda.cs
```

```text saída
Célia
livre
```

A chave do dicionário é uma [tupla](/conceitos/tuplas-e-varios-retornos-em-csharp). Quem usa a agenda vê só "segunda, às 9".

## De trás para a frente, sem esforço

Se a classe tem um `Count` ou `Length` **e** um indexador com `int`, o [índice a partir do fim](/conceitos/indices-e-intervalos-em-csharp) passa a funcionar sozinho:

```csharp fim.cs
Fila f = new();
Console.WriteLine(f[^1]);

class Fila
{
    private readonly string[] _nomes = ["Célia", "Beto", "Ana"];
    public int Count => _nomes.Length;
    public string this[int i] => _nomes[i];
}
```

```bash
dotnet run fim.cs
```

```text saída
Ana
```

## Indexador, método ou propriedade?

| Você quer | Use |
| --- | --- |
| Um item dentro de um conjunto | Indexador |
| A coleção inteira | Propriedade que devolve `IReadOnlyList` |
| Uma busca demorada, ou que pode falhar de vários jeitos | Método com nome |

```ramos
Colchetes ajudam aqui?
A classe é um conjunto: armário, tabela, agenda -> Sim
Quem lê adivinha o que vai dentro dos colchetes -> Sim
É preciso olhar a documentação para saber -> Não. Faça um método
```

> [!nao] Indexador de extensão
>
> No C# 15, do .NET 11, dá para acrescentar um indexador a um tipo que não é seu, dentro de um [bloco extension](/conceitos/blocos-extension-e-propriedades-de-extensao-em-csharp). No C# 14, esses blocos aceitam propriedades e métodos, mas não indexadores.

> [!atencao] cliente[3]
>
> O que é `cliente[3]`? O terceiro pedido? O terceiro telefone? Um `Cliente` não é um conjunto, e os colchetes ali só confundem. Escreva `cliente.Pedidos[3]`. Mais comprido, e ninguém precisa perguntar.
