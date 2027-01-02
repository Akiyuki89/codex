> [!definicao]
>
> Um **shader** é um programa pequeno que roda na placa de vídeo. O **vertex shader** recebe um vértice e responde **onde** ele aparece. O **fragment shader** (ou *pixel shader*) recebe um ponto coberto e responde **de que cor** ele é.

> [!analogia] O marceneiro e o pintor
>
> Na oficina, seu Tião **posiciona as ripas** e marca os cantos da pipa. Ele não mexe com tinta. Depois vem a neta, que **pinta cada pedacinho** entre as ripas. Ela não muda nenhuma ripa de lugar. Nas ripas, ele deixa anotações a lápis, "aqui claro, ali escuro", e ela faz a passagem de um tom ao outro.

```animacao
marceneiro-e-pintor-cpp
```

## Cada um no seu lugar

| | Vertex shader | Fragment shader |
| --- | --- | --- |
| Roda | Uma vez por vértice | Uma vez por ponto coberto |
| Recebe | Os dados do vértice | Os valores misturados entre os vértices |
| Entrega | `gl_Position` e o que quiser passar adiante | A cor |
| Serve para | Câmera, vento, ondas, ossos | Luz, textura, recortes, brilho |

O que é um shader, em geral, já foi visto em [O que é um shader](/conceitos/o-que-e-um-shader). Aqui vamos ver os dois trabalhando juntos dentro de um programa em C++.

## Uma bandeira ao vento

A malha é uma grade lisa, parada, que nunca muda. Todo o movimento vem do vertex shader, e toda a pintura, do fragment:

```cpp bandeira.cpp
#include <vector>
#include "gl.h"

const char* vertice = R"(#version 410 core
layout(location = 0) in vec2 uv;             // de 0 a 1 em cada direção
uniform float tempo;
out vec2 ponto;
out float luz;
void main() {
  float solto = uv.x;                        // perto do mastro quase não mexe
  float fase = uv.x * 9.0 - tempo * 6.0;
  float onda = sin(fase) * 0.16 * solto;
  gl_Position = vec4(uv.x * 1.6 - 0.8, (uv.y - 0.5) * 1.3 + onda, 0.0, 1.0);
  ponto = uv;
  luz = 0.75 + 0.25 * cos(fase) * solto;     // a dobra virada para o sol brilha
})";

const char* fragmento = R"(#version 410 core
in vec2 ponto;
in float luz;
out vec4 cor;
void main() {
  float d = length((ponto - 0.5) * vec2(1.6, 1.0));          // distância ao centro da bandeira
  float disco = 1.0 - smoothstep(0.28, 0.30, d);             // 1 dentro, 0 fora, borda macia
  cor = vec4(mix(vec3(0.35), vec3(1.0), disco) * luz, 1.0);
})";

int main() {
  Janela janela("Bandeira", 640, 360);
  constexpr int N = 32;                                      // colunas da grade
  std::vector<float> pontos;
  for (int i = 0; i <= N; ++i)
    for (float y : {0.0f, 1.0f}) { pontos.push_back(float(i) / N); pontos.push_back(y); }

  GLuint vao, vbo;
  glGenVertexArrays(1, &vao);
  glBindVertexArray(vao);
  glGenBuffers(1, &vbo);
  glBindBuffer(GL_ARRAY_BUFFER, vbo);
  glBufferData(GL_ARRAY_BUFFER, pontos.size() * sizeof(float), pontos.data(), GL_STATIC_DRAW);
  glVertexAttribPointer(0, 2, GL_FLOAT, GL_FALSE, 0, nullptr);
  glEnableVertexAttribArray(0);

  GLuint p = programa(vertice, fragmento);
  GLint ondeTempo = glGetUniformLocation(p, "tempo");
  for (int quadro = 0; janela.aberta(); ++quadro) {
    glClear(GL_COLOR_BUFFER_BIT);
    glUseProgram(p);
    glUniform1f(ondeTempo, quadro / 60.0f);
    glDrawArrays(GL_TRIANGLE_STRIP, 0, (N + 1) * 2);
    janela.mostrar();
  }
}
```

O `gl.h` é o de [Buffers, VAO e layout](/conceitos/buffers-vao-e-layout-dos-vertices). Primeiro quadro:

```text saída

                                         ..:::::::::..
      :::::::::::::::::::.....    ...::------:::::::..
      :::::::::::::::::::::::::::::----------:::::::..
      :::::::::::::::::::::::::::::----------:::::::..
      :::::::::::::::::=+****####**+---------:::::::..
      :::::::::::::::-*******####%%%%#=------:::::::..
      :::::::::::::::+*******####%%%%%#------:::::::..
      :::::::::::::::-*******####%%%%%+------:::::::..
      :::::::::::::::::+*****####%%%%+-------:::::::..
      ::::::::::::::::::-=+**####%#*---------:::::::..
      ::::::::::::::::::::::-====-:----------:::::::..
      ::::::::::....:::::::::::::::-----::..
                           ...........
```

Meio segundo depois:

```text saída

                         ...........
      :::::::::::::::::::::::::::::::::...          ..
      :::::::::::::::::::::-====-:::::::::::::::::----
      ::::::::::::::::::=*#%####**+=::::::::::::::----
      ::::::::::::::::-*%%%%####****+-::::::::::::----
      :::::::::::::::=%%%%%%####*****+-:::::::::::----
      :::::::::::::::*%%%%%%####*****+=:::::::::::----
      :::::::::::::::=%%%%%%####*****+::::::::::::----
      ::::::::::::::::-+*#%%###**++=-:::::::::::::----
      :::::::::::::::::::::--:::::::::::::::::::::----
      ::::::::::::::::::::::::::::::::::::::::::::----
      ::::::::::::::::::::....    .....:::::::::::----
                                         ...::::::-::.
```

A memória da placa não mudou entre uma imagem e outra. Mudou **um número**, o `tempo`, e cada vértice calculou o seu novo lugar.

## O recado entre os dois

`ponto` e `luz` saem do primeiro com `out` e entram no segundo com `in`, com o mesmo nome e tipo. No caminho, a [rasterização](/conceitos/rasterizacao-do-triangulo-ao-pixel) **mistura**: um ponto no meio da coluna recebe o valor do meio.

Foi por isso que o disco ficou redondo e acompanhou a onda. Ele foi desenhado nas coordenadas **da bandeira**, e não da tela.

Para um valor que não deve ser misturado, como o número do material, use `flat out` e `flat in`.

## Onde fazer a conta

A grade tem 66 vértices, e a bandeira cobre dezenas de milhares de pontos. Conta que pode ir para o vertex shader custa muito menos. Mas o resultado passa a ser exato só nos cantos e aproximado no meio.

- A onda depende da posição da malha: vertex.
- A borda do disco é mais fina do que a distância entre vértices: fragment.

Teste para decidir: se o valor muda em linha reta entre dois vértices vizinhos, pode subir para o vertex.

## Funções que você vai usar sempre

| Função | Faz |
| --- | --- |
| `mix(a, b, t)` | [Lerp](/conceitos/interpolacao-lerp-slerp-e-easing) |
| `smoothstep(a, b, x)` | Sai de 0 e chega a 1 entre a e b, sem quina |
| `step(a, x)` | 0 antes de a, 1 depois |
| `clamp(x, a, b)` | Prende entre dois limites |
| `fract(x)` | Só a parte depois da vírgula: repete um padrão |
| `dot`, `length`, `normalize` | As contas de vetor do módulo anterior |

Elas costumam ser mais rápidas do que um `if`, e desenham bordas macias sem serrilhado.

> [!nao] O que nenhum dos dois sabe
>
> O fragment shader não pode ler a cor do ponto ao lado nem perguntar o que havia ali no quadro anterior. Para isso, o quadro é desenhado em uma imagem, e essa imagem é lida em uma **segunda passada**. É como funcionam o [brilho e o desfoque](/conceitos/pos-processamento-bloom-tone-mapping-e-anti-aliasing).

> [!atencao] O uniform que não chega
>
> `glUniform1f` vale para o programa **em uso**. Chamado antes do `glUseProgram`, ele muda outro programa ou dá erro, e a bandeira fica parada. E `glGetUniformLocation` devolve -1 se o nome não existe, ou se o shader declara e nunca usa.
