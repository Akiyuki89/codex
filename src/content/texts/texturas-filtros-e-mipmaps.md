> [!definicao]
>
> Uma **textura** é uma imagem na memória da placa, feita para ser **colada** em uma malha. O **filtro** decide que cor usar quando o ponto da tela cai entre dois pontos da imagem. Os **mipmaps** são versões menores da mesma imagem, usadas quando o objeto está longe.

> [!analogia] Três mapas para três distâncias
>
> Para achar a rua, você abre o **mapa do bairro**. Para a estrada, o **do estado**. Para o voo, o **do país**. Ninguém olha o mapa do bairro de dentro do avião: as ruas viram um borrão ilegível. Alguém já desenhou a versão reduzida, tirando o que não caberia. Cada distância tem o seu mapa.

```animacao
tres-mapas-cpp
```

## Colar a imagem

Cada vértice carrega duas coordenadas, **u** e **v**, de 0 a 1. Elas dizem que ponto da imagem fica preso ali. No meio do triângulo, a placa [mistura](/conceitos/rasterizacao-do-triangulo-ao-pixel).

E se o valor passar de 1? É o modo de repetição que decide:

| Modo | Efeito | Uso |
| --- | --- | --- |
| `GL_REPEAT` | Recomeça a imagem | Chão, parede de tijolos |
| `GL_MIRRORED_REPEAT` | Repete espelhando | Disfarçar emendas |
| `GL_CLAMP_TO_EDGE` | Estica a última cor | Interface, rostos, mapas de sombra |

Os pontos da imagem são chamados de **texels**, para não confundir com os da tela.

## De perto: quadradinho ou suave

Uma carinha de 8 × 8 texels esticada pela janela inteira, com os dois filtros. O shader desenha um quadrado do tamanho da tela e lê a textura:

```cpp perto.cpp
#include <cstring>
#include <vector>
#include "gl.h"

int main(int quantos, char** args) {
  const bool suave = quantos > 1 && !std::strcmp(args[1], "suave");
  Janela janela("Texturas", 320, 320);

  const char* desenho = " ###### "
                        "########"
                        "##.##.##"
                        "########"
                        "########"
                        "#.####.#"
                        "##....##"
                        " ###### ";
  std::vector<unsigned char> imagem;                             // 1 byte por texel
  for (int i = 0; i < 64; ++i) imagem.push_back(desenho[i] == '#' ? 255 : desenho[i] == '.' ? 90 : 0);

  GLuint t;
  glGenTextures(1, &t);
  glBindTexture(GL_TEXTURE_2D, t);
  glTexImage2D(GL_TEXTURE_2D, 0, GL_R8, 8, 8, 0, GL_RED, GL_UNSIGNED_BYTE, imagem.data());
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, suave ? GL_LINEAR : GL_NEAREST);   // de perto
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR);                        // de longe
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_S, GL_CLAMP_TO_EDGE);
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_T, GL_CLAMP_TO_EDGE);

  GLuint p = programa(R"(#version 410 core
out vec2 uv;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1);              // (0,0) (1,0) (0,1) (1,1)
  uv = vec2(c.x, 1.0 - c.y);                                     // a primeira linha da imagem fica em cima
  gl_Position = vec4(c * 2.0 - 1.0, 0.0, 1.0);
})", R"(#version 410 core
in vec2 uv;
uniform sampler2D imagem;
out vec4 cor;
void main() { cor = vec4(vec3(texture(imagem, uv).r), 1.0); })");
  GLuint vao;
  glGenVertexArrays(1, &vao);
  glBindVertexArray(vao);

  while (janela.aberta()) {
    glUseProgram(p);
    glDrawArrays(GL_TRIANGLE_STRIP, 0, 4);
    janela.mostrar();
  }
}
```

Com `GL_NEAREST`, o texel mais próximo. Com `GL_LINEAR`, a mistura dos quatro em volta:

```text saída
    @@@@@@@@@@@@@@@@@@@@@@@@      |    .-*%@@@@@@@@@@@@@@@@@@@@%*-.
    @@@@@@@@@@@@@@@@@@@@@@@@      |  ::-+#@@@@@@@@@@@@@@@@@@@@@@#+-::
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@  |  ###%@@@@@@@@@@@@@@@@@@@@@@@@%###
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@  |  @@@@@@@@%%%%@@@@@@@@%%%%@@@@@@@@
@@@@@@@@----@@@@@@@@----@@@@@@@@  |  @@@@@@@%*++*%@@@@@@%*++*%@@@@@@@
@@@@@@@@----@@@@@@@@----@@@@@@@@  |  @@@@@@@%*++*%@@@@@@%*++*%@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@  |  @@@@@@@@%%%%@@@@@@@@%%%%@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@  |  @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@  |  @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@
@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@  |  @@@@%%%%@@@@@@@@@@@@@@@@%%%%@@@@
@@@@----@@@@@@@@@@@@@@@@----@@@@  |  @@@%*++*%@@@@@@@@@@@@@@%*++*%@@@
@@@@----@@@@@@@@@@@@@@@@----@@@@  |  @@@%*++*##%%%%%%%%%%%%##*++*%@@@
@@@@@@@@----------------@@@@@@@@  |  @@@@%%##*++++++++++++++*##%%@@@@
@@@@@@@@----------------@@@@@@@@  |  ###%@@@%*++++++++++++++*%@@@%###
    @@@@@@@@@@@@@@@@@@@@@@@@      |  ::-+#@@@%%%%%%%%%%%%%%%%@@@#+-::
    @@@@@@@@@@@@@@@@@@@@@@@@      |    .-*%@@@@@@@@@@@@@@@@@@@@%*-.
```

À esquerda, a cara da *pixel art*. À direita, a da fotografia. Nenhum está errado: o defeito é usar o da direita em um jogo de quadradinhos, que fica borrado.

## De longe: o granulado

Agora o contrário. Uma textura de 256 listras ocupa 40 pontos da tela. Cada ponto cobre mais de seis listras, e ler **uma** delas é um sorteio. Quando a câmera se move, o sorteio muda, e a parede **pisca**.

O conserto é ler uma imagem já reduzida. A placa gera as cópias, cada uma com a metade do tamanho:

```cpp longe.cpp
#include <print>
#include <vector>
#include "gl.h"

int main() {
  Janela janela("Mipmaps", 64, 64);
  constexpr int N = 16;
  std::vector<unsigned char> xadrez;                                 // à esquerda, xadrez fino; à direita, tudo branco
  for (int y = 0; y < N; ++y)
    for (int x = 0; x < N; ++x) xadrez.push_back(x >= N / 2 || (x + y) % 2 ? 240 : 0);

  GLuint t;
  glGenTextures(1, &t);
  glBindTexture(GL_TEXTURE_2D, t);
  glPixelStorei(GL_UNPACK_ALIGNMENT, 1);
  glPixelStorei(GL_PACK_ALIGNMENT, 1);
  glTexImage2D(GL_TEXTURE_2D, 0, GL_R8, N, N, 0, GL_RED, GL_UNSIGNED_BYTE, xadrez.data());
  glGenerateMipmap(GL_TEXTURE_2D);                                   // cria 8, 4, 2 e 1

  int total = 0;
  for (int nivel = 0, lado = N; lado >= 1; ++nivel, lado /= 2) {
    std::vector<unsigned char> dados(lado * lado);
    glGetTexImage(GL_TEXTURE_2D, nivel, GL_RED, GL_UNSIGNED_BYTE, dados.data());
    std::print("nível {}, {:>2} x {:<2}, primeira linha:", nivel, lado, lado);
    for (int x = 0; x < lado; ++x) std::print(" {}", dados[x]);
    std::println("");
    total += lado * lado;
  }
  std::println("memória: {} no lugar de {}, {:.0f}% a mais", total, N * N, 100.0 * total / (N * N) - 100);
}
```

```bash
g++ -std=c++23 -Wall -Wextra longe.cpp -o longe -lSDL3 -lGL && ./longe
```

```text saída
nível 0, 16 x 16, primeira linha: 0 240 0 240 0 240 0 240 240 240 240 240 240 240 240 240
nível 1,  8 x 8 , primeira linha: 120 120 120 120 240 240 240 240
nível 2,  4 x 4 , primeira linha: 120 120 240 240
nível 3,  2 x 2 , primeira linha: 120 240
nível 4,  1 x 1 , primeira linha: 180
memória: 341 no lugar de 256, 33% a mais
```

No nível 1, o xadrez fino já virou um cinza uniforme. É o que o olho veria de longe. E tudo isso custou **um terço** a mais de memória, não o dobro.

Para usar, mude o filtro de longe:

| `GL_TEXTURE_MIN_FILTER` | Como fica |
| --- | --- |
| `GL_LINEAR` | Ignora os mipmaps: pisca |
| `GL_LINEAR_MIPMAP_NEAREST` | Usa o nível mais próximo; dá para ver a troca |
| `GL_LINEAR_MIPMAP_LINEAR` | Mistura dois níveis, o *trilinear* |

Há um bônus: ler uma imagem pequena aproveita melhor o cache da placa. Mipmaps deixam o jogo mais bonito **e** mais rápido.

## O chão que some no horizonte

Um chão visto quase de lado encolhe muito em uma direção e pouco na outra. O mipmap escolhe pelo pior caso, e o chão fica borrado. O filtro **anisotrópico** faz várias leituras na direção espremida e devolve a nitidez. Nas opções gráficas dos jogos, é o "anisotrópico 16x". Em placas atuais costuma custar pouco.

> [!atencao] Textura preta
>
> O filtro de longe **já vem** configurado para usar mipmaps. Se você não os gera nem troca o filtro, a textura é considerada incompleta, e a leitura devolve preto. Logo depois do `glTexImage2D`, chame `glGenerateMipmap` ou mude o `MIN_FILTER`.
