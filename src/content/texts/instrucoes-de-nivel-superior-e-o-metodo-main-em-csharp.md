> [!definicao]
>
> Todo programa precisa de um lugar para **começar**. Em C#, esse lugar é um método chamado `Main`. As **instruções de nível superior** (*top-level statements*) são o atalho moderno: você escreve as ordens soltas no arquivo, e o compilador as põe dentro de um `Main` por conta própria.

> [!analogia] Quem abre a loja
>
> A lavanderia tem muitas tarefas, mas o dia começa sempre igual: alguém pega **a chave** e abre **a porta da frente**. Se houvesse duas pessoas com a mesma tarefa, abrindo duas portas, ninguém saberia quem começou o dia. O `Main` é quem tem a chave. Só pode haver um.

```animacao
uma-chave-so-abre-a-loja-cs
```

## O jeito curto

```csharp curto.cs
Console.WriteLine("Loja aberta!");
```

```bash
dotnet run curto.cs
```

```text saída
Loja aberta!
```

## O jeito longo

Isto faz **exatamente a mesma coisa** e é o que aparece em sistemas mais antigos:

```csharp longo.cs
namespace Lavanderia;

class Program
{
    static void Main(string[] args)
    {
        Console.WriteLine("Loja aberta!");
    }
}
```

```bash
dotnet run longo.cs
```

```text saída
Loja aberta!
```

Palavra por palavra:

| Palavra | O que quer dizer |
| --- | --- |
| `namespace Lavanderia` | O sobrenome das peças deste arquivo, para não confundir com as de outros |
| `class Program` | Uma caixa que guarda métodos. Em C#, todo método mora em uma |
| `static` | Pode ser chamado sem criar um objeto antes |
| `void` | Não devolve nada |
| `Main` | O nome que o .NET procura para começar |
| `string[] args` | Os textos digitados no terminal |

Não decore. Cada palavra tem o seu artigo mais adiante. Por enquanto, saiba **reconhecer** o formato.

## O que o compilador monta por trás

As ordens soltas vão parar em uma classe chamada `Program`, igual à do jeito longo. Dá para provar: o programa consegue contar por onde passou até chegar a uma linha.

```csharp onde.cs
Console.WriteLine(Environment.StackTrace);
```

```bash
dotnet run onde.cs
```

```text saída
   at System.Environment.get_StackTrace()
   at Program.<Main>$(String[] args) in onde.cs:line 1
```

Leia a última linha: estamos em `Program`, no método `<Main>$`, que recebe `args`. Os símbolos estranhos no nome são de propósito: você nunca conseguiria criar outro igual sem querer.

## args e return continuam valendo

Mesmo sem ver o `Main`, você pode usar `args` e devolver um **código de saída** com `return`. Zero quer dizer "deu certo", e qualquer outro número é um aviso:

```csharp abrir.cs
if (args.Length == 0)
{
    Console.WriteLine("Faltou dizer quem está abrindo.");
    return 1;
}

Console.WriteLine($"{args[0]} abriu a loja.");
return 0;
```

```bash
dotnet run abrir.cs -- Rute
echo "código: $?"
dotnet run abrir.cs
echo "código: $?"
```

```text saída
Rute abriu a loja.
código: 0
Faltou dizer quem está abrindo.
código: 1
```

O `echo "código: $?"` é do terminal e mostra o código do último programa. Ferramentas automáticas olham esse número para saber se seguem em frente.

## As regras do atalho

**Um arquivo só.** Em um projeto, apenas um arquivo pode ter ordens soltas. Com dois, o compilador não saberia qual abre a loja.

**Tipos no fim.** As classes vêm depois das ordens. Ao contrário, dá erro:

```csharp ordem.cs
class Peca { }

Console.WriteLine("Loja aberta!");
```

```bash
dotnet run ordem.cs
```

```text saída
ordem.cs(3,1): error CS8803: Top-level statements must precede namespace and type declarations.
```

*Must precede* quer dizer "precisa vir antes": as instruções antes, as classes depois.

```ramos
Qual formato eu uso?
Programa novo, script ou API -> Instruções soltas
Projeto que já usa Main -> Siga o que está lá
Curso ou prova que pede Main -> Jeito longo, e funciona igual
```

> [!nao] E nas APIs?
>
> O `Program.cs` de uma API de ASP.NET Core é feito de instruções soltas. Você já viu uma com três linhas. O `Main` está lá, escondido, abrindo a loja.

> [!atencao] void Main não aceita await
>
> Quando o programa precisa esperar algo com `await`, o jeito longo pede outra assinatura: `static async Task Main(string[] args)`. Com instruções soltas, o compilador percebe e acerta sozinho.
