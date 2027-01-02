> [!definicao]
>
> Em [SDL e GLFW](/conceitos/sdl-e-glfw-em-jogos) você abriu uma janela. Aqui, um **jogo pequeno** com o que a **SDL 3** tem de próprio: o laço por funções, texturas, controle e som.

> [!analogia] O teatro alugado
>
> Um grupo aluga um teatro com equipe. Não abre a bilheteria nem apaga a luz: entrega **quatro folhas**. "Ao abrir, faça isto. A cada cena, isto. Se alguém da plateia chamar, isto. Ao fechar, isto." O teatro decide a hora. O mesmo grupo se apresenta em outra cidade com as mesmas folhas.

```animacao
teatro-alugado-cpp
```

## Quatro funções no lugar do laço

Em celulares e navegadores, quem manda no laço é o sistema. Por isso a SDL 3 oferece este jeito: você escreve as funções, e ela as chama.

```cpp coleta.cpp
#define SDL_MAIN_USE_CALLBACKS
#include <SDL3/SDL.h>
#include <SDL3/SDL_main.h>
#include <vector>

struct Jogo {
  SDL_Window* janela = nullptr;
  SDL_Renderer* pincel = nullptr;
  SDL_Texture* robo = nullptr;
  float x = 20, y = 60;
  int juntas = 0;
  std::vector<SDL_FRect> baterias{{110, 70, 14, 24}, {180, 70, 14, 24}, {250, 20, 14, 24}};
  Uint64 antes = 0;
};

// uma figura feita aqui mesmo: 8 linhas de 8 pontos
static SDL_Texture* desenhar_robo(SDL_Renderer* p) {
  const char* mapa[8] = {"..####..", ".######.", ".#.##.#.", ".######.", "..####..", ".######.", "..#..#..", ".##..##."};
  SDL_Surface* s = SDL_CreateSurface(8, 8, SDL_PIXELFORMAT_RGBA32);
  for (int l = 0; l < 8; ++l)
    for (int c = 0; c < 8; ++c)
      SDL_WriteSurfacePixel(s, c, l, 255, 220, 0, mapa[l][c] == '#' ? 255 : 0);
  SDL_Texture* t = SDL_CreateTextureFromSurface(p, s);      // da memória para a placa
  SDL_DestroySurface(s);
  SDL_SetTextureScaleMode(t, SDL_SCALEMODE_NEAREST);        // pontos nítidos ao ampliar
  return t;
}

SDL_AppResult SDL_AppInit(void** estado, int, char**) {     // ao abrir
  auto* j = new Jogo;
  *estado = j;
  if (!SDL_Init(SDL_INIT_VIDEO | SDL_INIT_GAMEPAD)) return SDL_APP_FAILURE;
  if (!SDL_CreateWindowAndRenderer("Faísca", 320, 160, 0, &j->janela, &j->pincel)) return SDL_APP_FAILURE;
  j->robo = desenhar_robo(j->pincel);
  return SDL_APP_CONTINUE;
}

SDL_AppResult SDL_AppEvent(void*, SDL_Event* e) {           // a cada acontecimento
  if (e->type == SDL_EVENT_QUIT) return SDL_APP_SUCCESS;
  if (e->type == SDL_EVENT_GAMEPAD_ADDED) SDL_OpenGamepad(e->gdevice.which);
  return SDL_APP_CONTINUE;
}

SDL_AppResult SDL_AppIterate(void* estado) {                // a cada quadro
  auto& j = *static_cast<Jogo*>(estado);
  const Uint64 agora = SDL_GetTicksNS();
  const float dt = SDL_min((agora - j.antes) / 1e9f, 0.05f);
  j.antes = agora;

  const bool* tecla = SDL_GetKeyboardState(nullptr);
  j.x += (tecla[SDL_SCANCODE_RIGHT] - tecla[SDL_SCANCODE_LEFT]) * 120 * dt;
  j.y += (tecla[SDL_SCANCODE_DOWN] - tecla[SDL_SCANCODE_UP]) * 120 * dt;

  const SDL_FRect corpo{j.x, j.y, 48, 48};
  j.juntas += std::erase_if(j.baterias, [&](const SDL_FRect& b) { return SDL_HasRectIntersectionFloat(&corpo, &b); });

  SDL_SetRenderDrawColor(j.pincel, 0, 0, 0, 255);
  SDL_RenderClear(j.pincel);
  SDL_SetRenderDrawColor(j.pincel, 90, 200, 120, 255);
  for (auto& b : j.baterias) SDL_RenderFillRect(j.pincel, &b);
  SDL_RenderTexture(j.pincel, j.robo, nullptr, &corpo);
  SDL_SetRenderDrawColor(j.pincel, 255, 255, 255, 255);
  SDL_RenderDebugTextFormat(j.pincel, 8, 8, "baterias: %d", j.juntas);
  SDL_RenderPresent(j.pincel);
  return SDL_APP_CONTINUE;
}

void SDL_AppQuit(void* estado, SDL_AppResult) {             // ao fechar
  auto* j = static_cast<Jogo*>(estado);
  if (!j) return;
  SDL_DestroyTexture(j->robo);
  SDL_DestroyRenderer(j->pincel);
  SDL_DestroyWindow(j->janela);
  delete j;
}
```

```bash
g++ -std=c++23 coleta.cpp -o coleta -lSDL3 && ./coleta
```

Com a seta para a direita apertada durante pouco mais de um segundo, duas das três baterias já foram:

```text saída

 .::.::.:.:::-    :
                                                  **=
                                                  **=
                                                  ::.

                                 -%%%%#-
                                .%-#%*=%
                                 -%%%%#-
                                 =%+=*#=
                                 =*. :*=
```

Não há `main` no arquivo: a SDL escreve o dela, com o `SDL_MAIN_USE_CALLBACKS`. Devolver `SDL_APP_SUCCESS` encerra.

## Duas palavras para imagem

| | Mora | Serve para |
| --- | --- | --- |
| `SDL_Surface` | Na memória comum | Ler arquivo, mexer ponto a ponto |
| `SDL_Texture` | Na placa de vídeo | Desenhar todo quadro |

O caminho é sempre surface, depois textura, **uma vez**. Criar a textura dentro do `SDL_AppIterate` é o erro clássico: o jogo fica lento e a memória cresce.

Para PNG e JPG há a **SDL_image**; para letras bonitas, a **SDL_ttf**. São bibliotecas à parte.

## Controle e som

```cpp trecho: o controle e um bipe
if (SDL_Gamepad* c = /* o que SDL_OpenGamepad devolveu */ nullptr) {
  float lado = SDL_GetGamepadAxis(c, SDL_GAMEPAD_AXIS_LEFTX) / 32767.0f;      // de -1 a 1
  if (std::fabs(lado) < 0.2f) lado = 0;                                       // folga do meio
  if (SDL_GetGamepadButton(c, SDL_GAMEPAD_BUTTON_SOUTH)) pular();             // o de baixo, em qualquer marca
}
// som: você entrega amostras, e a SDL toca no ritmo certo
SDL_AudioSpec f{SDL_AUDIO_F32, 1, 48000};
SDL_AudioStream* saida = SDL_OpenAudioDeviceStream(SDL_AUDIO_DEVICE_DEFAULT_PLAYBACK, &f, nullptr, nullptr);
SDL_ResumeAudioStreamDevice(saida);
SDL_PutAudioStreamData(saida, amostras.data(), int(amostras.size() * sizeof(float)));
```

Os botões têm nome pela **posição**: `SOUTH` é o A em um controle e o X em outro. Assim o mesmo dedo pula em todos.

## E o 3D?

A SDL 3 trouxe a **SDL_GPU**: uma forma única de falar com Vulkan, Direct3D 12 e Metal. Ela desenha triângulos com os seus [shaders](/conceitos/glsl-e-hlsl-em-jogos). Não traz modelos, luz nem câmera.

> [!atencao] A SDL não é uma engine
>
> Colisão, animação, fases, menus: nada disso vem nela. É uma base firme, e o resto você escreve. Se o objetivo é **lançar**, some esse tempo antes de escolher.
