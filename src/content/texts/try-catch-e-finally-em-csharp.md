> [!definicao]
>
> Uma **exceção** é um erro que acontece com o programa **rodando**: o arquivo sumiu, a internet caiu, o texto não era um número. Ela interrompe o que estava em andamento e sobe até achar quem cuide. **try** marca o trecho vigiado, **catch** cuida do erro, e **finally** faz a arrumação final.

> [!analogia] Casamento ao ar livre
>
> A cerimônia está marcada para o **jardim**. Esse é o plano, o `try`. Se **chover**, todos vão para a tenda: `catch (Chuva)`. Se **faltar luz**, acendem-se as velas: `catch (FaltaDeLuz)`. Cada problema tem o seu plano B. E, com sol, chuva ou velas, no fim alguém **recolhe as cadeiras**: `finally`. Sem plano nenhum, a primeira gota encerra a festa.

```animacao
casamento-no-jardim-cs
```

## Sem plano B

```csharp semplano.cs
Console.WriteLine("começo");
int pecas = int.Parse("doze");
Console.WriteLine($"fim: {pecas}");
```

```bash
dotnet run semplano.cs
```

```text saída
começo
Unhandled exception. System.FormatException: The input string 'doze' was not in a correct format.
   at Program.<Main>$(String[] args) in semplano.cs:line 2
```

O `fim` nunca apareceu. Leia o aviso em três partes:

- `System.FormatException` é o **tipo** do erro;
- o texto depois é a **mensagem**;
- as linhas `at ...` são o caminho, da mais funda para a mais externa. A que tem o nome do **seu** arquivo diz a linha.

## Com plano B

```csharp plano.cs
foreach (string digitado in new[] { "12", "doze", "99999999999" })
{
    try
    {
        int pecas = int.Parse(digitado);
        Console.WriteLine($"{pecas} peças");
    }
    catch (FormatException)
    {
        Console.WriteLine($"\"{digitado}\" não é um número");
    }
    catch (OverflowException)
    {
        Console.WriteLine($"{digitado} é grande demais");
    }
}
```

```bash
dotnet run plano.cs
```

```text saída
12 peças
"doze" não é um número
99999999999 é grande demais
```

Quando `Parse` falha, o resto do `try` é pulado e entra o `catch` do tipo certo. Depois, o programa **segue** normalmente, a partir do que vem após os blocos.

Este exemplo serve para ver a mecânica. Para texto digitado, [TryParse](/conceitos/converter-com-tryparse-em-csharp) é melhor: alguém digitar errado não é um acontecimento excepcional.

## Ver o que houve

```csharp detalhe.cs
try
{
    File.ReadAllText("recibos.txt");
}
catch (FileNotFoundException e)
{
    Console.WriteLine($"tipo: {e.GetType().Name}");
    Console.WriteLine($"arquivo: {Path.GetFileName(e.FileName)}");
}
catch (Exception e)
{
    Console.WriteLine($"outro problema: {e.Message}");
}
```

```bash
dotnet run detalhe.cs
```

```text saída
tipo: FileNotFoundException
arquivo: recibos.txt
```

Os tipos de exceção formam uma família, com [herança](/conceitos/heranca-em-csharp). `FileNotFoundException` é filha de `IOException`, que é filha de `Exception`. Um `catch` pega o tipo escrito **e os filhos**. Por isso o mais específico vem antes, e o geral, por último. Na ordem trocada, o compilador recusa.

## finally: as cadeiras

```csharp cadeiras.cs
Festa(chove: false);
Festa(chove: true);

static void Festa(bool chove)
{
    try
    {
        Console.WriteLine("abre o jardim");
        if (chove) throw new InvalidOperationException("chuva");
        Console.WriteLine("cerimônia");
    }
    catch (InvalidOperationException e)
    {
        Console.WriteLine($"vai para a tenda: {e.Message}");
    }
    finally
    {
        Console.WriteLine("recolhe as cadeiras\n");
    }
}
```

```bash
dotnet run cadeiras.cs
```

```text saída
abre o jardim
cerimônia
recolhe as cadeiras

abre o jardim
vai para a tenda: chuva
recolhe as cadeiras
```

O `finally` rodou nas duas. Ele roda até se houver um `return` no meio. No dia a dia você o escreve pouco, porque o [using](/conceitos/idisposable-e-a-instrucao-using-em-csharp) faz isso para arquivos e conexões.

## O erro sobe

Uma exceção não precisa ser tratada onde nasceu. Ela sobe de método em método, até alguém pegar:

```csharp sobe.cs
try { Atender(); }
catch (Exception e) { Console.WriteLine($"balcão: {e.Message}"); }

static void Atender() => Lavar();
static void Lavar() => Ligar();
static void Ligar() => throw new InvalidOperationException("sem energia");
```

```bash
dotnet run sobe.cs
```

```text saída
balcão: sem energia
```

`Lavar` e `Atender` não sabiam o que fazer, e não fingiram saber. Quem decide é quem tem a **visão** do todo.

| Onde está o código | O que fazer |
| --- | --- |
| Funções pequenas, no fundo | Deixar subir |
| Quem sabe tentar de outro jeito | Pegar e tentar |
| A borda do programa: tela, API, tarefa agendada | Pegar, registrar e responder com uma mensagem clara |

```ramos
Ponho um try aqui?
Sei o que fazer se der errado -> Sim
Só vou mostrar o erro e lançar de novo -> Não. Deixe subir
É para o programa não parar, e pronto -> Não. Ele vai continuar errado
É a borda do sistema -> Sim, uma vez
```

> [!nao] Na web há um lugar só
>
> No ASP.NET Core, quem pega o que sobrou é o [tratamento global](/conceitos/tratamento-global-de-excecoes-com-iexceptionhandler-no-aspnet). Os métodos de dentro quase não têm `try`.

> [!atencao] O catch vazio
>
> `catch { }` engole o erro em silêncio. O pedido não foi gravado, ninguém soube, e a Célia volta amanhã. Se você realmente pode ignorar, pegue **só** aquele tipo e escreva em um comentário por quê.
