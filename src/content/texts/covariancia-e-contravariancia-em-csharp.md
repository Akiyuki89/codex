> [!definicao]
>
> Estas palavras respondem a uma pergunta: se toda `Camisa` é uma `Peca`, um **conjunto** de camisas serve onde se pede um conjunto de peças? **Covariância** é quando sim, na mesma direção. **Contravariância** é quando serve na direção contrária. E às vezes não serve em direção nenhuma.

> [!analogia] A caixa de frutas e o veterinário
>
> Alguém pede "uma caixa de **frutas**", para comer. Você entrega uma caixa de **maçãs**: serve, porque a pessoa só vai **tirar**. Mas, se ela pretende **pôr** uma banana ali dentro, a caixa de maçãs estraga o plano. Agora o outro lado: pedem um veterinário de **gatos**. Você manda um que atende **qualquer animal**. Serve também! Quem **recebe** pode ser mais geral do que o pedido.

```animacao
caixa-de-frutas-cs
```

## A lista que não cabe

```csharp naocabe.cs
List<Camisa> camisas = [new("azul")];
List<Peca> pecas = camisas;

record Peca(string Cor);
record Camisa(string Cor) : Peca(Cor);
record Meia(string Cor) : Peca(Cor);
```

```bash
dotnet run naocabe.cs
```

```text saída
naocabe.cs(2,20): error CS0029: Cannot implicitly convert type 'System.Collections.Generic.List<Camisa>' to 'System.Collections.Generic.List<Peca>'
```

Parece implicância, e não é. Se fosse permitido, a próxima linha poderia ser `pecas.Add(new Meia("preta"))`, e haveria uma meia na lista de camisas. É a banana na caixa de maçãs.

## Só para tirar: covariância

Se quem recebe promete **só ler**, não há perigo:

```csharp soler.cs
List<Camisa> camisas = [new("azul"), new("branca")];

IEnumerable<Peca> pecas = camisas;
IReadOnlyList<Peca> vista = camisas;

Console.WriteLine(string.Join(", ", pecas.Select(p => p.Cor)));
Console.WriteLine(vista.Count);

record Peca(string Cor);
record Camisa(string Cor) : Peca(Cor);
```

```bash
dotnet run soler.cs
```

```text saída
azul, branca
2
```

`IEnumerable` e `IReadOnlyList` não têm `Add`. Deles as peças só **saem**. Por isso a definição delas traz a palavra **out**: `interface IEnumerable<out T>`.

Consequência prática: um método que só lê deve pedir `IEnumerable<Peca>`, e não `List<Peca>`. Assim aceita a lista de camisas também.

## Só para entrar: contravariância

O veterinário geral atende o gato:

```csharp geral.cs
Action<Peca> lavarQualquer = p => Console.WriteLine($"lavando algo {p.Cor}");

Action<Camisa> lavarCamisa = lavarQualquer;
lavarCamisa(new Camisa("azul"));

record Peca(string Cor);
record Camisa(string Cor) : Peca(Cor);
```

```bash
dotnet run geral.cs
```

```text saída
lavando algo azul
```

Um [Action](/conceitos/delegates-func-e-action-em-csharp) é "algo que recebe um valor". Quem sabe lavar **qualquer** peça sabe lavar camisa. A direção se inverteu: o geral serve no lugar do específico. A marca é **in**: `Action<in T>`.

O contrário não compila: quem só sabe lavar camisa não pode se apresentar como quem lava tudo.

## Nas suas interfaces

Ponha a marca quando o tipo aparece só de um lado:

```csharp marcas.cs
IFonte<Peca> fonte = new CestoDeCamisas();
Console.WriteLine(fonte.Proxima());

IConserto<Camisa> conserto = new Costureira();
conserto.Consertar(new Camisa("branca"));

interface IFonte<out T> { T Proxima(); }
interface IConserto<in T> { void Consertar(T peca); }

class CestoDeCamisas : IFonte<Camisa>
{
    public Camisa Proxima() => new("azul");
}

class Costureira : IConserto<Peca>
{
    public void Consertar(Peca peca) => Console.WriteLine($"costurando peça {peca.Cor}");
}

record Peca(string Cor);
record Camisa(string Cor) : Peca(Cor);
```

```bash
dotnet run marcas.cs
```

```text saída
Camisa { Cor = azul }
costurando peça branca
```

O compilador confere a promessa. Com `out T`, um método que **receba** `T` não compila. Com `in T`, um que **devolva** também não.

## Resumo em quadro

| | Covariância | Contravariância | Invariância |
| --- | --- | --- | --- |
| Marca | `out T` | `in T` | Nenhuma |
| O tipo aparece | Só na saída | Só na entrada | Nos dois lados |
| Serve no lugar | `X<Camisa>` onde se pede `X<Peca>` | `X<Peca>` onde se pede `X<Camisa>` | Só o mesmo tipo |
| Exemplos | `IEnumerable`, `IReadOnlyList`, `Func` (resultado) | `Action`, `IComparer`, `Func` (parâmetros) | `List`, `Dictionary`, `Task` |

Para lembrar: **out** é o que sai, **in** é o que entra.

```ramos
Preciso pensar nisso?
Uso coleções e LINQ no dia a dia -> Não. Peça IEnumerable nos parâmetros e siga
Apareceu um erro convertendo List de filho em List de pai -> Sim. Troque o parâmetro por IEnumerable
Estou criando uma interface genérica para outros usarem -> Sim. Ponha out ou in se couber
```

> [!nao] Só para classes
>
> A covariância funciona com tipos por referência. `IEnumerable<int>` **não** cabe em `IEnumerable<object>`, porque cada `int` precisaria ser embrulhado. Use `.Cast<object>()`.

> [!atencao] Arrays deixam, e cobram depois
>
> Por uma decisão antiga, `Peca[] pecas = new Camisa[2];` compila. Guardar uma `Meia` ali também compila, e cai em uso com `ArrayTypeMismatchException`. É a banana na caixa de maçãs, permitida. Prefira `List` e `IReadOnlyList`, que barram antes.
