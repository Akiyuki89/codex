> [!definicao]
>
> Um **buffer** é um bloco de memória na placa de vídeo onde você despeja os dados da malha. Para a placa são bytes soltos. O **layout** explica como ler: onde começa a posição, onde começa a cor, a que distância está o próximo vértice. O **VAO** (*vertex array object*) guarda essa explicação.

> [!analogia] A folha de números sem título
>
> Chega pelo correio uma folha: `12 30 7 15 28 9`. São idades? Preços? Aí vem o bilhete: "cada linha tem três números: **dia, temperatura, chuva**". Os números não mudaram. Com a ficha de leitura, viraram o tempo de dois dias. Com a ficha errada, viram um absurdo que parece certo.

```animacao
folha-sem-titulo-cpp
```

## Um arquivo para reaproveitar

Abrir janela, compilar e ligar shaders é igual em todo programa. Vamos juntar isso em um arquivo, usado daqui em diante neste módulo:

```cpp gl.h
#pragma once
#define GL_GLEXT_PROTOTYPES                       // no Linux, pede as funções novas direto à libGL
#include <SDL3/SDL.h>
#include <SDL3/SDL_opengl.h>
#include <stdexcept>
#include <string>

class Janela {
  SDL_Window* janela = nullptr;
  SDL_GLContext contexto = nullptr;
public:
  Janela(const char* titulo, int largura, int altura, int menor = 1) {   // OpenGL 4.<menor>
    SDL_Init(SDL_INIT_VIDEO);
    SDL_GL_SetAttribute(SDL_GL_CONTEXT_PROFILE_MASK, SDL_GL_CONTEXT_PROFILE_CORE);
    SDL_GL_SetAttribute(SDL_GL_CONTEXT_MAJOR_VERSION, 4);
    SDL_GL_SetAttribute(SDL_GL_CONTEXT_MINOR_VERSION, menor);
    SDL_GL_SetAttribute(SDL_GL_DEPTH_SIZE, 24);
    janela = SDL_CreateWindow(titulo, largura, altura, SDL_WINDOW_OPENGL);
    contexto = SDL_GL_CreateContext(janela);
    if (!contexto) throw std::runtime_error(SDL_GetError());
  }
  ~Janela() { SDL_GL_DestroyContext(contexto); SDL_DestroyWindow(janela); SDL_Quit(); }
  Janela(const Janela&) = delete;
  Janela& operator=(const Janela&) = delete;

  bool aberta() {
    for (SDL_Event e; SDL_PollEvent(&e);) if (e.type == SDL_EVENT_QUIT) return false;
    return true;
  }
  void mostrar() { SDL_GL_SwapWindow(janela); }
};

inline GLuint compilar(GLenum tipo, const char* texto) {
  GLuint s = glCreateShader(tipo);
  glShaderSource(s, 1, &texto, nullptr);
  glCompileShader(s);
  GLint ok = 0;
  glGetShaderiv(s, GL_COMPILE_STATUS, &ok);
  if (!ok) { char erro[1024]; glGetShaderInfoLog(s, sizeof erro, nullptr, erro); throw std::runtime_error(erro); }
  return s;
}

inline GLuint programa(const char* vertice, const char* fragmento) {
  GLuint p = glCreateProgram(), v = compilar(GL_VERTEX_SHADER, vertice), f = compilar(GL_FRAGMENT_SHADER, fragmento);
  glAttachShader(p, v);
  glAttachShader(p, f);
  glLinkProgram(p);
  glDeleteShader(v);
  glDeleteShader(f);
  GLint ok = 0;
  glGetProgramiv(p, GL_LINK_STATUS, &ok);
  if (!ok) { char erro[1024]; glGetProgramInfoLog(p, sizeof erro, nullptr, erro); throw std::runtime_error(erro); }
  return p;
}
```

É o código do [artigo anterior](/conceitos/um-triangulo-em-opengl) em duas funções e uma classe que [se limpa sozinha](/conceitos/raii-em-cpp).

## Um losango de quatro vértices

```cpp losango.cpp
#include <cstddef>
#include <cstdint>
#include "gl.h"

struct Vertice { float x, y; float tom; };                       // 12 bytes

int main() {
  Janela janela("Losango", 640, 360);
  const Vertice vertices[] = {{-0.6f, 0, 0.2f}, {0, -0.9f, 0.5f}, {0.6f, 0, 1.0f}, {0, 0.9f, 0.5f}};
  const std::uint16_t indices[] = {0, 1, 2, 0, 2, 3};

  GLuint vao, vbo, ebo;
  glGenVertexArrays(1, &vao);
  glGenBuffers(1, &vbo);
  glGenBuffers(1, &ebo);
  glBindVertexArray(vao);                                        // daqui em diante, ele anota

  glBindBuffer(GL_ARRAY_BUFFER, vbo);                            // os vértices
  glBufferData(GL_ARRAY_BUFFER, sizeof vertices, vertices, GL_STATIC_DRAW);
  glBindBuffer(GL_ELEMENT_ARRAY_BUFFER, ebo);                    // os índices
  glBufferData(GL_ELEMENT_ARRAY_BUFFER, sizeof indices, indices, GL_STATIC_DRAW);

  // dado 0: 2 floats, no começo de cada vértice
  glVertexAttribPointer(0, 2, GL_FLOAT, GL_FALSE, sizeof(Vertice), (void*)offsetof(Vertice, x));
  glEnableVertexAttribArray(0);
  // dado 1: 1 float, depois dos dois primeiros
  glVertexAttribPointer(1, 1, GL_FLOAT, GL_FALSE, sizeof(Vertice), (void*)offsetof(Vertice, tom));
  glEnableVertexAttribArray(1);

  GLuint p = programa(R"(#version 410 core
layout(location = 0) in vec2 posicao;
layout(location = 1) in float tom;
out float t;
void main() { gl_Position = vec4(posicao, 0, 1); t = tom; })",
                      R"(#version 410 core
in float t;
out vec4 cor;
void main() { cor = vec4(vec3(t), 1); })");

  while (janela.aberta()) {
    glClear(GL_COLOR_BUFFER_BIT);
    glUseProgram(p);
    glBindVertexArray(vao);
    glDrawElements(GL_TRIANGLES, 6, GL_UNSIGNED_SHORT, nullptr);  // 6 índices
    janela.mostrar();
  }
}
```

O resultado:

```text saída

                          :==-
                       .-==++++=.
                     .-===+++++**+:
                   :--====++++****#*=.
                 :---====+++++****####+:
              .:-----====++++****####%%%#-
            .:::----====++++*****####%%%%@%+.
            .:::----====++++*****####%%%%@%+.
              .:-----====++++****####%%%#-
                 :---====+++++****####+:
                   .--====++++****#*=
                     .-===+++++**+:
                       .-==++++=.
                          :==-
```

## As três siglas

| Sigla | Nome | Guarda |
| --- | --- | --- |
| VBO | *Vertex buffer object* | Os vértices |
| EBO | *Element buffer object* | Os [índices](/conceitos/triangulos-vertices-e-indices) |
| VAO | *Vertex array object* | A ficha: qual buffer, que formato, onde começa |

Na hora de desenhar, liga-se **só o VAO**, e ele traz os outros dois. Dez malhas, dez VAOs.

`GL_STATIC_DRAW` é um conselho ao driver: "vou encher uma vez e desenhar muitas". Para dados que mudam todo quadro, use `GL_DYNAMIC_DRAW`.

## Passo e começo

Os dois últimos números de `glVertexAttribPointer` são os que mais dão defeito. O **passo** (*stride*) é a distância entre um vértice e o próximo. O **começo** (*offset*) é onde aquele dado está dentro do vértice:

| Byte | 0 | 4 | 8 | 12 | 16 | 20 |
| --- | --- | --- | --- | --- | --- | --- |
| Contém | x₀ | y₀ | tom₀ | x₁ | y₁ | tom₁ |

Veja o que acontece com o passo errado. Aqui o programa diz 8 bytes, esquecendo o tom:

```text saída

   :+*+==-:.
     :+#######**+=--:.
       .-+++++++++++****++==-::..
          :-----------===========++==--::..
```

Nenhum erro, nenhum aviso. A placa leu `x₀ y₀`, depois `tom₀ x₁` como se fosse uma posição, e desenhou o que entendeu. É a folha de números com a ficha errada. Com `sizeof` e `offsetof`, a ficha acompanha a struct quando alguém acrescentar um campo.

## Junto ou separado

Aqui os dados de um vértice vão lado a lado. Também é possível usar um buffer só de posições e outro com o resto. Algumas engines fazem isso porque o desenho das [sombras](/conceitos/sombras-em-jogos) só precisa das posições. É a mesma escolha de [AoS e SoA](/conceitos/aos-e-soa-em-cpp).

Para economizar, muitos dados cabem em menos do que um `float`: cores em 4 bytes, normais em 4, coordenadas de imagem em 2 de 16 bits. Um vértice de 32 bytes pode cair para 20, e a malha inteira fica mais leve de ler.

> [!nao] O mesmo nas outras
>
> Vulkan e DirectX 12 não têm VAO. A ficha entra no *pipeline state*, junto com os shaders, e os buffers são ligados à parte. Os conceitos de passo e começo são idênticos.

> [!atencao] Mudar um buffer em uso
>
> Chamar `glBufferSubData` em um buffer que a placa ainda está lendo obriga o driver a esperar ou a fazer uma cópia escondida. Para dados que mudam todo quadro, tenha dois ou três buffers e reveze entre eles.
