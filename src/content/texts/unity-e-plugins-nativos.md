> [!definicao]
>
> A **Unity** é uma engine comercial em que o código do jogo é escrito em **C#**. Quem sabe C++ usa o que sabe em um **plugin nativo**: uma biblioteca compilada à parte, com funções que o C# chama pelo nome.

> [!analogia] O recado pela janelinha
>
> Na repartição, o público fala com o setor de dentro por uma **janelinha com formulário**. Não adianta explicar com gestos: só passa o que está escrito nos campos. Quem tem mil pedidos e vai mil vezes à janelinha passa o dia na fila. Quem leva **uma pasta com os mil** resolve em uma ida.

```animacao
recado-pela-janelinha-cpp
```

## Os dois lados

O plugin é C++ normal por dentro. Por fora, só funções de C:

```cpp bando.cpp
#include <cmath>
#include <cstdint>

struct Inimigo { float x, y, vel; int32_t vivo; };       // 16 bytes, sem bool nem std::string

extern "C" {
void mover_um(Inimigo* i, float alvoX, float alvoY, float dt) {
  float dx = alvoX - i->x, dy = alvoY - i->y, d = std::sqrt(dx * dx + dy * dy);
  if (!i->vivo || d < 0.001f) return;
  i->x += dx / d * i->vel * dt;
  i->y += dy / d * i->vel * dt;
}
void mover_todos(Inimigo* lista, int32_t n, float alvoX, float alvoY, float dt) {
  for (int32_t k = 0; k < n; ++k) mover_um(&lista[k], alvoX, alvoY, dt);
}
}
```

Do lado do C#, a mesma struct e as mesmas assinaturas. A Unity não está instalada aqui, então quem chama é um programa em C# comum. As declarações são iguais:

```csharp Jogo.cs
#:property AllowUnsafeBlocks=true
using System.Diagnostics;
using System.Runtime.InteropServices;

var bando = new Inimigo[100_000];
for (int k = 0; k < bando.Length; k++) bando[k] = new Inimigo { X = k, Y = 0, Vel = 10, Vivo = 1 };
Console.WriteLine($"tamanho da struct: {Marshal.SizeOf<Inimigo>()} bytes");

Nativo.mover_todos(bando, bando.Length, 0, 0, 0.1f);
Console.WriteLine($"o inimigo 50 foi de 50 para {bando[50].X}");

double um = Medir(() => { for (int k = 0; k < bando.Length; k++) Nativo.mover_um(ref bando[k], 0, 0, 0.01f); });
double todos = Medir(() => Nativo.mover_todos(bando, bando.Length, 0, 0, 0.01f));
Console.WriteLine($"cem mil chamadas: {um / todos:0.0} vezes o tempo de uma chamada só");

static double Medir(Action f) {
    double melhor = double.MaxValue;
    for (int r = 0; r < 60; r++) { var t = Stopwatch.GetTimestamp(); f(); melhor = Math.Min(melhor, Stopwatch.GetElapsedTime(t).TotalMilliseconds); }
    return melhor;
}

[StructLayout(LayoutKind.Sequential)]
struct Inimigo { public float X, Y, Vel; public int Vivo; }

static class Nativo {
    [DllImport("bando")] public static extern void mover_um(ref Inimigo i, float x, float y, float dt);
    [DllImport("bando")] public static extern void mover_todos([In, Out] Inimigo[] lista, int n, float x, float y, float dt);
}
```

O resultado:

```text saída
tamanho da struct: 16 bytes
o inimigo 50 foi de 50 para 49
cem mil chamadas: 2,1 vezes o tempo de uma chamada só
```

A conta por inimigo é a mesma. A diferença é o preço de **atravessar** de uma linguagem para a outra, pago em cada chamada.

## O que pode passar

| Passa bem | Dá problema |
| --- | --- |
| `int`, `float`, `double` | `std::string`, `std::vector` |
| Struct só com esses tipos | `bool`, que pode ter tamanhos diferentes |
| Lista de structs e a quantidade | Classe com métodos virtuais |
| Ponteiro opaco, guardado como `IntPtr` | Uma exceção de C++ atravessando |

Memória pedida no C++ se devolve no C++: ofereça um `criar` e um `destruir`.

## Dentro da Unity

Segundo a documentação da Unity 6:

- a biblioteca vai para a pasta `Assets/Plugins`, e o inspetor diz em quais sistemas ela entra;
- em sistemas com ligação estática, como iOS e Web, o nome no `DllImport` é `"__Internal"`;
- depois de carregada, ela **só é trocada reiniciando** o editor.

## Será que precisa?

**Antes de escrever C++ para a Unity**

```fluxo
Medir -> Arrumar o C# -> Burst e Jobs -> Ainda falta? -> Plugin nativo
```

O **Burst** compila um pedaço restrito do C# para código de máquina muito rápido, sem sair da linguagem. Em contas de jogo, ele costuma resolver. Plugin nativo brilha quando a biblioteca **já existe**: um leitor de formato, um aparelho, um motor de som.

Na versão final, a Unity pode ainda converter todo o seu C# em C++, com o **IL2CPP**. Você não escreve esse C++. Ele aparece nas pilhas de erro, e por isso ajuda saber lê-lo.

> [!atencao] Funcionou no editor
>
> O editor usa a biblioteca do **seu** computador. O celular precisa da dele, compilada para ARM. Sem ela, o jogo abre e cai na primeira chamada, com `DllNotFoundException`.
