> [!definicao]
>
> Uma **closure** (fechamento) é uma função que usa variáveis **de fora** dela, do lugar onde foi escrita. Diz-se que ela **captura** a variável. O ponto importante: captura-se a variável **em si**, e não o valor daquele momento.

> [!analogia] A lousa de preços
>
> Rute diz ao Beto: "cobre o preço que está **na lousa**". Ela não disse "cobre dez reais". Beto sai para trabalhar. Às três da tarde, Rute apaga o dez e escreve doze. Às quatro, Beto cobra... **doze**. Ele não levou o número. Levou a instrução de **olhar a lousa**. Se Rute queria fixar o dez, deveria ter anotado o dez em um papel e entregue.

```animacao
preco-na-lousa-cs
```

## Olhar a lousa

```csharp lousa.cs
decimal preco = 10m;
Func<int, decimal> cobrar = pecas => pecas * preco;

Console.WriteLine(cobrar(2));

preco = 12m;
Console.WriteLine(cobrar(2));
```

```bash
dotnet run lousa.cs
```

```text saída
20
24
```

A lambda é a mesma, e a resposta mudou. Quando ela roda, lê o `preco` **daquela hora**.

O caminho inverso também existe: a lambda pode **alterar** a variável de fora.

```csharp conta.cs
int lavagens = 0;
Action lavar = () => lavagens++;

lavar();
lavar();
Console.WriteLine(lavagens);
```

```bash
dotnet run conta.cs
```

```text saída
2
```

## A variável continua viva

Normalmente, uma variável some quando o método termina. Capturada, ela fica:

```csharp senhas.cs
Func<string> balcao1 = CriarSenhas("A");
Func<string> balcao2 = CriarSenhas("B");

Console.WriteLine($"{balcao1()} {balcao1()} {balcao2()} {balcao1()}");

static Func<string> CriarSenhas(string letra)
{
    int ultima = 0;
    return () => $"{letra}{++ultima}";
}
```

```bash
dotnet run senhas.cs
```

```text saída
A1 A2 B1 A3
```

`CriarSenhas` já terminou, e `ultima` continua contando. Cada chamada criou **outra** variável, e por isso os balcões não se atrapalham.

Por baixo, o compilador cria uma classe escondida e põe ali as variáveis capturadas. A lambda é um método dessa classe.

## A armadilha do for

```csharp laco.cs
List<Action> avisos = [];

for (int i = 1; i <= 3; i++)
{
    avisos.Add(() => Console.Write($"{i} "));
}

foreach (Action a in avisos) a();
Console.WriteLine();
```

```bash
dotnet run laco.cs
```

```text saída
4 4 4 
```

Esperava-se `1 2 3`. O `for` tem **uma** variável `i`, uma lousa só, e as três lambdas olham para ela. Quando finalmente rodam, o laço já acabou, e lá está escrito 4.

O conserto é dar a cada volta a sua variável:

```csharp conserto.cs
List<Action> avisos = [];

for (int i = 1; i <= 3; i++)
{
    int volta = i;
    avisos.Add(() => Console.Write($"{volta} "));
}

foreach (Action a in avisos) a();
Console.WriteLine();

List<Action> outros = [];
foreach (string nome in new[] { "Ana", "Beto" }) outros.Add(() => Console.Write($"{nome} "));
foreach (Action a in outros) a();
Console.WriteLine();
```

```bash
dotnet run conserto.cs
```

```text saída
1 2 3 
Ana Beto 
```

`volta` nasce de novo a cada passagem. No `foreach` isso já vem resolvido: cada volta tem a sua `nome`.

| Laço | Variável da volta | Precisa copiar? |
| --- | --- | --- |
| `for` | Uma para todas | Sim |
| `foreach` | Uma por volta | Não |
| `while` | A que você declarou fora | Sim |

## Proibir a captura

Quando a lambda não deveria depender de nada, peça ao compilador que confira:

```csharp proibida.cs
decimal preco = 10m;
Func<int, decimal> cobrar = static pecas => pecas * preco;
```

```bash
dotnet run proibida.cs
```

```text saída
proibida.cs(2,53): error CS8820: A static anonymous function cannot contain a reference to 'preco'.
```

Além de evitar engano, uma lambda que não captura é criada **uma vez** e reaproveitada. A que captura cria objetos novos a cada passagem. Em código comum, isso não se nota.

```ramos
Foi de propósito?
Quero o valor de agora, fixo -> Copie para uma variável nova antes
Quero sempre o valor atual -> Capture direto
Não deveria usar nada de fora -> static na frente
```

> [!nao] O nome
>
> "Fechamento" vem da matemática: a função se fecha sobre o que precisa do lado de fora e leva tudo junto. Em outras linguagens a ideia é a mesma, e a armadilha do `for` também.

> [!atencao] A lambda que segura a memória
>
> Se uma lambda fica guardada em um lugar que dura o programa inteiro, como um evento ou uma lista `static`, tudo o que ela capturou fica junto. Uma lambda de uma linha pode segurar uma lista de cem megabytes. O assunto volta em [vazamento de memória](/conceitos/vazamento-de-memoria-no-dotnet).
