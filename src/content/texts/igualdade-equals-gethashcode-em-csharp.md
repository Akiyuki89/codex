> [!definicao]
>
> **Igualdade** tem dois sentidos. Dois nomes podem apontar para **o mesmo objeto**, ou dois objetos diferentes podem ter **os mesmos dados**. Em uma classe, o C# usa o primeiro sentido até você ensinar o segundo.

> [!analogia] Duas notas de dez
>
> Você tem uma nota de dez reais, e Beto tem outra. São **iguais**? Para pagar o lanche, são: valem a mesma coisa. Para o perito do banco, não: cada uma tem um **número de série**. As duas respostas estão certas. O que muda é a pergunta. O C# faz a pergunta do perito, e quase sempre você queria a do lanche.

```animacao
duas-notas-de-dez-cs
```

## A pergunta do perito

```csharp perito.cs
Etiqueta a = new("A17");
Etiqueta b = new("A17");
Etiqueta c = a;

Console.WriteLine(a == b);
Console.WriteLine(a.Equals(b));
Console.WriteLine(a == c);

HashSet<Etiqueta> vistas = [a, b];
Console.WriteLine(vistas.Count);

class Etiqueta(string codigo)
{
    public string Codigo { get; } = codigo;
}
```

```bash
dotnet run perito.cs
```

```text saída
False
False
True
2
```

Mesmo código, objetos diferentes: para o C#, são duas etiquetas. E o [HashSet](/conceitos/hashset-sem-repeticao-em-csharp), que deveria recusar a repetida, aceitou as duas.

## Ensinar a pergunta do lanche

```csharp lanche.cs
Etiqueta a = new("A17");
Etiqueta b = new("A17");

Console.WriteLine(a.Equals(b));
Console.WriteLine(a == b);

HashSet<Etiqueta> vistas = [a, b];
Console.WriteLine(vistas.Count);

sealed class Etiqueta(string codigo) : IEquatable<Etiqueta>
{
    public string Codigo { get; } = codigo;

    public bool Equals(Etiqueta? outra) => outra is not null && Codigo == outra.Codigo;
    public override bool Equals(object? obj) => Equals(obj as Etiqueta);
    public override int GetHashCode() => Codigo.GetHashCode();

    public static bool operator ==(Etiqueta? x, Etiqueta? y) => x is null ? y is null : x.Equals(y);
    public static bool operator !=(Etiqueta? x, Etiqueta? y) => !(x == y);
}
```

```bash
dotnet run lanche.cs
```

```text saída
True
True
1
```

São quatro peças:

| Peça | Para quê |
| --- | --- |
| `Equals(Etiqueta?)` | A regra de verdade. Vem do contrato `IEquatable<T>` |
| `Equals(object?)` | A versão antiga, que aceita qualquer coisa. Repassa para a primeira |
| `GetHashCode()` | O número usado por `HashSet` e `Dictionary` |
| `==` e `!=` | O jeito curto de escrever. Vêm sempre em par |

A classe é [sealed](/conceitos/sealed-fechar-a-familia-em-csharp) para que nenhuma filha acrescente dados e bagunce a regra.

## GetHashCode e a gaveta certa

`HashSet` e `Dictionary` guardam os itens em gavetas. O número de `GetHashCode` diz **em qual gaveta** procurar, e `Equals` confere os que estão dentro dela.

**Como o HashSet procura**

```fluxo
Pede o número | GetHashCode do item
Vai à gaveta | Só os itens daquele número estão lá
Compara | Equals com cada um da gaveta
Responde | Achou ou não
```

Daí sai a regra de ouro: **se dois são iguais, o número tem de ser o mesmo**. Senão ele procura na gaveta errada, e o item "some". O contrário pode acontecer: dois diferentes com o mesmo número dividem a gaveta, e `Equals` resolve.

Com mais de um campo, não invente a conta:

```csharp
public override int GetHashCode() => HashCode.Combine(Codigo, Cor, Tamanho);
```

Os campos daqui devem ser os mesmos que `Equals` compara. Esqueceu um dos dois métodos? O aviso CS0659 lembra.

## A chave que mudou no meio

```csharp mudou.cs
Ficha f = new() { Numero = 7 };
HashSet<Ficha> caixa = [f];

Console.WriteLine(caixa.Contains(f));
f.Numero = 8;
Console.WriteLine(caixa.Contains(f));
Console.WriteLine(caixa.Count);

sealed class Ficha
{
    public int Numero { get; set; }
    public override bool Equals(object? o) => o is Ficha f && f.Numero == Numero;
    public override int GetHashCode() => Numero;
}
```

```bash
dotnet run mudou.cs
```

```text saída
True
False
1
```

O objeto está lá, e ninguém o encontra: ele foi guardado na gaveta 7 e agora é procurado na 8. Por isso, os dados usados na igualdade não devem mudar. Use `{ get; }` ou `init`.

## O caminho curto: record

```csharp curto.cs
Etiqueta a = new("A17", "azul");
Etiqueta b = new("A17", "azul");

Console.WriteLine(a == b);
Console.WriteLine(ReferenceEquals(a, b));

record Etiqueta(string Codigo, string Cor);
```

```bash
dotnet run curto.cs
```

```text saída
True
False
```

O compilador escreveu as quatro peças. Para coisas que **são** os seus dados, como uma etiqueta, um endereço ou um valor em dinheiro, use [record](/conceitos/record-e-record-struct-em-csharp).

```ramos
Como comparar este tipo?
É definido só pelos dados: dinheiro, endereço, data -> record
Tem identidade e vida própria: cliente, pedido -> Classe comum, e compare o código
Não mando no código da classe -> Um IEqualityComparer, entregue ao HashSet ou Dictionary
Quero saber se é exatamente o mesmo objeto -> ReferenceEquals
```

> [!nao] E a string?
>
> `string` é uma classe que já veio ensinada: `==` compara letra por letra. Por isso a dúvida só aparece nas **suas** classes.

> [!atencao] == decide pela variável
>
> O operador `==` é escolhido na compilação, pelo tipo escrito na variável. Com `object a` e `object b`, ele volta à pergunta do perito, mesmo que dentro haja duas strings iguais. `Equals` é escolhido pelo **objeto**. Em código que recebe `object`, use `Equals(a, b)`, que também aceita nulos.
