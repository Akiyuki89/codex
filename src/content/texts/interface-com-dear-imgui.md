> [!definicao]
>
> O **Dear ImGui** é uma biblioteca de C++ para fazer **painéis de ferramenta**: janelas, botões, réguas, listas. Ela trabalha em **modo imediato**: em vez de criar um botão e guardá-lo, você **diz a cada quadro** que ali existe um botão, e ela desenha e responde se foi clicado.

> [!analogia] O desenho na areia
>
> Na beira do mar, cada onda apaga o que você desenhou. Então você desenha **de novo**, a cada onda, olhando para o que é verdade agora. Mudou de ideia? O próximo desenho já sai diferente. Não há desenho velho para apagar nem para consertar.

```animacao
desenho-na-areia-cpp
```

## Retido ou imediato

| | Modo retido (páginas, Qt) | Modo imediato |
| --- | --- | --- |
| Criar um botão | Uma vez; guarda o objeto | Todo quadro, uma linha |
| Clique | Uma função registrada | `if (Button("Curar"))` |
| Valor mudou no jogo | Avisar a interface | Nada: ela lê a variável |
| Bom para | Programas com telas ricas | Ferramentas dentro de um laço de jogo |

## Um painel de verdade

A biblioteca tem licença MIT e vem em poucos arquivos `.cpp`. Você junta ao projeto os quatro principais e dois "adaptadores" (*backends*): um para a janela e outro para o desenho. Aqui são SDL3 e OpenGL. Compilados uma vez, viram uma biblioteca:

```bash
g++ -O2 -c imgui/imgui*.cpp imgui/backends/imgui_impl_{sdl3,opengl3}.cpp -Iimgui -Iimgui/backends
ar rcs libimgui.a imgui*.o
```

```cpp painel.cpp
#include <SDL3/SDL.h>
#include <SDL3/SDL_opengl.h>
#include "imgui.h"
#include "imgui_impl_opengl3.h"
#include "imgui_impl_sdl3.h"

struct Faisca { float velocidade = 60; int vida = 2; bool escudo = true; float cor[3] = {1, 0.8f, 0.2f}; };

void painel(Faisca& f) {
  ImGui::SetNextWindowSize({300, 180}, ImGuiCond_FirstUseEver);
  if (ImGui::Begin("Faísca")) {
    ImGui::SliderFloat("velocidade", &f.velocidade, 0, 200, "%.0f");
    ImGui::SliderInt("vida", &f.vida, 0, 3);
    ImGui::Checkbox("escudo", &f.escudo);
    ImGui::ColorEdit3("cor", f.cor);
    if (ImGui::Button("Curar")) f.vida = 3;
    ImGui::SameLine();
    ImGui::TextDisabled("%s", f.vida == 0 ? "sem bateria" : "andando");
  }
  ImGui::End();                                      // sempre, mesmo se Begin devolver falso
}

int main() {
  SDL_Init(SDL_INIT_VIDEO);
  SDL_Window* janela = SDL_CreateWindow("Editor", 400, 240, SDL_WINDOW_OPENGL);
  SDL_GLContext gl = SDL_GL_CreateContext(janela);
  ImGui::CreateContext();
  ImGui_ImplSDL3_InitForOpenGL(janela, gl);
  ImGui_ImplOpenGL3_Init();

  Faisca f;
  for (bool aberto = true; aberto;) {
    for (SDL_Event e; SDL_PollEvent(&e);) {
      ImGui_ImplSDL3_ProcessEvent(&e);               // mouse e teclado chegam por aqui
      if (e.type == SDL_EVENT_QUIT) aberto = false;
    }
    ImGui_ImplOpenGL3_NewFrame();
    ImGui_ImplSDL3_NewFrame();
    ImGui::NewFrame();
    painel(f);                                       // descreve tudo de novo
    ImGui::Render();

    glClearColor(0, 0, 0, 1);
    glClear(GL_COLOR_BUFFER_BIT);
    // ... aqui o jogo se desenha ...
    ImGui_ImplOpenGL3_RenderDrawData(ImGui::GetDrawData());   // e o painel vai por cima
    SDL_GL_SwapWindow(janela);
  }
  ImGui_ImplOpenGL3_Shutdown();
  ImGui_ImplSDL3_Shutdown();
  ImGui::DestroyContext();
  SDL_Quit();
}
```

```bash
g++ -std=c++23 painel.cpp -o painel -limgui -lSDL3 -lGL && ./painel
```

Um pedaço da janela, mostrado com letras (o texto dela é pequeno demais para ler assim, mas dá para ver o título, as réguas e a cor):

```text saída
 ......................................................................
 :-+=::+-+-=-=--=::::::::::::::::::::::::::::::::::::::::::::::::::::::
 ::::::::-:::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
 ......................................................................
 ...............==-.....-:-......................::-:-:::.::--:--:.....
 ...............--:.....:.........................::.::::.::::::::.....
 .........................:::::::::::..................................
 ........................++==========............:--:+:-...............
 .........................:::::::::::..................................
 ....::.........:......................................................
 ..:-:..-:=::-----.....................................................
 ...............:...........................::::.......................
 ..:...:::-.....=....:-:-...........-.:.....*###::::::.................
 ..:...:..:.....-...:.:.:...........:.:.....+***:::::..................
 ..::::::::::..........................................................
 ..-====-+=-:..:::::-:::-:.............................................
 ..::::::::::..........................................................
 ......................................................................
 ......................................................................
 ......................................................................
 .....................................................................:
 .                                                                 ....
```

Toda a interface está em `painel`. O valor não mora na régua: mora em `f.velocidade`. Se o jogo mudar a velocidade, a régua anda sozinha no quadro seguinte.

## Ver e testar sem janela

O ImGui sabe escrever o painel **como texto**, e traz um adaptador vazio, que não desenha. Com os dois, dá para testar um painel em um programa de terminal, com um robô no mouse:

```cpp teste.cpp
#include <print>
#include "imgui.h"
#include "imgui_impl_null.h"

int main() {
  ImGui::CreateContext();
  ImGui_ImplNull_Init();
  ImGuiIO& io = ImGui::GetIO();
  io.IniFilename = nullptr;                          // não gravar posições de janela
  int vida = 1;
  ImVec2 botao;
  for (int quadro = 0; quadro < 6; ++quadro) {
    if (quadro == 1) io.AddMousePosEvent(botao.x + 4, botao.y + 4);
    if (quadro == 2) io.AddMouseButtonEvent(0, true);
    if (quadro == 3) io.AddMouseButtonEvent(0, false);
    ImGui_ImplNull_NewFrame();
    ImGui::NewFrame();
    ImGui::Begin("Faisca");
    bool mostrar = quadro == 0 || quadro == 5;
    if (mostrar) { std::println("quadro {}:", quadro); std::fflush(stdout); ImGui::LogToTTY(); }
    ImGui::SliderInt("vida", &vida, 0, 3);
    if (ImGui::Button("Curar")) { vida = 3; }
    botao = ImGui::GetItemRectMin();
    if (mostrar) { ImGui::LogFinish(); std::puts(""); }
    ImGui::End();
    ImGui::Render();
  }
  ImGui_ImplNull_Shutdown();
  ImGui::DestroyContext();
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste -limgui && ./teste
```

```text saída
quadro 0:
{ 1 } vida
[ Curar ]

quadro 5:
{ 3 } vida
[ Curar ]
```

O clique só valeu quando o botão do mouse foi **solto** em cima do botão da tela, como em qualquer programa.

## O rótulo é a identidade

Como nada fica guardado do seu lado, o ImGui reconhece cada peça pelo **rótulo**, somado à janela em que está. Dez botões "Apagar" em uma lista têm o mesmo nome, e ele avisa do conflito. Há duas saídas:

```cpp
for (int i = 0; i < int(itens.size()); ++i) {
  ImGui::PushID(i);                       // cada volta ganha um sobrenome
  if (ImGui::Button("Apagar")) apagar = i;
  ImGui::PopID();
}
ImGui::InputText("##nome", texto, sizeof texto);   // depois de ## é identidade, e não aparece
```

E repare em `apagar = i`: apagar o item **dentro** do laço estraga o próprio laço. Anote e faça depois.

## Com o jogo embaixo

Ao clicar no painel, o Faísca não deve atirar. Antes de ler a entrada do jogo, pergunte:

| Pergunta | Se for verdade |
| --- | --- |
| `io.WantCaptureMouse` | O mouse está em um painel; o jogo ignora os cliques |
| `io.WantCaptureKeyboard` | Alguém está digitando em um campo; o jogo ignora as teclas |

> [!atencao] Não é o menu do jogador
>
> O ImGui não cuida bem de animação, tradução, controle na TV e leitores de tela, e o visual é de ferramenta. Para a interface do jogo, veja [Interface do jogo (HUD)](/conceitos/interface-do-jogo-hud).
