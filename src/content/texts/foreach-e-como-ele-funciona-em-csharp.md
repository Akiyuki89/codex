> [!definicao]
>
> **foreach** quer dizer "para cada". Ele passa por todos os itens de um conjunto, um de cada vez, e entrega cada item a você em uma variável. Não há contador e não há como errar o fim.

> [!analogia] Esvaziar o cesto
>
> Para separar um cesto de roupas, ninguém diz "peça número 1, peça número 2". Enfia-se a mão, tira-se **uma peça**, cuida-se dela, e enfia-se a mão de novo, até o cesto acabar. Agora imagine que, no meio disso, um colega joga mais roupa no cesto ou puxa algumas. Você perde a conta do que já viu. O C# também, e por isso ele **proíbe**.

```animacao
mao-no-cesto-de-roupas-cs
```

## O básico

```csharp cesto.cs
string[] cesto = ["camisa", "calça", "vestido"];

foreach (string peca in cesto)
{
    Console.WriteLine($"Separei: {peca}");
}
```

```bash
dotnet run cesto.cs
```

```text saída
Separei: camisa
Separei: calça
Separei: vestido
```

Lê-se: "para cada `peca` em `cesto`". A cada volta, a variável `peca` é o próximo item. Os nomes ajudam: o conjunto no plural ou no coletivo, o item no singular.

Com um texto, os itens são as letras. Com um número não funciona, porque um número não é um conjunto.

## Preciso saber a posição

`Index()` entrega a posição junto com o item:

```csharp posicao.cs
string[] cesto = ["camisa", "calça", "vestido"];

foreach ((int i, string peca) in cesto.Index())
{
    Console.WriteLine($"{i + 1}. {peca}");
}
```

```bash
dotnet run posicao.cs
```

```text saída
1. camisa
2. calça
3. vestido
```

A contagem começa no zero, e por isso o `i + 1` na tela. O `Index()` existe desde o .NET 9. Antes dele, usava-se um `for`.

## for ou foreach?

| | `foreach` | `for` |
| --- | --- | --- |
| Erra o fim da lista? | Não | Pode |
| Sabe a posição | Com `Index()` | Sempre |
| Anda de trás para a frente | Não | Sim |
| Pode trocar o item por outro | Não | Sim, `lista[i] = ...` |
| Funciona sem posições, como em um `HashSet` | Sim | Não |

Comece pelo `foreach`. Mude para o `for` quando precisar do que ele não faz.

## Mexer no cesto durante o passeio

```csharp mexer.cs
List<string> cesto = ["camisa", "meia", "calça"];

foreach (string peca in cesto)
{
    if (peca == "meia") cesto.Remove(peca);
}
```

```bash
dotnet run mexer.cs
```

```text saída
Unhandled exception. System.InvalidOperationException: Collection was modified; enumeration operation may not execute.
```

*Collection was modified*: o conjunto foi alterado durante o passeio. Há dois consertos:

```csharp consertos.cs
List<string> cesto = ["camisa", "meia", "calça"];
cesto.RemoveAll(peca => peca == "meia");
Console.WriteLine(string.Join(", ", cesto));

List<string> outro = ["camisa", "meia", "calça"];
foreach (string peca in outro.ToList())
{
    if (peca == "meia") outro.Remove(peca);
}
Console.WriteLine(string.Join(", ", outro));
```

```bash
dotnet run consertos.cs
```

```text saída
camisa, calça
camisa, calça
```

O primeiro pede à própria lista que remova "todos os que forem meia". O `=>` ali é uma função curta, assunto de [lambdas](/conceitos/lambdas-em-csharp). O segundo passeia por uma **cópia** e mexe no original.

## O que há por baixo

O compilador troca o `foreach` por um `while` com um **enumerador**, que é um marcador de posição. Este código faz o mesmo que o primeiro exemplo:

```csharp porbaixo.cs
List<string> cesto = ["camisa", "calça"];

using var marcador = cesto.GetEnumerator();

while (marcador.MoveNext())
{
    string peca = marcador.Current;
    Console.WriteLine($"Separei: {peca}");
}
```

```bash
dotnet run porbaixo.cs
```

```text saída
Separei: camisa
Separei: calça
```

| Peça | Papel |
| --- | --- |
| `GetEnumerator()` | Cria o marcador, parado **antes** do primeiro |
| `MoveNext()` | Anda um. Devolve `false` quando acabou |
| `Current` | O item em que o marcador está |

Você não vai escrever assim no dia a dia. Saber disso explica duas coisas: por que o `foreach` não precisa saber o tamanho, e por que qualquer tipo que ofereça um marcador pode ser percorrido, até os [que você criar](/conceitos/yield-produzir-um-item-por-vez-em-csharp).

> [!nao] A variável não aceita troca
>
> Dentro do laço, `peca = "outra"` não compila. Ela é só uma janela para o item. Já **alterar por dentro** um objeto, como `pedido.Pago = true`, pode, porque a janela mostra o objeto de verdade.

> [!atencao] Percorrer null
>
> Se a lista for `null`, o `foreach` cai com `NullReferenceException`. Uma lista **vazia** não tem problema nenhum: dá zero voltas. Por isso, métodos que devolvem listas devem devolver uma vazia, e nunca `null`.
