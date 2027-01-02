> [!definicao]
>
> A **camada de plataforma** é o módulo que liga a engine ao computador: janela, teclado, relógio. A Bancada tem **duas** versões dela. Uma usa a SDL e abre uma janela. A outra não abre nada e serve para testes e servidores. O resto da engine não sabe qual está em uso.

> [!analogia] O taxista de cada cidade
>
> Você entra no táxi e diz "para a rodoviária, por favor". Em Recife, em Curitiba ou em Belém, a frase é a mesma. **Quem conhece as ruas é o taxista.** Se um dia o carro for um simulador de autoescola, o pedido continua igual, e dá para treinar o caminho sem gastar gasolina.

```animacao
taxista-da-cidade-cpp
```

## O pedido

O que é uma camada de plataforma, e a diferença entre evento e estado, estão em [Janela, entrada e plataforma](/conceitos/janela-entrada-e-plataforma). Aqui ela vira um módulo de verdade, com a [SDL](/conceitos/sdl-e-glfw-em-jogos) por dentro.

O cabeçalho mostra **só tipos nossos**. O `Quadro` é uma folha de pontos coloridos, guardada na memória comum:

```cpp plataforma.h
#pragma once
#include <cstdint>
#include <memory>
#include <string>
#include <vector>

namespace bancada {
struct Quadro {                                    // uma imagem: largura x altura, 0xAARRGGBB
  int largura, altura;
  std::vector<std::uint32_t> pontos;
  Quadro(int l, int a) : largura(l), altura(a), pontos(std::size_t(l * a), 0xff000000) {}
};
struct Comandos { bool esquerda = false, direita = false, pular = false, fechar = false; };

class Plataforma {
public:
  virtual ~Plataforma() = default;
  virtual Comandos ler() = 0;                      // como estão os botões agora
  virtual void mostrar(const Quadro&) = 0;
  virtual double agora() const = 0;                // segundos desde que ligou
};

std::unique_ptr<Plataforma> abrirJanela(const std::string& titulo, int largura, int altura, int escala);
std::unique_ptr<Plataforma> semJanela(std::string fita);      // uma letra por quadro: e, d, p ou .
}
```

As duas últimas linhas são funções que **fabricam** a plataforma. Quem chama recebe a interface e nunca vê o nome da classe. Por isso trocar a SDL por outra biblioteca mexe em um `.cpp` e em nenhum `.h`.

## Com janela

```cpp com_sdl.cpp
#include <SDL3/SDL.h>
#include <stdexcept>
#include "plataforma.h"

namespace {
class ComSdl : public bancada::Plataforma {
  SDL_Window* janela = nullptr;
  SDL_Renderer* pincel = nullptr;
  SDL_Texture* folha = nullptr;
public:
  ComSdl(const std::string& titulo, int l, int a, int escala) {
    if (!SDL_Init(SDL_INIT_VIDEO) ||
        !SDL_CreateWindowAndRenderer(titulo.c_str(), l * escala, a * escala, 0, &janela, &pincel))
      throw std::runtime_error(SDL_GetError());
    folha = SDL_CreateTexture(pincel, SDL_PIXELFORMAT_ARGB8888, SDL_TEXTUREACCESS_STREAMING, l, a);
    SDL_SetTextureScaleMode(folha, SDL_SCALEMODE_NEAREST);      // pontos grandes e nítidos
    SDL_SetRenderVSync(pincel, 1);
  }
  ~ComSdl() override {
    SDL_DestroyTexture(folha);
    SDL_DestroyRenderer(pincel);
    SDL_DestroyWindow(janela);
    SDL_Quit();
  }
  bancada::Comandos ler() override {
    bancada::Comandos c;
    for (SDL_Event e; SDL_PollEvent(&e);)
      if (e.type == SDL_EVENT_QUIT) c.fechar = true;
    const bool* t = SDL_GetKeyboardState(nullptr);
    c.esquerda = t[SDL_SCANCODE_LEFT];
    c.direita = t[SDL_SCANCODE_RIGHT];
    c.pular = t[SDL_SCANCODE_SPACE];
    return c;
  }
  void mostrar(const bancada::Quadro& q) override {
    SDL_UpdateTexture(folha, nullptr, q.pontos.data(), q.largura * 4);
    SDL_RenderTexture(pincel, folha, nullptr, nullptr);        // estica até encher a janela
    SDL_RenderPresent(pincel);
  }
  double agora() const override { return double(SDL_GetTicksNS()) / 1e9; }
};
}

std::unique_ptr<bancada::Plataforma> bancada::abrirJanela(const std::string& t, int l, int a, int e) {
  return std::make_unique<ComSdl>(t, l, a, e);
}
```

O `namespace` sem nome esconde a classe dentro deste arquivo. Se a janela não abrir, o construtor lança a mensagem da própria SDL, que costuma dizer o motivo.

## Sem janela

```cpp sem_janela.cpp
#include <utility>
#include "plataforma.h"

namespace {
class SemJanela : public bancada::Plataforma {
  std::string fita;
  std::size_t q = 0;
public:
  explicit SemJanela(std::string f) : fita(std::move(f)) {}
  bancada::Comandos ler() override {
    if (q == fita.size()) return {.fechar = true};             // acabou a fita
    const char c = fita[q++];
    return {.esquerda = c == 'e', .direita = c == 'd', .pular = c == 'p'};
  }
  void mostrar(const bancada::Quadro&) override {}
  double agora() const override { return double(q) / 60; }     // um quadro exato por leitura
};
}

std::unique_ptr<bancada::Plataforma> bancada::semJanela(std::string f) { return std::make_unique<SemJanela>(std::move(f)); }
```

O tempo também é de mentira: cada leitura avança 1/60 de segundo. Assim mil quadros rodam em um instante, e sempre do mesmo jeito.

## O mesmo jogo, pelas duas portas

```cpp main.cpp
#include <print>
#include "plataforma.h"

using namespace bancada;

struct Jogo {
  int x = 4;
  void passo(const Comandos& c) { x += int(c.direita) - int(c.esquerda); }
  void pintar(Quadro& q) const {
    for (int y = 0; y < q.altura; ++y)
      for (int cx = 0; cx < q.largura; ++cx) {
        const bool corpo = cx >= x && cx < x + 8 && y >= 12 && y < 20;
        q.pontos[std::size_t(y * q.largura + cx)] = corpo ? 0xffffdd33 : y >= 20 ? 0xff557755 : 0xff101830;
      }
  }
};

int main(int quantos, char** args) {
  auto p = quantos > 1 ? semJanela(args[1]) : abrirJanela("Faísca", 64, 24, 8);
  Jogo jogo;
  Quadro quadro(64, 24);
  for (Comandos c = p->ler(); !c.fechar; c = p->ler()) {
    jogo.passo(c);
    jogo.pintar(quadro);
    p->mostrar(quadro);
  }
  std::println("x = {}, {:.2f} s", jogo.x, p->agora());
}
```

Com uma fita como argumento, ele roda no terminal, sem tela:

```bash
g++ -std=c++23 -Wall -Wextra main.cpp com_sdl.cpp sem_janela.cpp -o faisca -lSDL3
./faisca ddddddddee..
```

```text saída
x = 10, 0.20 s
```

Oito para a direita, dois para a esquerda, dois parado: 4 + 8 - 2 = 10. Sem argumento, `./faisca` abre a janela. Aqui ela foi aberta em modo sem monitor, com a seta direita segurada por 20 quadros, e a foto do que a SDL mostraria é esta:

```text saída

                        %%%%%%%%
                        %%%%%%%%
                        %%%%%%%%
                        %%%%%%%%
================================================================
================================================================
```

## Até onde vai este módulo

| Serviço | Quando acrescentar |
| --- | --- |
| Controle e toque | Quando o jogo-alvo pedir |
| Pasta do usuário para salvar | Junto com o primeiro save; veja [Caminhos e pastas](/conceitos/caminhos-pastas-do-usuario-e-idiomas) |
| Abrir com OpenGL ou Vulkan | Quando o desenho sair da memória comum e for para a placa |
| Várias janelas | Quando houver um editor |

> [!nao] Por que um Quadro na memória
>
> Pintar ponto por ponto no processador é lento para jogos grandes. Para uma engine que está nascendo, tem uma vantagem enorme: o resultado é um vetor de números, que qualquer teste compara. O desenho pela placa entra em [Abstração do renderizador](/conceitos/abstracao-do-renderizador-em-jogos), sem mexer no jogo.

> [!atencao] O tipo que escapa
>
> Um único `SDL_Scancode` em um cabeçalho da engine faz todos os jogos precisarem da SDL instalada, inclusive o servidor sem tela. Procure por `SDL_` nas pastas `include/`. O número certo de resultados é zero.
