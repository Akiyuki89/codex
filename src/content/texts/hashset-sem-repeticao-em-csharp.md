> [!definicao]
>
> Um **HashSet** é um **conjunto**: guarda itens sem repetir nenhum. Ele responde muito depressa a uma pergunta só: "**isto já está aqui?**". Por dentro é como um dicionário que só tem chaves.

> [!analogia] O álbum de figurinhas
>
> No álbum há **um lugar para cada figurinha**. Você abre um pacotinho: a 42 é nova? Cola. Já tem? Não há onde colar a segunda, e ela volta para a sua mão. Para saber se falta a 108, basta olhar o lugar dela. E, comparando o seu álbum com o do amigo, aparece na hora o que **trocar**.

```animacao
album-sem-repetida-cs
```

## Repetida não entra

```csharp album.cs
HashSet<int> album = [7, 42];

Console.WriteLine(album.Add(108));
Console.WriteLine(album.Add(42));
Console.WriteLine(album.Count);
Console.WriteLine(album.Contains(7));
```

```bash
dotnet run album.cs
```

```text saída
True
False
3
True
```

`Add` não dá erro com repetida. Ele responde `false`, "já tinha". Essa resposta é muito útil, porque junta a pergunta e a ação em uma linha só:

```csharp jaavisei.cs
string[] pedidos = ["Célia", "Beto", "Célia", "Ana", "Beto"];
HashSet<string> avisados = [];

foreach (string cliente in pedidos)
{
    if (avisados.Add(cliente))
        Console.WriteLine($"Avisando {cliente}");
}
```

```bash
dotnet run jaavisei.cs
```

```text saída
Avisando Célia
Avisando Beto
Avisando Ana
```

Cada cliente recebeu um aviso só, mesmo com dois pedidos.

## Tirar os repetidos de uma lista

```csharp repetidos.cs
List<string> cesto = ["meia", "camisa", "meia", "meia"];

HashSet<string> tipos = [.. cesto];
Console.WriteLine(tipos.Count);

List<string> semRepetir = cesto.Distinct().ToList();
Console.WriteLine(string.Join(", ", semRepetir));
```

```bash
dotnet run repetidos.cs
```

```text saída
2
meia, camisa
```

O `Distinct` é do [LINQ](/conceitos/o-que-e-linq) e usa um `HashSet` por dentro.

## Comparar dois álbuns

Estas contas entre conjuntos resolvem em uma linha o que pediria dois laços:

```csharp trocas.cs
HashSet<int> meu = [1, 2, 3, 4];
HashSet<int> seu = [3, 4, 5];

Console.WriteLine($"os dois têm:   {string.Join(" ", meu.Intersect(seu))}");
Console.WriteLine($"juntando tudo: {string.Join(" ", meu.Union(seu))}");
Console.WriteLine($"só eu tenho:   {string.Join(" ", meu.Except(seu))}");

meu.ExceptWith(seu);
Console.WriteLine($"meu agora:     {string.Join(" ", meu)}");
```

```bash
dotnet run trocas.cs
```

```text saída
os dois têm:   3 4
juntando tudo: 1 2 3 4 5
só eu tenho:   1 2
meu agora:     1 2
```

| Pergunta | Devolve um novo | Muda o próprio |
| --- | --- | --- |
| O que os dois têm | `Intersect` | `IntersectWith` |
| Tudo junto, sem repetir | `Union` | `UnionWith` |
| O que só o primeiro tem | `Except` | `ExceptWith` |
| O que só um dos dois tem | | `SymmetricExceptWith` |

Os que terminam em **With** alteram o conjunto da esquerda.

Um uso real: uma lista com os ids que **deveriam** existir e outra com os que **existem**. O `Except` diz o que falta.

Também há perguntas de sim ou não, como `IsSubsetOf`, "está todo contido em?", e `Overlaps`, "há algum em comum?".

## Ignorar maiúsculas

```csharp nomes.cs
var tecidos = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "Lã", "Seda" };

Console.WriteLine(tecidos.Contains("seda"));
Console.WriteLine(tecidos.Add("LÃ"));
```

```bash
dotnet run nomes.cs
```

```text saída
True
False
```

## Quando usar

```ramos
O que eu quero saber?
Se algo já está no grupo -> HashSet
Que valor está ligado a esta chave -> Dictionary
Qual é o terceiro da fila -> List
Quantas vezes cada um aparece -> Dictionary de contagem
```

Um `HashSet` **não tem posição**: `album[0]` nem compila. Ele responde se está, e não onde está.

> [!nao] Lista com Contains em um laço
>
> É um dos motivos mais comuns de programa lento: para cada item de uma lista, procurar em outra lista. Com dez mil de cada lado são cem milhões de comparações. Trocar a segunda por um `HashSet` resolve, mudando uma linha.

> [!atencao] Duas pessoas iguais não são iguais
>
> Com objetos de uma `class` comum, dois clientes com o mesmo nome e CPF entram **os dois**, porque o conjunto compara o endereço de cada um. Use `record`, ou guarde no conjunto só o CPF.
