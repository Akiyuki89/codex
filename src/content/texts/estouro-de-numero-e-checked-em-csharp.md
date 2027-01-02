> [!definicao]
>
> **Estouro** (*overflow*) é quando uma conta dá um número maior do que o tipo consegue guardar. Em C#, por padrão, o `int` não reclama: ele **dá a volta** e recomeça pelo outro lado. A palavra `checked` faz o C# reclamar.

> [!analogia] O contador da lavadora
>
> A lavadora antiga tem um contador de lavagens com **três rodinhas**. Depois de 998 vem 999. E depois? As três rodinhas giram juntas e mostram **000**. A máquina tem mil lavagens nas costas e jura que é nova. O contador não quebrou. Só não tinha uma quarta rodinha, e ninguém foi avisado.

```animacao
contador-de-tres-rodinhas-cs
```

## Ver acontecer

```csharp volta.cs
int lavagens = int.MaxValue;
Console.WriteLine(lavagens);

lavagens++;
Console.WriteLine(lavagens);
```

```bash
dotnet run volta.cs
```

```text saída
2147483647
-2147483648
```

De dois bilhões positivos para dois bilhões **negativos**, somando um. Sem erro e sem aviso.

Por que negativo, e não zero? O `int` usa 32 chaves de liga e desliga, e uma delas marca o sinal. A conta invadiu essa chave.

## Onde isso morde

Ninguém conta até dois bilhões somando de um em um. O estouro vem de **multiplicações**:

```csharp bytes.cs
int gigas = 3;
int emBytes = gigas * 1024 * 1024 * 1024;

Console.WriteLine(emBytes);
```

```bash
dotnet run bytes.cs
```

```text saída
-1073741824
```

Três gigabytes "negativos". Um programa que compara esse valor com o espaço livre no disco vai sempre achar que cabe.

## checked: quero ser avisado

```csharp avisa.cs
int lavagens = int.MaxValue;

checked
{
    lavagens++;
}
```

```bash
dotnet run avisa.cs
```

```text saída
Unhandled exception. System.OverflowException: Arithmetic operation resulted in an overflow.
   at Program.<Main>$(String[] args) in avisa.cs:line 5
```

Agora o programa para no lugar certo, com `OverflowException`. Parar é ruim. Seguir com um número falso é pior.

Também existe em forma curta, para uma conta só: `int novo = checked(a * b);`.

## Cada tipo reage de um jeito

| Tipo | O que faz ao estourar |
| --- | --- |
| `int`, `long`, `byte` | Dá a volta, calado. Com `checked`, avisa |
| `decimal` | **Sempre** avisa, com `OverflowException` |
| `double` | Vira `∞` |

E quando a conta é feita só com números escritos no código, o compilador percebe antes de rodar:

```csharp constante.cs
int segundos = 100_000 * 60 * 60 * 24;
```

```bash
dotnet run constante.cs
```

```text saída
constante.cs(1,16): error CS0220: The operation overflows at compile time in checked mode
```

## A armadilha do long

Guardar em um `long` não basta, se a conta foi feita em `int`:

```csharp tarde.cs
int gigas = 3;

long errado = gigas * 1024 * 1024 * 1024;
long certo = gigas * 1024L * 1024 * 1024;

Console.WriteLine(errado);
Console.WriteLine(certo);
```

```bash
dotnet run tarde.cs
```

```text saída
-1073741824
3221225472
```

Na primeira, os quatro números são `int`, a conta estoura, e **depois** o resultado errado vai para o `long`. O `L` em `1024L` faz a conta inteira acontecer em `long`.

```ramos
O que eu faço com este número?
Conto peças de um pedido -> int, sem preocupação
Somo bytes, segundos ou ids de muitas tabelas -> long desde a primeira conta
É valor em dinheiro -> decimal, que já avisa
Um número errado causa prejuízo -> Envolva a conta em checked
```

> [!nao] Ligar para o projeto inteiro
>
> No `.csproj`, `<CheckForOverflowUnderflow>true</CheckForOverflowUnderflow>` faz todas as contas do projeto avisarem. Custa um pouquinho de velocidade e pega erros que ninguém veria.

> [!atencao] O cast também dá a volta
>
> `(int)umLong` e `(byte)umInt` cortam calados o que não cabe. Ponha o cast dentro de `checked` quando o valor vem de fora: `checked((byte)total)`.
