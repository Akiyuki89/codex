> [!definicao]
>
> **SDL** (*Simple DirectMedia Layer*) e **GLFW** são bibliotecas que escondem o sistema operacional. Você pede uma janela, e elas conversam com o Windows, o Linux ou o macOS. A GLFW cuida de **janela e entrada**. A SDL cuida de quase **tudo o que um jogo pede ao sistema**.

> [!analogia] O fogareiro e a cozinha de acampamento
>
> Para acampar, você pode levar um **fogareiro**: pequeno, leve, esquenta a panela, e o resto é com você. Ou a **cozinha de acampamento**, com fogareiro, pia, talheres e caixa térmica. Pesa mais e já vem com o que costuma faltar. Quem só vai ferver água escolhe o primeiro.

```animacao
fogareiro-e-cozinha-cpp
```

## Lado a lado

| | GLFW | SDL 3 | raylib |
| --- | --- | --- | --- |
| Janela, teclado, mouse | Sim | Sim | Sim |
| Controle de videogame | Sim | Sim, com vibração e sensores | Sim |
| Som | Não | Sim | Sim |
| Desenho 2D pronto | Não | Sim, com placa de vídeo | Sim |
| Desenho 3D pronto | Não | Uma API de GPU, sem modelos | Sim |
| Android e iOS | Não | Sim | Android |
| Escrita em | C | C | C |
| Licença | zlib | zlib | zlib |

A licença zlib permite usar em jogo vendido, sem pagar.

## Uma janela com SDL 3

O laço é o mesmo que você já conhece da raylib. A novidade é que os eventos chegam **um a um**:

```cpp janela.cpp
#include <SDL3/SDL.h>

int main() {
  if (!SDL_Init(SDL_INIT_VIDEO)) { SDL_Log("erro: %s", SDL_GetError()); return 1; }

  SDL_Window* janela = nullptr;
  SDL_Renderer* pincel = nullptr;
  if (!SDL_CreateWindowAndRenderer("Faísca", 320, 160, 0, &janela, &pincel)) return 1;

  SDL_FRect corpo{20, 60, 50, 50};
  bool rodando = true;
  while (rodando) {
    SDL_Event e;
    while (SDL_PollEvent(&e)) {
      if (e.type == SDL_EVENT_QUIT) rodando = false;
      if (e.type == SDL_EVENT_KEY_DOWN && e.key.scancode == SDL_SCANCODE_RIGHT) corpo.x += 60;
    }
    SDL_SetRenderDrawColor(pincel, 0, 0, 0, 255);
    SDL_RenderClear(pincel);
    SDL_SetRenderDrawColor(pincel, 255, 220, 0, 255);
    SDL_RenderFillRect(pincel, &corpo);
    SDL_RenderPresent(pincel);
  }

  SDL_DestroyRenderer(pincel);
  SDL_DestroyWindow(janela);
  SDL_Quit();
}
```

```bash
g++ -std=c++23 janela.cpp -o janela -lSDL3 && ./janela
```

Três toques na seta para a direita, e a janela fica assim (em letras, como nas fotos dos primeiros jogos):

```text saída

                                        %%%%%%%%%%
                                        %%%%%%%%%%
                                        %%%%%%%%%%
                                        %%%%%%%%%%
                                        %%%%%%%%%%
```

Três diferenças para quem vem da raylib:

- você limpa e mostra o quadro com funções do **renderizador** (`SDL_Renderer`);
- cada `Create` tem o seu `Destroy`, e um erro se descobre com `SDL_GetError()`;
- um evento que não foi lido fica na fila. Por isso o `while` de dentro lê **todos**.

## Uma janela com GLFW

Com a GLFW, você ganha a janela e um **contexto** de OpenGL. Desenhar fica por sua conta:

```cpp com_glfw.cpp
#include <GLFW/glfw3.h>

int main() {
  if (!glfwInit()) return 1;
  GLFWwindow* janela = glfwCreateWindow(640, 360, "Faísca", nullptr, nullptr);
  if (!janela) { glfwTerminate(); return 1; }
  glfwMakeContextCurrent(janela);

  while (!glfwWindowShouldClose(janela)) {
    if (glfwGetKey(janela, GLFW_KEY_ESCAPE) == GLFW_PRESS) glfwSetWindowShouldClose(janela, GLFW_TRUE);
    glClearColor(0.1f, 0.1f, 0.3f, 1.0f);
    glClear(GL_COLOR_BUFFER_BIT);
    glfwSwapBuffers(janela);
    glfwPollEvents();
  }
  glfwTerminate();
}
```

Este exemplo é para rodar na sua máquina: abre uma janela azul-escura, que fecha com Esc. O próximo passo, dentro dela, é [o primeiro triângulo](/conceitos/um-triangulo-em-opengl).

No Linux há hoje dois sistemas de janelas, o X11 e o Wayland. A GLFW (desde a 3.4) e a SDL 3 falam com os dois e escolhem ao abrir.

## Qual usar

```ramos
O que o projeto precisa?
Aprender, protótipo, jogo 2D -> raylib
Estudar OpenGL ou Vulkan no computador -> GLFW
Engine ou jogo para computador, celular e console -> SDL
Já usa Unreal, Unity ou Godot -> Nenhuma: a engine traz a dela
```

A raylib pode ser montada sobre a GLFW, o padrão no computador, ou sobre a SDL. Trocar não muda o código do seu jogo: é a camada de plataforma funcionando.

A SDL tem também versões para consoles, entregues só a quem tem contrato com cada fabricante. É o assunto de [Consoles: o que muda](/conceitos/consoles-o-que-muda). Um passo a passo maior está em [SDL em jogos](/conceitos/sdl-em-jogos).

> [!atencao] Tutorial da versão errada
>
> A SDL 3 trocou nomes em relação à SDL 2: funções, eventos e até o que elas devolvem. `SDL_Init` antes devolvia 0 quando dava certo; agora devolve `true`. Antes de copiar um exemplo, olhe se ele inclui `SDL3/SDL.h` ou `SDL2/SDL.h`.
