> [!definicao]
>
> **field** é uma palavra que vale **dentro** de `get`, `set` e `init`. Ela quer dizer "o campo escondido desta propriedade". Com ela, você põe uma regra sem ter de declarar o campo. Chegou no C# 14, com o .NET 10.

> [!analogia] O bolso que já vem costurado
>
> Antes, o uniforme da lavanderia vinha liso. Quem queria guardar a caneta **costurava um bolso** por conta própria, e sempre havia um aprendiz que punha a mão no bolso do colega. O uniforme novo já vem com um bolso interno. Você usa, e ninguém mais alcança. `field` é esse bolso: já está lá, e só a própria propriedade enxerga.

```animacao
bolso-que-ja-vem-costurado-cs
```

## Antes e depois

Para impedir um nome com espaços sobrando, o jeito antigo pede três peças:

```csharp
private string _nome = "";

public string Nome
{
    get => _nome;
    set => _nome = value.Trim();
}
```

Com `field`, sobra a regra:

```csharp nome.cs
Cliente c = new();
c.Nome = "   Dona Célia  ";
Console.WriteLine($"[{c.Nome}]");

class Cliente
{
    public string Nome
    {
        get;
        set => field = value.Trim();
    } = "";
}
```

```bash
dotnet run nome.cs
```

```text saída
[Dona Célia]
```

O `get;` ficou automático e só o `set` tem código. O `= ""` no fim é o valor inicial, e ele vai **direto** para o campo, sem passar pela regra.

## Casos em que ajuda

**Recusar um valor:**

```csharp recusar.cs
Maquina m = new() { Litros = 12 };
Console.WriteLine(m.Litros);

try
{
    m.Litros = -1;
}
catch (ArgumentOutOfRangeException)
{
    Console.WriteLine($"Recusado. Continua {m.Litros}");
}

class Maquina
{
    public int Litros
    {
        get;
        set
        {
            ArgumentOutOfRangeException.ThrowIfNegativeOrZero(value);
            field = value;
        }
    }
}
```

```bash
dotnet run recusar.cs
```

```text saída
12
Recusado. Continua 12
```

A conferência vem **antes** de guardar. Se ela falhar, o campo fica como estava. O `try` e o `catch` são assunto de [erros](/conceitos/try-catch-e-finally-em-csharp).

**Calcular uma vez e guardar:**

```csharp preguica.cs
Tabela t = new();
Console.WriteLine("Tabela criada");
Console.WriteLine(t.Precos.Length);
Console.WriteLine(t.Precos.Length);

class Tabela
{
    public string[] Precos => field ??= Carregar();

    private static string[] Carregar()
    {
        Console.WriteLine("(carregando os preços)");
        return ["camisa", "calça", "edredom"];
    }
}
```

```bash
dotnet run preguica.cs
```

```text saída
Tabela criada
(carregando os preços)
3
3
```

`??=` quer dizer "se está vazio, preencha". O trabalho aconteceu na primeira leitura e não se repetiu. Com várias threads ao mesmo tempo, prefira `Lazy<T>`, que garante uma execução só.

**Saber se mudou:**

```csharp mudou.cs
Pedido p = new();
p.Situacao = "lavando";
p.Situacao = "lavando";
p.Situacao = "pronto";

class Pedido
{
    public string Situacao
    {
        get;
        set
        {
            if (field == value) return;
            Console.WriteLine($"{field} -> {value}");
            field = value;
        }
    } = "recebido";
}
```

```bash
dotnet run mudou.cs
```

```text saída
recebido -> lavando
lavando -> pronto
```

A segunda linha não avisou nada, porque o valor era o mesmo.

## O que usar em cada caso

| Situação | Escrita |
| --- | --- |
| Sem regra | `{ get; set; }` |
| Regra só na entrada | `get;` e `set => field = ...` |
| Regra só na saída | `get => field...` e `set;` |
| O valor vem de outros dados | `=> conta`, sem campo |
| Outro método da classe precisa do campo | Campo privado, como antigamente |

A última linha é o limite. Por fora da propriedade, `field` não existe. Se o método `Zerar()` precisa burlar a regra, declare o campo.

> [!nao] E em projetos antigos?
>
> O `field` depende da versão da **linguagem**. No .NET 10 ela é o C# 14, e a palavra funciona sem configurar nada. Em um projeto que ainda aponta para o .NET 8, a linguagem padrão é o C# 12, e a palavra não é reconhecida.

> [!atencao] O campo que já se chamava field
>
> Se a sua classe antiga tem um campo com o nome `field`, dentro de uma propriedade a palavra passa a ser a **nova**. O programa pode continuar compilando e guardar o valor em outro lugar. Troque o nome do campo, ou escreva `this.field` ou `@field` para falar do seu.
