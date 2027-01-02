> [!definicao]
>
> Direct3D no Windows, Metal nos aparelhos da Apple, Vulkan no Linux e no Android. Uma **camada gráfica** é uma biblioteca com **um conjunto só de funções**, que traduz para [cada uma dessas APIs](/conceitos/opengl-vulkan-directx-12-e-metal). A **bgfx** é uma das mais antigas e usadas.

> [!analogia] O despachante do correio
>
> Você entrega os pacotes com uma etiqueta de números. O despachante não sai correndo com cada um. Junta todos, **põe em ordem de etiqueta** e só então carrega o caminhão: primeiro a zona norte inteira, depois a sul. Se amanhã trocarem caminhão por trem, para você nada muda.

```animacao
despachante-do-correio-cpp
```

## As opções

| Camada | Característica |
| --- | --- |
| **bgfx** | C++, licença BSD. Direct3D 11 e 12, Metal, Vulkan, OpenGL, WebGL e, em parte, WebGPU |
| **SDL_GPU** | Vem com a SDL 3. Vulkan, Direct3D 12 e Metal |
| **WebGPU** (Dawn, wgpu) | O padrão dos navegadores, também fora deles |
| **Diligent Engine** | Próxima das APIs modernas |
| **A da sua engine** | A Unreal chama a dela de RHI |

## Ordenar antes de mandar

O mais interessante da bgfx é a forma de trabalhar. Cada pedido recebe um **número** de 64 bits, montado com as partes que importam. Na hora de enviar, ela ordena **os números**, e pronto: o que é caro trocar fica junto.

Uma versão reduzida da ideia:

```cpp chave.cpp
#include <algorithm>
#include <cstdint>
#include <print>
#include <vector>

struct Pedido { uint64_t chave; int programa, textura; const char* nome; };

// da esquerda para a direita, do que mais manda ao que menos manda
uint64_t chave(int vista, bool vidro, int programa, int textura, float distancia) {
  auto d = uint64_t(std::clamp(distancia, 0.f, 1000.f) * 60);          // cabe em 16 bits
  if (vidro) d = 0xFFFF - d;                                           // vidro: do fundo para a frente
  uint64_t k = uint64_t(vista) << 56 | uint64_t(vidro) << 55;
  return vidro ? k | d << 39 | uint64_t(programa) << 31 | uint64_t(textura) << 15
               : k | uint64_t(programa) << 47 | uint64_t(textura) << 31 | d << 15;
}

int trocas(const std::vector<Pedido>& v) {
  int n = 0, programa = -1, textura = -1;
  for (auto& p : v) {
    if (p.programa != programa || p.textura != textura) ++n;
    programa = p.programa; textura = p.textura;
  }
  return n;
}

int main() {
  std::vector<Pedido> fila;
  auto pedir = [&](const char* nome, int vista, bool vidro, int programa, int textura, float longe) {
    fila.push_back({chave(vista, vidro, programa, textura, longe), programa, textura, nome});
  };
  pedir("placar", 1, false, 0, 0, 0);
  pedir("janela de perto", 0, true, 2, 7, 10);
  pedir("robô A", 0, false, 1, 3, 30);
  pedir("chão", 0, false, 1, 4, 5);
  pedir("janela ao longe", 0, true, 2, 7, 90);
  pedir("robô B", 0, false, 1, 3, 12);
  std::println("trocas de programa ou textura, na ordem do código: {}", trocas(fila));
  std::ranges::sort(fila, {}, &Pedido::chave);
  for (auto& p : fila) std::println("  {:016x}  {}", p.chave, p.nome);
  std::println("depois de ordenar: {}", trocas(fila));
}
```

O resultado:

```text saída
trocas de programa ou textura, na ordem do código: 6
  0000800181680000  robô B
  0000800183840000  robô A
  0000800200960000  chão
  00f5738100038000  janela ao longe
  00fed38100038000  janela de perto
  0100000000000000  placar
depois de ordenar: 4
```

Leia a ordem: os dois robôs, que usam a mesma textura, ficaram juntos, com o mais perto primeiro. As janelas vieram depois de tudo que é sólido, da mais longe para a mais perta, como a [transparência](/conceitos/transparencia-e-mistura-em-jogos) exige. O placar, da vista 1, ficou por último. Uma **única** ordenação de números resolveu três regras.

## O que a camada não resolve

- **Shaders.** O texto precisa virar o formato de cada API. A bgfx tem um compilador próprio para isso, com um dialeto parecido com GLSL.
- **Recursos únicos.** O que só uma API tem, ou demora a chegar, ou pede código à parte.
- **Diferenças finas.** O Y da textura para cima ou para baixo, a profundidade de 0 a 1 ou de -1 a 1.
- **Um defeito a mais para suspeitar.** Foi o seu código, a camada ou o driver?

## Preciso de uma?

```ramos
O que você está fazendo?
Aprendendo gráficos -> OpenGL puro, para entender o que a camada esconde
Um jogo 2D ou 3D pequeno -> raylib, que já decide por você
Uma engine própria para vários sistemas -> bgfx ou SDL_GPU
Pesquisa com o que há de mais novo -> a API direta, em um sistema só
```

> [!atencao] Escrever a própria camada
>
> É um projeto inteiro. Três APIs, vinte aparelhos e cinco anos depois, sobra pouco tempo para o jogo. Se for fazer a engine, **use** uma camada pronta e gaste a energia no que é só seu.
