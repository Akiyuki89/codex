> [!definicao]
>
> O .NET vigia o seu código: confere limites de arrays e cuida da memória. É o código **gerenciado**. Bibliotecas em C e C++ são **nativas**, sem essa vigilância. **Interoperabilidade** é chamar uma delas a partir do C#. E **unsafe** é pedir licença para mexer na memória **sem** a vigilância.

> [!analogia] A serra sem a proteção
>
> A serra da marcenaria tem uma **capa** que cobre a lâmina. Com ela, não se perde um dedo. Para certos cortes, a capa não deixa a madeira passar. O marceneiro então a tira, faz **aquele** corte, com calma, e a põe de volta. Ele não trabalha o dia inteiro sem capa porque "é mais rápido". E quem encomenda um corte em outra oficina precisa combinar a **medida**: se um fala em centímetro e o outro em polegada, a peça volta errada, sem aviso.

```animacao
serra-sem-protecao-cs
```

## Chamar uma função em C

Imagine que o fabricante da lavadora entrega uma biblioteca em C. Ela tem uma função:

```c lavadora.c
#include <stdio.h>

typedef struct { int pecas; double graus; } Programa;

int minutos(Programa p) {
    return 30 + p.pecas * 2 + (p.graus > 40 ? 15 : 0);
}

int conectar(const char *nome) {
    printf("  (em C) conectando a %s\n", nome);
    fflush(stdout);
    return 7;
}
```

Do lado do C#, declara-se a função, sem corpo, com `LibraryImport`:

```csharp loja.cs
#:property AllowUnsafeBlocks=true
using System.Runtime.InteropServices;

Console.WriteLine($"conexão: {Lavadora.Conectar("máquina 1")}");
Console.WriteLine($"{Lavadora.Minutos(new Programa { Pecas = 10, Graus = 60 })} minutos");

[StructLayout(LayoutKind.Sequential)]
struct Programa
{
    public int Pecas;
    public double Graus;
}

static partial class Lavadora
{
    [LibraryImport("lavadora", EntryPoint = "minutos")]
    public static partial int Minutos(Programa p);

    [LibraryImport("lavadora", EntryPoint = "conectar", StringMarshalling = StringMarshalling.Utf8)]
    public static partial int Conectar(string nome);
}
```

No Linux, com o compilador `gcc`:

```bash
dotnet build loja.cs -o saida
gcc -shared -fPIC lavadora.c -o saida/liblavadora.so
dotnet saida/loja.dll
```

```text saída
  (em C) conectando a máquina 1
conexão: 7
65 minutos
```

Um programa em C# rodou código em C. O que aconteceu em cada parte:

- `"lavadora"` é o nome da biblioteca. O .NET procura `liblavadora.so` no Linux, `lavadora.dll` no Windows e `liblavadora.dylib` no macOS.
- `LibraryImport` é um [gerador](/conceitos/geradores-de-codigo-fonte-no-dotnet): ele escreve a ponte ao compilar. Em código antigo você verá `DllImport`, que a monta com o programa rodando.
- `StringMarshalling.Utf8` converte o texto. O C# guarda letras em UTF-16, e o C daqui espera UTF-8 com um zero no fim.
- `LayoutKind.Sequential` garante os campos na mesma ordem do `struct` em C.

A `AllowUnsafeBlocks` é exigida porque o código gerado mexe em ponteiros.

## Combinar as medidas

Se os dois lados discordam do tamanho de um tipo, não há erro de compilação. Saem números sem sentido, ou o programa cai.

| Em C | Em C# |
| --- | --- |
| `int` | `int` |
| `long long` | `long` |
| `long` | `CLong` (muda de tamanho entre Windows e Linux) |
| `size_t` | `nuint` |
| `double` | `double` |
| `void *` | `nint` ou `void*` |
| `const char *` | `string`, com `StringMarshalling` |

Uma exceção do C# não atravessa para o C, e uma falha no C **derruba o processo**, sem `catch` que segure.

## Devolver o que o C entregou

Se a biblioteca entrega uma conexão que precisa ser fechada, o [coletor](/conceitos/o-coletor-de-lixo-do-dotnet) não sabe disso. Guarde o número em um `SafeHandle`, que fecha até quando há erro no caminho:

```csharp
sealed class Conexao : SafeHandleZeroOrMinusOneIsInvalid
{
    public Conexao() : base(ownsHandle: true) { }
    protected override bool ReleaseHandle() => Lavadora.Fechar(handle) == 0;
}
```

Assim ela entra em um [using](/conceitos/idisposable-e-a-instrucao-using-em-csharp) como qualquer outra.

## Tirar a capa

Dentro de um bloco `unsafe`, há **ponteiros**: variáveis que guardam um endereço de memória.

```csharp serra.cs
#:property AllowUnsafeBlocks=true

int[] pesos = [300, 900, 200];

unsafe
{
    fixed (int* p = pesos)
    {
        Console.WriteLine(p[1]);
        *(p + 2) = 777;
    }
}

Console.WriteLine(string.Join(", ", pesos));
```

```bash
dotnet run serra.cs
```

```text saída
900
300, 900, 777
```

`fixed` segura o array no lugar, porque o coletor costuma mudar objetos de endereço. `p[1]` lê o segundo item. Até aqui, igual a um array.

A diferença é o que acontece no erro. Com a capa, `pesos[50]` lança `IndexOutOfRangeException`. Sem ela, `p[50]` lê **o que estiver lá**, e escrever ali estraga a memória de outra parte do programa. O defeito aparece depois, longe da causa. Boa parte das falhas de segurança em programas de C nasce assim.

## Quase sempre há outro jeito

O mesmo trabalho, com a capa no lugar:

```csharp capa.cs
int[] pesos = [300, 900, 200];

Span<int> janela = pesos;
janela[2] = 777;
Console.WriteLine(string.Join(", ", pesos));

try { janela[50] = 1; }
catch (IndexOutOfRangeException) { Console.WriteLine("a capa segurou"); }
```

```bash
dotnet run capa.cs
```

```text saída
300, 900, 777
a capa segurou
```

O [Span](/conceitos/span-e-memory-no-dotnet) foi criado para isso, e o JIT retira a conferência quando consegue provar que ela sobra.

```ramos
Preciso disto?
Quero falar com um aparelho ou biblioteca em C -> LibraryImport
Já existe um pacote NuGet que faz a ponte -> Use o pacote
Quero deixar um laço mais rápido -> Span primeiro, e meça
Quero chamar uma classe de C++ -> Escreva funções em C em volta dela
Quero chamar a API do Windows -> O gerador CsWin32 escreve as declarações
```

> [!nao] A volta também existe
>
> Um programa em C pode chamar o seu C#: com [Native AOT](/conceitos/native-aot-no-dotnet) e o atributo `UnmanagedCallersOnly`, o C# vira uma biblioteca nativa. E, para programas separados, costuma ser mais tranquilo conversar por HTTP do que dividir a mesma memória.

> [!atencao] Funcionou aqui
>
> A biblioteca nativa é feita para **um** sistema e **um** processador. O `.so` do seu Linux x64 não abre no Windows nem em um servidor Arm. O erro é `DllNotFoundException`, e aparece na primeira chamada, não na abertura. Leve uma versão para cada lugar e teste em cada um.
