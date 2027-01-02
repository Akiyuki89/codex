> [!definicao]
>
> Desenhar um **triângulo** é o "Olá, mundo" da programação gráfica. Para ele aparecer, é preciso abrir uma janela, criar um **contexto** de OpenGL, compilar dois programinhas para a placa, os **shaders**, e pedir o desenho. É bastante coisa para três pontos, e quase tudo se reaproveita depois.

> [!analogia] O primeiro café na máquina nova
>
> Chegou a cafeteira de padaria. Para tirar **um** cafezinho, é preciso ligar na tomada certa, encher o tanque, esperar a pressão, moer, encaixar o filtro. Vinte minutos. O **segundo** café sai em trinta segundos. O trabalho era da máquina, e não do café.

```animacao
primeiro-cafe-cpp
```

## O caminho

**Até o primeiro triângulo**

```fluxo
Janela | A SDL pede ao sistema uma janela que aceite OpenGL
Contexto | A memória da OpenGL: tudo que for criado mora nele
Shaders | Um diz onde ficam os cantos, outro dá a cor
Programa | Os dois shaders ligados em um só
Desenho | "Três vértices, por favor"
Troca | A imagem pronta aparece na janela
```

## O programa inteiro

```cpp triangulo.cpp
#define GL_GLEXT_PROTOTYPES
#include <SDL3/SDL.h>
#include <SDL3/SDL_opengl.h>
#include <print>

const char* textoVertice = R"(#version 410 core
const vec2 cantos[3] = vec2[](vec2(-0.7, -0.7), vec2(0.7, -0.7), vec2(0.0, 0.8));
out float clareza;
void main() {
  gl_Position = vec4(cantos[gl_VertexID], 0.0, 1.0);   // onde este canto fica
  clareza = gl_VertexID == 2 ? 1.0 : 0.3;              // o de cima é mais claro
})";

const char* textoFragmento = R"(#version 410 core
in float clareza;
out vec4 cor;
void main() { cor = vec4(clareza, clareza, 0.0, 1.0); }   // amarelo
)";

GLuint compilar(GLenum tipo, const char* texto) {
  GLuint s = glCreateShader(tipo);
  glShaderSource(s, 1, &texto, nullptr);
  glCompileShader(s);
  GLint ok = 0;
  glGetShaderiv(s, GL_COMPILE_STATUS, &ok);
  if (!ok) {
    char erro[1024];
    glGetShaderInfoLog(s, sizeof erro, nullptr, erro);
    std::println("shader com erro:\n{}", erro);
  }
  return s;
}

int main() {
  SDL_Init(SDL_INIT_VIDEO);
  SDL_GL_SetAttribute(SDL_GL_CONTEXT_PROFILE_MASK, SDL_GL_CONTEXT_PROFILE_CORE);
  SDL_GL_SetAttribute(SDL_GL_CONTEXT_MAJOR_VERSION, 4);
  SDL_GL_SetAttribute(SDL_GL_CONTEXT_MINOR_VERSION, 1);
  SDL_Window* janela = SDL_CreateWindow("Triângulo", 640, 360, SDL_WINDOW_OPENGL);
  SDL_GLContext contexto = SDL_GL_CreateContext(janela);

  GLuint programa = glCreateProgram();
  glAttachShader(programa, compilar(GL_VERTEX_SHADER, textoVertice));
  glAttachShader(programa, compilar(GL_FRAGMENT_SHADER, textoFragmento));
  glLinkProgram(programa);

  GLuint vao;                                   // ainda vazio; o próximo artigo explica
  glGenVertexArrays(1, &vao);
  glBindVertexArray(vao);

  for (bool rodando = true; rodando;) {
    for (SDL_Event e; SDL_PollEvent(&e);)
      if (e.type == SDL_EVENT_QUIT) rodando = false;

    glClearColor(0.05f, 0.05f, 0.1f, 1);
    glClear(GL_COLOR_BUFFER_BIT);
    glUseProgram(programa);
    glDrawArrays(GL_TRIANGLES, 0, 3);           // desenhe 3 vértices, a partir do 0
    SDL_GL_SwapWindow(janela);
  }

  SDL_GL_DestroyContext(contexto);
  SDL_DestroyWindow(janela);
  SDL_Quit();
}
```

No Linux, com a [SDL](/conceitos/sdl-e-glfw-em-jogos) instalada:

```bash
g++ -std=c++23 triangulo.cpp -o triangulo -lSDL3 -lGL && ./triangulo
```

Ao rodar, abre uma janela. Esta é a foto dela em letras, tirada do programa de verdade: quanto mais clara a cor, mais cheia a letra.

```text saída

                              :##:
                            .+%%%%+.
                           -########-
                         :*##########*:
                       .=**************=.
                      -+****************+-
                    .=++++++++++++++++++++=.
                  .-++++++++++++++++++++++++-.
                 :============================:
               .-==============================-.
              :----------------------------------:
            .--------------------------------------.
          .:----------------------------------------:.
          ............................................
```

## O que cada parte fez

**O shader de vértice** rodou três vezes, uma por canto. A cada vez, `gl_VertexID` valia 0, 1 e 2. Ele entrega `gl_Position`, em uma tela que vai de **-1 a 1** nos dois eixos. Aqui o y **cresce para cima**, ao contrário da raylib.

**O shader de fragmento** rodou uma vez para cada ponto coberto. Ele recebeu `clareza`, que só existia nos cantos. Entre eles, a placa [misturou](/conceitos/rasterizacao-do-triangulo-ao-pixel): por isso o topo brilha e a base é escura.

**`glDrawArrays`** foi a única linha que desenhou. Todo o resto preparou o terreno, uma vez só.

## Uma máquina de estados

A OpenGL se lembra do que foi ligado. `glUseProgram` não desenha nada. Ela diz "de agora em diante, use este". Todo desenho seguinte obedece, até outra chamada mudar.

É cômodo e traiçoeiro. Se uma função liga uma opção e não desliga, a próxima herda. Ao caçar um defeito estranho, a pergunta útil é: **o que estava ligado** na hora do `glDraw...`?

## As funções vêm de onde?

O Windows só oferece direto as funções da OpenGL 1.1, dos anos 1990. As outras precisam ser pedidas ao driver, uma por uma, com o programa rodando. Um **carregador**, como o glad, gera um arquivo que faz isso: você chama `gladLoadGL` depois de criar o contexto.

No Linux, a `libGL` já traz as funções, e o `GL_GLEXT_PROTOTYPES` do começo as libera. Os exemplos deste módulo usam esse atalho. Para um jogo que vai sair nos dois sistemas, use um carregador.

## Quando a janela fica vazia

| Confira | Como |
| --- | --- |
| Os shaders compilaram? | `GL_COMPILE_STATUS` e a mensagem do driver |
| O programa foi ligado? | `GL_LINK_STATUS` |
| Há um VAO ativo? | No perfil *core*, sem ele nada é desenhado |
| Os cantos estão entre -1 e 1? | Troque por números fixos e teste |
| Alguma chamada deu erro? | `glGetError()`, ou o aviso automático do [artigo sobre depuração](/conceitos/depurar-com-renderdoc-em-jogos) |

> [!atencao] Shader é texto, e o erro aparece tarde
>
> O `g++` não lê o que está dentro das aspas. Um ponto e vírgula esquecido ali só é descoberto quando o programa roda, e **só se você perguntar**. Sem a função `compilar` conferindo o resultado, o sintoma é uma tela da cor do fundo e nenhuma mensagem.
