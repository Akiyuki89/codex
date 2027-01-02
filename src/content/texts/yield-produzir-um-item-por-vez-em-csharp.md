> [!definicao]
>
> **yield return** transforma um método em uma **fonte de itens**. Ele entrega um, **pausa** ali mesmo e só continua quando alguém pede o próximo. O método não monta a lista inteira antes.

> [!analogia] O rodízio de pizza
>
> Em um rodízio, a cozinha não assa quarenta pizzas e empilha na sua mesa. O garçom traz **uma fatia**. Você come. Ele volta com **outra**. Disse "chega"? O forno para, e nada foi desperdiçado. Um método comum que devolve lista empilha as quarenta. O `yield` é o garçom.

```animacao
rodizio-de-pizza-cs
```

## Ver a pausa

```csharp rodizio.cs
foreach (string fatia in Servir())
{
    Console.WriteLine($"comi {fatia}");
    if (fatia == "calabresa") break;
}

IEnumerable<string> Servir()
{
    Console.WriteLine("[forno] assando muçarela");
    yield return "muçarela";

    Console.WriteLine("[forno] assando calabresa");
    yield return "calabresa";

    Console.WriteLine("[forno] assando portuguesa");
    yield return "portuguesa";
}
```

```bash
dotnet run rodizio.cs
```

```text saída
[forno] assando muçarela
comi muçarela
[forno] assando calabresa
comi calabresa
```

Forno, boca, forno, boca: os dois se **alternam**. A portuguesa nunca foi assada, porque ninguém pediu.

Repare no tipo: o método devolve `IEnumerable<string>`, mas não há lista nenhuma e nenhum `return lista`. O compilador monta a máquina que entrega um por vez.

## Comparar com a lista

| | `return lista` | `yield return` |
| --- | --- | --- |
| Quando trabalha | Tudo antes de devolver | Um pouco a cada pedido |
| Memória | Todos os itens juntos | Um item por vez |
| Parar no meio | O trabalho já foi feito | O resto nem acontece |
| Passear duas vezes | Já está pronto | Refaz o trabalho |

## Sem fim

Como nada é guardado, a sequência pode ser **infinita**. Quem consome decide a hora de parar:

```csharp senhas.cs
foreach (string senha in Senhas().Take(4))
{
    Console.Write($"{senha} ");
}

Console.WriteLine();

IEnumerable<string> Senhas()
{
    int numero = 1;

    while (true)
    {
        yield return $"A{numero:D3}";
        numero++;
    }
}
```

```bash
dotnet run senhas.cs
```

```text saída
A001 A002 A003 A004 
```

Um `while (true)` que não trava nada! A cada `yield`, o método dorme, e a variável `numero` fica guardada até a próxima vez. O `Take(4)` pede quatro e vai embora.

## Filtrar um arquivo enorme

Este é o uso que mais vale a pena. Um registro de 5 GB não cabe na memória, mas **uma linha** cabe:

```csharp linhas.cs
File.WriteAllLines("registro.txt", ["ok camisa", "erro meia", "ok lençol", "erro toalha"]);

foreach (string linha in SoErros("registro.txt"))
{
    Console.WriteLine(linha);
}

IEnumerable<string> SoErros(string arquivo)
{
    foreach (string linha in File.ReadLines(arquivo))
    {
        if (linha.StartsWith("erro")) yield return linha;
    }
}
```

```bash
dotnet run linhas.cs
```

```text saída
erro meia
erro toalha
```

`File.ReadLines` também entrega uma linha por vez. As duas fontes se encaixam como canos, e em nenhum momento o arquivo inteiro está na memória. Já `File.ReadAllLines`, com *All*, carrega tudo.

## Encerrar antes

`yield break` diz "não tenho mais nada":

```csharp encerrar.cs
Console.WriteLine(string.Join(" ", AteNegativo([3, 8, -1, 5])));

IEnumerable<int> AteNegativo(int[] numeros)
{
    foreach (int n in numeros)
    {
        if (n < 0) yield break;
        yield return n;
    }
}
```

```bash
dotnet run encerrar.cs
```

```text saída
3 8
```

```ramos
yield ou lista?
São muitos itens, e leio uma vez só -> yield
Talvez eu pare no meio -> yield
Vou percorrer várias vezes ou contar -> Lista pronta
São dez itens -> Lista, sem pensar duas vezes
```

> [!nao] O LINQ é feito disso
>
> `Where`, `Select` e `Take` são métodos com `yield`. Um `Where` tem umas cinco linhas: percorre, pergunta e entrega os que passam. Agora você saberia escrever um.

> [!atencao] A conferência que não confere
>
> Em um método com `yield`, **nada** roda na chamada, nem as primeiras linhas. Um `if (arquivo is null) throw ...` no começo só dispara no primeiro passo do `foreach`, longe de quem errou. Separe em dois: um método comum confere e chama outro, com o `yield`.
