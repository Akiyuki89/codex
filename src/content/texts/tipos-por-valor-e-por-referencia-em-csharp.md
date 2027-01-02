> [!definicao]
>
> Todo tipo em C# é de um de dois grupos. No **tipo por valor**, a variável **contém** o dado. No **tipo por referência**, a variável contém um **endereço**, que leva até o dado. A diferença aparece quando você escreve `b = a`.

> [!analogia] O recibo e a chave do armário
>
> Célia quer passar algo para a irmã. Se for um **recibo**, ela tira uma xerox: a irmã rabisca a dela, e o original não muda. Se for o **armário 7**, ela faz uma cópia **da chave**. Agora são duas chaves e um armário só. Se a irmã tirar um casaco de lá, Célia também fica sem ele. Números são recibos. Listas e objetos são armários.

```animacao
recibo-e-chave-do-armario-cs
```

## O recibo: por valor

```csharp recibo.cs
int daCelia = 4;
int daIrma = daCelia;

daIrma = 10;

Console.WriteLine($"Célia: {daCelia}, irmã: {daIrma}");
```

```bash
dotnet run recibo.cs
```

```text saída
Célia: 4, irmã: 10
```

Foi uma cópia de verdade. Mexer em uma não toca na outra.

## O armário: por referência

Agora com uma lista, que guarda vários textos:

```csharp armario.cs
List<string> daCelia = ["casaco", "vestido"];
List<string> daIrma = daCelia;

daIrma.Remove("casaco");

Console.WriteLine($"Célia: {string.Join(", ", daCelia)}");
Console.WriteLine($"Irmã:  {string.Join(", ", daIrma)}");
```

```bash
dotnet run armario.cs
```

```text saída
Célia: vestido
Irmã:  vestido
```

O casaco sumiu para as duas. O `=` copiou a **chave**, e não as roupas. Existe uma lista só, com dois nomes.

Esse é um dos enganos mais comuns de quem começa. Sempre que uma lista "mudar sozinha", procure quem mais tem a chave.

## Quem é quem

| Por valor | Por referência |
| --- | --- |
| `int`, `long`, `double`, `decimal` | `string` |
| `bool`, `char` | arrays, como `int[]` |
| `DateTime`, `DateOnly`, `Guid` | `List`, `Dictionary` e as outras coleções |
| `enum`, `struct`, tuplas | toda `class`, todo `record` |

Não precisa decorar. Pare o mouse em cima do nome no editor: se ele disser `struct` ou `enum`, é por valor. Se disser `class`, é por referência.

## Fazer uma cópia de verdade

Para a irmã ter o **próprio armário**, é preciso criar outro e copiar o conteúdo:

```csharp outro.cs
List<string> daCelia = ["casaco", "vestido"];
List<string> daIrma = [.. daCelia];

daIrma.Remove("casaco");

Console.WriteLine($"Célia: {string.Join(", ", daCelia)}");
Console.WriteLine($"Irmã:  {string.Join(", ", daIrma)}");
```

```bash
dotnet run outro.cs
```

```text saída
Célia: casaco, vestido
Irmã:  vestido
```

Os dois pontos em `[.. daCelia]` querem dizer "espalhe aqui dentro tudo o que há nela". O resultado é uma lista **nova**.

## O que o == compara

Em números, `==` pergunta se o conteúdo é igual. Em listas, pergunta se é **o mesmo armário**:

```csharp igual.cs
List<string> a = ["casaco"];
List<string> b = ["casaco"];
List<string> c = a;

Console.WriteLine(a == b);
Console.WriteLine(a == c);
Console.WriteLine(a.SequenceEqual(b));
```

```bash
dotnet run igual.cs
```

```text saída
False
True
True
```

`a` e `b` têm o mesmo conteúdo em armários diferentes, e a resposta foi `False`. Para comparar item por item, use `SequenceEqual`.

## E a string?

A `string` é por referência, mas você pode tratá-la como recibo, por dois motivos. Primeiro, ela **nunca muda**: toda alteração cria um texto novo. Segundo, o `==` dela foi feito para comparar as letras.

```csharp texto.cs
string a = "Célia";
string b = a;
b = b + " Souza";

Console.WriteLine($"{a} | {b}");
```

```bash
dotnet run texto.cs
```

```text saída
Célia | Célia Souza
```

> [!nao] Onde isso fica guardado?
>
> Você vai ouvir que valor mora na *stack* (pilha) e referência mora no *heap* (monte). É uma meia verdade útil, com exceções. A história inteira está em [stack, heap e boxing](/conceitos/stack-heap-e-boxing-em-csharp).

> [!atencao] Passar uma lista para um método também entrega a chave
>
> Se o método remover um item, a lista de quem chamou perde o item. Às vezes é o que se quer. Quando não for, passe uma cópia, ou receba um tipo que só permite leitura, como `IReadOnlyList`.
