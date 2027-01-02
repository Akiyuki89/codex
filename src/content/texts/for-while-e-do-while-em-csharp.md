> [!definicao]
>
> Um **laço** repete um pedaço de código. Há três: o **for**, para quando você sabe **quantas** vezes; o **while** ("enquanto"), para quando depende de uma condição; e o **do while**, que faz **primeiro** e pergunta depois.

> [!analogia] Torcer, secar e provar
>
> Torcer a cortina: **dez voltas**, contadas. Isso é `for`. Secar a cortina: **enquanto estiver úmida**, mais cinco minutos. Ninguém sabe quantas vezes, e, se ela já chegar seca, nenhuma. Isso é `while`. Provar a temperatura da água: põe-se a mão **uma vez, com certeza**, e repete-se se estiver fria. Isso é `do while`.

```animacao
torcer-secar-e-provar-cs
```

## for: contar

```csharp torcer.cs
for (int volta = 1; volta <= 4; volta++)
{
    Console.WriteLine($"Volta {volta}");
}

Console.WriteLine("Torcida!");
```

```bash
dotnet run torcer.cs
```

```text saída
Volta 1
Volta 2
Volta 3
Volta 4
Torcida!
```

Entre os parênteses há três partes, separadas por `;`:

| Parte | Aqui | Quando roda |
| --- | --- | --- |
| Começo | `int volta = 1` | Uma vez, antes de tudo |
| Condição | `volta <= 4` | Antes de **cada** volta |
| Passo | `volta++` | Depois de **cada** volta |

O passo pode ser outro. De trás para a frente, `i--`. De dois em dois, `i += 2`:

```csharp passos.cs
for (int i = 3; i > 0; i--) Console.Write($"{i} ");
for (int i = 0; i <= 10; i += 5) Console.Write($"{i} ");
Console.WriteLine();
```

```bash
dotnet run passos.cs
```

```text saída
3 2 1 0 5 10 
```

É comum ver `for (int i = 0; i < n; i++)`. Começando do zero e parando **antes** de `n`, são exatamente `n` voltas, e `i` acompanha as posições de uma lista.

## while: enquanto

```csharp secar.cs
int umidade = 85;
int minutos = 0;

while (umidade > 10)
{
    umidade -= 25;
    minutos += 5;
    Console.WriteLine($"{minutos} min: {umidade}%");
}

Console.WriteLine("Seca!");
```

```bash
dotnet run secar.cs
```

```text saída
5 min: 60%
10 min: 35%
15 min: 10%
Seca!
```

A pergunta vem **antes**. Se a umidade começasse em 5, o bloco não rodaria nenhuma vez.

## do while: faça e depois pergunte

```csharp provar.cs
int graus = 60;

do
{
    Console.WriteLine($"Provei: {graus} graus");
    graus += 10;
} while (graus < 40);
```

```bash
dotnet run provar.cs
```

```text saída
Provei: 60 graus
```

A condição já era falsa desde o começo, e mesmo assim rodou uma vez. Com `while`, não teria rodado. É o laço certo para menus: mostra-se as opções uma vez, com certeza, e repete-se enquanto a pessoa não sair.

Não esqueça o `;` no fim do `while (...)`, que só existe no `do while`.

## O laço que não acaba

Se nada dentro do bloco muda a condição, ela é verdadeira para sempre:

```csharp
int umidade = 70;

while (umidade > 10)
{
    Console.WriteLine("Secando...");
}
```

Esse programa escreve sem parar. Aperte **Ctrl + C** no terminal para interromper. Ao escrever um `while`, pergunte-se: qual linha, aqui dentro, me aproxima do fim?

Às vezes se quer mesmo um laço sem fim, com a saída no meio. Escreve-se `while (true)` e usa-se o [break](/conceitos/break-continue-e-return-em-csharp).

## Um laço dentro do outro

O de dentro dá **todas** as voltas para cada volta do de fora:

```csharp etiquetas.cs
for (int maquina = 1; maquina <= 2; maquina++)
{
    for (int ciclo = 1; ciclo <= 3; ciclo++)
    {
        Console.Write($"M{maquina}-C{ciclo}  ");
    }
    Console.WriteLine();
}
```

```bash
dotnet run etiquetas.cs
```

```text saída
M1-C1  M1-C2  M1-C3  
M2-C1  M2-C2  M2-C3  
```

Duas máquinas, três ciclos cada: seis etiquetas. Com mil por mil, seria um milhão. Laço dentro de laço é onde muito programa fica lento.

```ramos
Qual laço?
Sei quantas vezes -> for
Quero passar por cada item de uma lista -> foreach
Repito até algo acontecer, e pode ser nenhuma -> while
Preciso de ao menos uma vez -> do while
```

> [!nao] O nome i
>
> Vem de *index*, índice. Para laços curtos, todo mundo usa `i`, e depois `j` e `k`. Quando o contador significa algo, como `volta` ou `maquina`, o nome inteiro ajuda mais.

> [!atencao] Um a mais, um a menos
>
> `i <= lista.Count` passa do fim, porque a última posição é `Count - 1`. É o erro mais antigo da programação. Com contagem a partir do zero, o sinal é `<`. Na dúvida, siga no papel a primeira e a última volta.
