> [!definicao]
>
> São três ordens que quebram o caminho normal. **continue**: esta volta acabou, vá para a próxima. **break**: o laço acabou. **return**: o **método** acabou.

> [!analogia] Conferir os bolsos
>
> Alguém confere os bolsos de uma pilha de calças. Calça sem bolso? **Passa para a próxima** sem conferir: `continue`. Achou a aliança que o cliente perdeu? **Para de procurar**, porque já achou, e vai fazer outra coisa: `break`. Tocou o alarme de incêndio? **Larga tudo** e sai do prédio: `return`.

```animacao
bolsos-alianca-e-alarme-cs
```

## continue: esta não

```csharp pular.cs
int[] bolsos = [2, 0, 4, 0, 1];

foreach (int quantos in bolsos)
{
    if (quantos == 0) continue;

    Console.WriteLine($"Conferi {quantos} bolso(s)");
}
```

```bash
dotnet run pular.cs
```

```text saída
Conferi 2 bolso(s)
Conferi 4 bolso(s)
Conferi 1 bolso(s)
```

Nas voltas com zero, tudo o que vem **depois** do `continue` foi pulado. O laço seguiu com a próxima.

## break: já achei

```csharp achei.cs
string[] achados = ["lenço", "moeda", "aliança", "botão"];
int conferidos = 0;

foreach (string item in achados)
{
    conferidos++;
    if (item == "aliança") break;
}

Console.WriteLine($"Parei depois de {conferidos} de {achados.Length}");
```

```bash
dotnet run achei.cs
```

```text saída
Parei depois de 3 de 4
```

O quarto item nem foi olhado. Em uma lista com um milhão de itens, parar cedo faz diferença.

O `break` também é o par do laço sem fim. Repete-se para sempre, e alguém no meio decide a hora de sair:

```csharp menu.cs
while (true)
{
    Console.WriteLine("Peça (ou 'fim'):");
    string? peca = Console.ReadLine();

    if (peca is null or "fim") break;

    Console.WriteLine($"  anotei {peca}");
}

Console.WriteLine("Caderno fechado");
```

```bash
printf 'camisa\ncalça\nfim\n' | dotnet run menu.cs
```

```text saída
Peça (ou 'fim'):
  anotei camisa
Peça (ou 'fim'):
  anotei calça
Peça (ou 'fim'):
Caderno fechado
```

O `printf` faz as vezes de quem digita.

## return: vou embora

`return` sai do **método** em que está, não importa quantos laços haja em volta. Se o método devolve algo, o valor vai junto:

```csharp procurar.cs
string[][] pilhas = [["lenço", "moeda"], ["aliança", "botão"], ["chave"]];

Console.WriteLine(AcharPilha("aliança"));
Console.WriteLine(AcharPilha("relógio"));

int AcharPilha(string procurado)
{
    for (int i = 0; i < pilhas.Length; i++)
    {
        foreach (string item in pilhas[i])
        {
            if (item == procurado) return i;
        }
    }

    return -1;
}
```

```bash
dotnet run procurar.cs
```

```text saída
1
-1
```

A aliança está na pilha 1, que é a segunda, contando do zero. O relógio não está em nenhuma, e o método chegou até o fim e devolveu `-1`, o sinal combinado de "não achei".

Um `break` ali dentro teria saído só do `foreach`, e o `for` continuaria procurando. Colocar a busca em um método e usar `return` é o jeito mais limpo de sair de dois laços.

## Os três lado a lado

| Ordem | Sai de onde | Continua em |
| --- | --- | --- |
| `continue` | Desta volta | Próxima volta |
| `break` | Do laço ou `switch` mais próximo | Linha depois do laço |
| `return` | Do método | Quem chamou o método |

Em um arquivo com instruções soltas, o `return` encerra o programa, porque o "método" é o [Main escondido](/conceitos/instrucoes-de-nivel-superior-e-o-metodo-main-em-csharp).

```ramos
O que eu quero interromper?
Só este item, e seguir com os outros -> continue
A procura inteira, e seguir com o resto do método -> break
O método todo -> return
```

> [!nao] E o goto?
>
> O C# tem `goto`, que pula para uma linha marcada. Ele torna difícil seguir o caminho do programa e quase nunca aparece. Se encontrar um, há jeito melhor.

> [!atencao] break dentro de um switch dentro de um laço
>
> O `break` do `case` encerra o **`switch`**, e o laço continua. Quem queria sair do laço fica sem entender por que ele não para. Use `return`, ou guarde um `bool` e confira na condição do laço.
