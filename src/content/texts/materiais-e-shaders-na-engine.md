> [!definicao]
>
> Um **shader** é o programa que pinta a superfície. Um **material** é um shader **mais os valores** dele: cor, brilho, textura. "Plástico amarelo" e "plástico verde" são dois materiais do mesmo shader. Na engine, o material é um arquivo de dados, e não uma classe.

> [!analogia] O pincel que não se lava
>
> Há doze carrinhos para pintar: uns vermelhos, outros azuis, misturados na fila. A aprendiz pinta na ordem da fila e **lava o pincel** a cada troca. Seu Tião separa antes: todos os vermelhos, uma lavada, todos os azuis. A mesma tinta, os mesmos carrinhos, e a tarde rende o dobro.

```animacao
pincel-que-nao-se-lava-cpp
```

## Três coisas diferentes

| | O que é | Quantos |
| --- | --- | --- |
| **Shader** | O texto do programa | Poucos: uns dez em um jogo pequeno |
| **Variante** | O texto compilado com certas partes ligadas | Algumas por shader |
| **Material** | Variante mais valores | Centenas |

A variante existe porque um `if` dentro do shader roda para cada ponto da tela. Ligar "brilha no escuro" na **compilação**, com `#define`, tira a pergunta do caminho. É o mesmo [pré-processador](/conceitos/o-pre-processador-include-define-e-guardas-em-cpp) do C++.

## O arquivo de material

Um formato de texto com uma opção por linha já serve:

```text lata.mat
shader superficie
cor 0.9 0.8 0.2
```

```text lanterna.mat
shader superficie
ligar BRILHA
cor 0.2 0.9 0.3
```

## A biblioteca de shaders

O `gl.h` é o do artigo [Buffers, VAO e layout](/conceitos/buffers-vao-e-layout-dos-vertices): abre a janela com OpenGL e compila um programa.

```cpp material.h
#pragma once
#include <array>
#include <fstream>
#include <map>
#include <print>
#include <sstream>
#include "gl.h"

namespace bancada {
struct Material { std::string nome; GLuint programa = 0; std::array<float, 3> cor{1, 1, 1}; };

class Materiais {
  std::map<std::string, GLuint> compilados;                       // "superficie BRILHA" -> programa
  std::map<std::string, std::string> fontes;                      // nome -> texto do fragment shader

  static constexpr const char* vertice = R"(#version 410 core
uniform vec4 lugar;                                               // x, y, largura, altura
void main() {
  vec2 canto = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  gl_Position = vec4(lugar.xy + canto * lugar.zw, 0.0, 1.0);
})";
  static constexpr const char* magenta = "#version 410 core\nout vec4 c;\nvoid main() { c = vec4(1.0, 0.0, 1.0, 1.0); }";

  GLuint variante(const std::string& shader, const std::string& opcoes) {
    auto [it, nova] = compilados.try_emplace(shader + opcoes);
    if (!nova) return it->second;                                 // já foi compilada
    std::string texto = "#version 410 core\n";
    std::istringstream lista(opcoes);
    for (std::string o; lista >> o;) texto += "#define " + o + "\n";
    try {
      it->second = ::programa(vertice, (texto + fontes.at(shader)).c_str());
      std::println("compilou {}{}", shader, opcoes);
    } catch (const std::exception&) {
      it->second = ::programa(vertice, magenta);                  // o substituto
      std::println("PROBLEMA com o shader {}{}: usando magenta", shader, opcoes);
    }
    return it->second;
  }

public:
  void fonte(std::string nome, std::string texto) { fontes[std::move(nome)] = std::move(texto); }
  Material abrir(const std::string& nome) {
    Material m{.nome = nome};
    std::string shader, opcoes;
    std::ifstream f(nome + ".mat");
    for (std::string linha, chave; std::getline(f, linha);) {
      std::istringstream l(linha);
      l >> chave;
      if (chave == "shader") l >> shader;
      if (chave == "ligar") { std::string o; l >> o; opcoes += " " + o; }
      if (chave == "cor") l >> m.cor[0] >> m.cor[1] >> m.cor[2];
    }
    m.programa = variante(shader, opcoes);
    return m;
  }
};
}
```

Um `try` em volta da compilação muda o dia da equipe. Com um erro no texto, a peça aparece **magenta**, o registro diz qual foi, e as outras continuam certas.

## Pintar agrupado

Oito objetos, quatro materiais, em uma ordem qualquer:

```cpp pintar.cpp
#include <algorithm>
#include <print>
#include <vector>
#include "material.h"

using namespace bancada;
struct Objeto { int material; float x; };

int pintar(const std::vector<Objeto>& lista, const std::vector<Material>& ms) {
  int trocas = 0;
  GLuint atual = 0;
  for (const Objeto& o : lista) {
    const Material& m = ms[std::size_t(o.material)];
    if (m.programa != atual) { glUseProgram(atual = m.programa); ++trocas; }
    glUniform3fv(glGetUniformLocation(atual, "cor"), 1, m.cor.data());
    glUniform4f(glGetUniformLocation(atual, "lugar"), o.x, -0.6f, 0.2f, 1.2f);
    glDrawArrays(GL_TRIANGLE_STRIP, 0, 4);
  }
  return trocas;
}

int main() {
  Janela janela("Materiais", 320, 80);
  GLuint vao = 0;
  glGenVertexArrays(1, &vao);
  glBindVertexArray(vao);

  Materiais materiais;
  materiais.fonte("superficie", R"(uniform vec3 cor;
out vec4 sai;
void main() {
  vec3 c = cor * 0.5;                          // luz fraca do galpão
#ifdef BRILHA
  c = cor;                                     // tem luz própria
#endif
  sai = vec4(c, 1.0);
})");
  std::vector<Material> ms;
  for (const char* n : {"lata", "lanterna", "borracha", "velho"}) ms.push_back(materiais.abrir(n));

  std::vector<Objeto> lista;
  for (int i = 0; i < 8; ++i) lista.push_back({i % 4, -0.98f + 0.25f * float(i)});
  const int misturado = pintar(lista, ms);
  std::ranges::stable_sort(lista, {}, [&](const Objeto& o) { return std::pair(ms[std::size_t(o.material)].programa, o.material); });
  glClearColor(0, 0, 0, 1);
  glClear(GL_COLOR_BUFFER_BIT);
  const int agrupado = pintar(lista, ms);
  std::println("trocas de programa: {} na ordem da fila, {} agrupando", misturado, agrupado);

  for (int i = 0; i < 4; ++i) {
    std::array<unsigned char, 4> p{};
    glReadPixels(16 + i * 40, 40, 1, 1, GL_RGBA, GL_UNSIGNED_BYTE, p.data());
    std::println("{:<9} pintou {:>3} {:>3} {:>3}", ms[std::size_t(i)].nome, p[0], p[1], p[2]);
  }
  while (janela.aberta()) janela.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra pintar.cpp -o pintar -lSDL3 -lGL && ./pintar
```

```text saída
compilou superficie
compilou superficie BRILHA
PROBLEMA com o shader nao_existe: usando magenta
trocas de programa: 8 na ordem da fila, 3 agrupando
lata      pintou 115 102  26
lanterna  pintou  51 230  76
borracha  pintou  64  64 115
velho     pintou 255   0 255
```

Três linhas de compilação para quatro materiais: lata e borracha dividem a mesma variante. Agrupar baixou as trocas de oito para três. A lanterna manteve a cor inteira, e as outras duas ficaram com a metade. O material `velho`, que pede um shader que não existe, saiu em magenta (255, 0, 255).

O programa rodou com OpenGL por software, sem monitor, e as cores foram lidas da própria imagem. Na sua máquina abre uma janela com oito retângulos.

## Cuidado com a multiplicação

Cada opção dobra o número de variantes possíveis. Com 4 opções são 16. Com 12, são **4.096**, e cada uma demora para compilar. Três freios:

- compile só as combinações que algum material **usa**, como acima;
- prefira um número (`brilho = 0`) a uma opção, quando a conta extra for pequena;
- compile na tela de carregamento, e não quando o objeto aparece. O engasgo do primeiro tiro costuma ser isso.

O editor visual para mexer nos valores, com a prévia ao lado, está em [Editor de materiais](/conceitos/editor-de-materiais-em-jogos).

> [!nao] Nomes que não existem
>
> `glGetUniformLocation` devolve -1 para um nome que o shader não usa, e escrever nele não faz nada. Aqui isso ajuda: o magenta não tem `cor`, e ninguém reclama. Em uma engine maior, confira os nomes **uma vez**, ao abrir o material, e guarde as posições: procurar por texto a cada objeto custa.

> [!atencao] Transparente não entra na fila
>
> Agrupar por material muda a ordem de pintura. Para objetos opacos, o [buffer de profundidade](/conceitos/buffer-de-profundidade-em-jogos) conserta. Vidro e fumaça precisam ir do fundo para a frente, depois de todos os opacos. Separe em duas listas, com regras diferentes.
