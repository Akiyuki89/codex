> [!definicao]
>
> Um **genérico** é um código com um tipo **em aberto**. No lugar do tipo vai uma letra, em geral `T`, e quem usa diz o que ela significa. `List<T>` é "lista de alguma coisa". `List<string>` é "lista de textos".

> [!analogia] O pote de mantimentos
>
> A fábrica faz **um** modelo de pote, sem saber o que vai dentro. Em casa, você cola a etiqueta: **feijão**. A partir daí, aquele é o pote do feijão, e quem puser parafuso nele leva bronca. O pote ao lado, igualzinho, é o do açúcar. A fábrica não precisou de uma máquina para cada mantimento. O `T` é o espaço em branco da etiqueta.

```animacao
pote-com-etiqueta-em-branco-cs
```

## O problema sem genéricos

Você escreveu uma caixa que guarda o último item visto. Uma para textos, outra para números, outra para pedidos? O código é igual. A saída antiga era guardar `object`, que aceita tudo:

```csharp antigo.cs
CaixaAntiga c = new();
c.Ultimo = "camisa";

int n = (int)c.Ultimo;

class CaixaAntiga { public object Ultimo { get; set; } = ""; }
```

```bash
dotnet run antigo.cs
```

```text saída
Unhandled exception. System.InvalidCastException: Unable to cast object of type 'System.String' to type 'System.Int32'.
```

Compilou, e caiu em uso. Com `object`, o compilador não sabe o que há dentro e não pode ajudar.

## Uma classe genérica

```csharp pote.cs
Pote<string> nomes = new();
nomes.Guardar("Célia");
nomes.Guardar("Beto");

Pote<int> pesos = new();
pesos.Guardar(300);

Console.WriteLine($"{nomes.Ultimo}, de {nomes.Quantos}");
Console.WriteLine(pesos.Ultimo + 1);

class Pote<T>
{
    private readonly List<T> _itens = [];

    public int Quantos => _itens.Count;
    public T Ultimo => _itens[^1];

    public void Guardar(T item) => _itens.Add(item);
}
```

```bash
dotnet run pote.cs
```

```text saída
Beto, de 2
301
```

Onde aparece `T`, leia "o tipo que você escolheu". Em `Pote<int>`, `Ultimo` é um `int` de verdade, e dá para somar 1 sem converter.

E a etiqueta é respeitada:

```csharp parafuso.cs
Pote<int> pesos = new();
pesos.Guardar("parafuso");

class Pote<T>
{
    public void Guardar(T item) { }
}
```

```bash
dotnet run parafuso.cs
```

```text saída
parafuso.cs(2,15): error CS1503: Argument 1: cannot convert from 'string' to 'int'
```

## Um método genérico

O `T` também pode ser só de um método:

```csharp metodo.cs
Console.WriteLine(PrimeiroOu(["camisa", "meia"], "nada"));
Console.WriteLine(PrimeiroOu([], 0));

(string a, string b) = Trocar("lavar", "secar");
Console.WriteLine($"{a}, {b}");

static T PrimeiroOu<T>(IReadOnlyList<T> itens, T reserva)
    => itens.Count > 0 ? itens[0] : reserva;

static (T, T) Trocar<T>(T x, T y) => (y, x);
```

```bash
dotnet run metodo.cs
```

```text saída
camisa
0
secar, lavar
```

Não foi preciso escrever `PrimeiroOu<string>(...)`. O compilador olhou os valores e **deduziu** o tipo. Quando não há de onde deduzir, você escreve: `Enum.GetNames<Situacao>()`.

## Mais de uma letra

```csharp resposta.cs
Par<string, decimal> p = new("camisa", 9.50m);
Console.WriteLine(p);

record Par<TChave, TValor>(TChave Chave, TValor Valor);
```

```bash
dotnet run resposta.cs
```

```text saída
Par { Chave = camisa, Valor = 9,50 }
```

Com uma só, `T`. Com duas ou mais, dê nomes começados por T: `TChave`, `TValor`. É assim em `Dictionary<TKey, TValue>`.

## O que dá para fazer com um T

Dentro da classe, `T` pode ser qualquer coisa. Então só se pode fazer o que **qualquer** coisa aceita:

| Com um `T` sem nenhuma promessa | Dá? |
| --- | --- |
| Guardar, devolver, pôr em uma lista | Sim |
| `item.ToString()` | Sim, com cuidado com o nulo |
| Comparar com `EqualityComparer<T>.Default.Equals(a, b)` | Sim |
| `default(T)`, o valor vazio do tipo | Sim |
| `a + b`, `a > b` | Não |
| `new T()` | Não |
| `item.Nome` | Não |

Para as três últimas, é preciso exigir algo do tipo. São as [restrições](/conceitos/restricoes-de-genericos-em-csharp).

## Cada tipo é um tipo

`Pote<int>` e `Pote<string>` são classes diferentes, até nos membros `static`:

```csharp separado.cs
Contador<int>.Total = 5;
Console.WriteLine(Contador<int>.Total);
Console.WriteLine(Contador<string>.Total);

static class Contador<T> { public static int Total; }
```

```bash
dotnet run separado.cs
```

```text saída
5
0
```

O .NET guarda a informação do tipo enquanto roda. Um `List<int>` armazena os números diretamente, sem embrulhar cada um em um objeto. Em Java, essa informação some depois da compilação.

```ramos
Vale criar um genérico?
Estou copiando a mesma classe e trocando só o tipo -> Sim
Ela guarda ou transporta coisas, sem olhar dentro -> Sim
Só existe um tipo hoje -> Não. Espere o segundo aparecer
Já existe no .NET: List, Dictionary, Lazy, Task -> Use o pronto
```

> [!nao] Como se lê em voz alta
>
> `List<string>` costuma ser lido "lista **de** string". `Dictionary<string, int>`, "dicionário **de** string **para** int".

> [!atencao] if (typeof(T) == typeof(string))
>
> Um método genérico que pergunta qual é o tipo e faz algo diferente para cada um não é genérico: é um monte de métodos espremidos em um. Para poucos casos, use [sobrecarga](/conceitos/sobrecarga-de-metodos-em-csharp). Para comportamento que varia, use uma interface.
