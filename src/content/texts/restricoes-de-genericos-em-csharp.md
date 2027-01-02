> [!definicao]
>
> Uma **restrição** é uma exigência sobre o tipo de um [genérico](/conceitos/genericos-em-csharp). Escreve-se com **where**: `where T : IComparable<T>` quer dizer "só aceito tipos que saibam se comparar". Quem exige passa a poder usar.

> [!analogia] A plaquinha do brinquedo
>
> Na fila da montanha-russa há uma régua: "**altura mínima: 1,40 m**". Não importa o nome, a idade ou o time de quem está na fila. Importa aquela medida, porque a trava do carrinho **depende** dela. Sem a régua, o funcionário teria de descobrir no meio da descida quem não cabia. E uma régua que exigisse também olhos verdes afastaria gente à toa.

```animacao
regua-da-montanha-russa-cs
```

## Sem exigir, não dá

```csharp semregua.cs
static T Maior<T>(T a, T b) => a > b ? a : b;

Console.WriteLine(Maior(3, 9));
```

```bash
dotnet run semregua.cs
```

```text saída
semregua.cs(1,32): error CS0019: Operator '>' cannot be applied to operands of type 'T' and 'T'
```

Claro: `T` poderia ser um `Cliente`, e não existe "cliente maior que cliente". Com a exigência:

```csharp comregua.cs
Console.WriteLine(Maior(3, 9));
Console.WriteLine(Maior("camisa", "meia"));
Console.WriteLine(Maior(new DateOnly(2027, 1, 20), new DateOnly(2027, 1, 18)));

static T Maior<T>(T a, T b) where T : IComparable<T>
    => a.CompareTo(b) > 0 ? a : b;
```

```bash
dotnet run comregua.cs
```

```text saída
9
meia
20/01/2027
```

Um método, e três tipos que não se conhecem. O que eles têm em comum é cumprir `IComparable<T>`. Entre textos, "maior" quer dizer "vem depois no alfabeto".

Quem não tem a altura é barrado na fila, e não no meio do passeio:

```csharp barrado.cs
Console.WriteLine(Maior(new Cliente(), new Cliente()));

static T Maior<T>(T a, T b) where T : IComparable<T>
    => a.CompareTo(b) > 0 ? a : b;

class Cliente;
```

```bash
dotnet run barrado.cs
```

```text saída
barrado.cs(1,19): error CS0311: The type 'Cliente' cannot be used as type parameter 'T' in the generic type or method 'M
```

## As exigências que existem

| Escrita | O tipo precisa | Você passa a poder |
| --- | --- | --- |
| `where T : IAvisador` | Cumprir o contrato | Chamar os métodos dele |
| `where T : Maquina` | Ser `Maquina` ou filha | Usar tudo o que é público nela |
| `where T : class` | Ser por referência | Tratar `null`, comparar referências |
| `where T : struct` | Ser por valor, sem null | Usar `T?` como anulável de valor |
| `where T : new()` | Ter construtor público sem parâmetros | Escrever `new T()` |
| `where T : notnull` | Não aceitar null | Usar como chave de dicionário |
| `where T : Enum` | Ser um enum | Listar os valores |
| `where T : allows ref struct` | (o contrário) Libera tipos como `Span` | Nada a mais. Aceita mais tipos |

## Juntar várias

```csharp varias.cs
Armario<Camisa> a = new();
Camisa c = a.Nova();
Console.WriteLine($"{c.Etiqueta}, total {a.Quantas}");

interface IPeca { string Etiqueta { get; set; } }

class Camisa : IPeca { public string Etiqueta { get; set; } = ""; }

class Armario<T> where T : class, IPeca, new()
{
    private readonly List<T> _pecas = [];
    public int Quantas => _pecas.Count;

    public T Nova()
    {
        T peca = new() { Etiqueta = $"{typeof(T).Name}-{_pecas.Count + 1}" };
        _pecas.Add(peca);
        return peca;
    }
}
```

```bash
dotnet run varias.cs
```

```text saída
Camisa-1, total 1
```

Por causa de `new()`, o armário pode criar peças. Por causa de `IPeca`, pode escrever na etiqueta. A ordem é fixa: `class` ou `struct` no começo, `new()` no fim.

Com duas letras, cada uma tem o seu `where`, em linhas separadas.

## Por que não receber a interface direto?

Boa pergunta. Em muitos casos, é o melhor:

```csharp
static void Avisar(IAvisador a) { ... }                    // aceita qualquer avisador
static void Avisar<T>(T a) where T : IAvisador { ... }     // idem, com mais escrita
```

O genérico ganha quando o tipo **volta** para quem chamou:

```csharp volta.cs
Lavadora l = Registrar(new Lavadora());
Console.WriteLine(l.Litros);

static T Registrar<T>(T maquina) where T : Maquina
{
    Console.WriteLine($"registrada: {maquina.Nome}");
    return maquina;
}

abstract class Maquina { public abstract string Nome { get; } }

class Lavadora : Maquina
{
    public override string Nome => "lavadora";
    public int Litros => 80;
}
```

```bash
dotnet run volta.cs
```

```text saída
registrada: lavadora
80
```

Se o método devolvesse `Maquina`, `l.Litros` não estaria ao alcance. Com `T`, entrou `Lavadora` e saiu `Lavadora`.

```ramos
Genérico com where, ou interface?
Só chamo métodos do contrato -> Parâmetro do tipo da interface
Devolvo o mesmo tipo que recebi -> Genérico com where
Crio objetos do tipo escolhido -> Genérico com new()
Guardo uma lista desse tipo -> Genérico
É um struct pequeno em código muito usado -> Genérico. Evita o boxing
```

> [!nao] No LINQ, a régua fica no meio
>
> `Max()` e `Order()` do [LINQ](/conceitos/o-que-e-linq) também pedem itens que saibam se comparar, mas conferem só ao rodar. Por isso uma lista de `Cliente` compila com `.Order()` e cai em uso.

> [!atencao] Régua alta demais
>
> Cada exigência afasta tipos. `where T : Pedido, new()` em um método que só lê uma data exclui metade do que poderia entrar. Comece sem nenhuma, tente compilar, e acrescente só o que o compilador sentir falta.
