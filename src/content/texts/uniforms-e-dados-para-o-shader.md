> [!definicao]
>
> Um **uniform** é um valor que o programa em C++ entrega ao shader e que é **o mesmo para todos** os vértices e pontos daquele desenho. Câmera, hora, direção do sol e cor do objeto são uniforms.

> [!analogia] O recado do dia
>
> De manhã, a encarregada avisa a turma da pintura: "hoje a tinta é **azul**, e o sol bate da **esquerda**". Ela fala uma vez, e todos usam. O que muda de pintor para pintor, a tábua que cada um recebe, não está no recado. Amanhã o recado é outro, e a turma é a mesma.

```animacao
recado-do-dia-cpp
```

## Que dado vai por onde

| O valor muda | Caminho | Exemplo |
| --- | --- | --- |
| A cada vértice | Buffer de vértices | Posição, normal |
| A cada cópia do objeto | Buffer por [instância](/conceitos/draw-calls-lotes-e-instancing) | Posição de cada bateria |
| A cada desenho | Uniform | Matriz do objeto, cor |
| A cada quadro | Bloco de uniforms | Câmera, tempo, luzes |
| Milhares de valores | Textura ou *storage buffer* | Ossos, listas de luz |

## Um por um

O caminho mais curto pergunta ao programa o endereço pelo nome e escreve:

```cpp
glUseProgram(p);
glUniform1f(glGetUniformLocation(p, "tempo"), segundos);
glUniform3f(glGetUniformLocation(p, "paraLuz"), 0.3f, 0.9f, 0.3f);
glUniformMatrix4fv(glGetUniformLocation(p, "camera"), 1, GL_FALSE, matriz);
```

Procurar pelo nome em todo quadro é desperdício. Guarde os endereços ao carregar o shader. O `GL_FALSE` diz "a matriz já está por colunas", o formato que a [GLM](/conceitos/glm-a-biblioteca-de-matematica-pronta) usa.

## Em bloco

Cinquenta shaders usam a mesma câmera. Em vez de mandá-la cinquenta vezes, escreva-a em um buffer e deixe todos apontarem para ele: é o **uniform buffer**, ou UBO.

```glsl
layout(std140) uniform Cena {
  vec3 paraLuz;
  vec3 corDaLuz;
  float tempo;
  mat4 camera;
};
```

O `std140` é uma regra de encaixe igual em todas as placas. E ela guarda uma surpresa: um `vec3` **começa sempre em um múltiplo de 16 bytes**. No C++, três floats ocupam 12 e o próximo vem colado. Este programa pergunta ao driver onde cada campo ficou e compara com duas structs:

```cpp encaixe.cpp
#include <cstddef>
#include <print>
#include "gl.h"

struct Ingenua { float paraLuz[3]; float corDaLuz[3]; float tempo; float camera[16]; };

struct Certa {
  alignas(16) float paraLuz[3];
  alignas(16) float corDaLuz[3];
  float tempo;                                  // cabe no espaço que sobrou do vec3
  alignas(16) float camera[16];
};

int main() {
  Janela janela("encaixe", 64, 64);
  GLuint p = programa(R"(#version 410 core
layout(std140) uniform Cena { vec3 paraLuz; vec3 corDaLuz; float tempo; mat4 camera; };
void main() { gl_Position = camera * vec4(paraLuz + corDaLuz * tempo, 1.0); })",
                      "#version 410 core\nout vec4 cor;\nvoid main() { cor = vec4(1.0); }");

  const char* nomes[] = {"paraLuz", "corDaLuz", "tempo", "camera"};
  const std::size_t ingenua[] = {offsetof(Ingenua, paraLuz), offsetof(Ingenua, corDaLuz), offsetof(Ingenua, tempo), offsetof(Ingenua, camera)};
  const std::size_t certa[] = {offsetof(Certa, paraLuz), offsetof(Certa, corDaLuz), offsetof(Certa, tempo), offsetof(Certa, camera)};
  GLuint indices[4];
  GLint onde[4];
  glGetUniformIndices(p, 4, nomes, indices);
  glGetActiveUniformsiv(p, 4, indices, GL_UNIFORM_OFFSET, onde);

  std::println("campo      shader  ingênua  certa");
  for (int i = 0; i < 4; ++i) std::println("{:<9} {:>7} {:>8} {:>6}", nomes[i], onde[i], ingenua[i], certa[i]);

  GLint tamanho = 0;
  glGetActiveUniformBlockiv(p, glGetUniformBlockIndex(p, "Cena"), GL_UNIFORM_BLOCK_DATA_SIZE, &tamanho);
  std::println("{:<9} {:>7} {:>8} {:>6}", "total", tamanho, sizeof(Ingenua), sizeof(Certa));
}
```

Com o `gl.h` de [Buffers, VAO e layout](/conceitos/buffers-vao-e-layout-dos-vertices):

```bash
g++ -std=c++23 -Wall -Wextra encaixe.cpp -o encaixe -lSDL3 -lGL && ./encaixe
```

```text saída
campo      shader  ingênua  certa
paraLuz         0        0      0
corDaLuz       16       12     16
tempo          28       24     28
camera         32       28     32
total          96       92     96
```

Com a struct ingênua, a cor da luz seria lida 4 bytes adiante: o vermelho viraria o verde, o tempo entraria no lugar errado, e a câmera sairia torta. Nenhuma mensagem. O `alignas(16)` acerta o encaixe, e o assunto de espaço entre campos já foi visto em [Alinhamento e padding](/conceitos/alinhamento-e-padding-em-cpp).

Uma saída mais tranquila: use **só `vec4` e `mat4`** no bloco, e guarde um número avulso no quarto lugar de um vetor.

## Ligar o bloco

```cpp
GLuint ubo;
glGenBuffers(1, &ubo);
glBindBuffer(GL_UNIFORM_BUFFER, ubo);
glBufferData(GL_UNIFORM_BUFFER, sizeof(Certa), nullptr, GL_DYNAMIC_DRAW);
glBindBufferBase(GL_UNIFORM_BUFFER, 0, ubo);                          // tomada número 0
glUniformBlockBinding(p, glGetUniformBlockIndex(p, "Cena"), 0);       // este shader usa a tomada 0

glBufferSubData(GL_UNIFORM_BUFFER, 0, sizeof cena, &cena);            // a cada quadro, uma vez
```

Separe os blocos **pela frequência** com que mudam: um por quadro, um por material, um por objeto. Assim a câmera é escrita uma vez, e só a parte do objeto muda a cada desenho. Nas outras APIs o nome é outro (*constant buffer*, *descriptor*), e essa divisão continua sendo a recomendada.

## Texturas são um caso à parte

O shader não recebe a imagem. Ele recebe o **número da tomada** em que ela está ligada:

```cpp
glActiveTexture(GL_TEXTURE0 + 3);                       // tomada 3
glBindTexture(GL_TEXTURE_2D, grama);
glUniform1i(glGetUniformLocation(p, "imagem"), 3);      // o shader olha a 3
```

Trocar o número da tomada pelo número da textura (`glUniform1i(..., grama)`) é um dos erros mais repetidos de quem começa. O resultado é um objeto preto.

> [!atencao] Endereço -1
>
> `glGetUniformLocation` devolve -1 quando o nome não existe **ou** quando o compilador removeu o uniform por não ser usado. Escrever no -1 é aceito em silêncio. Avise no registro durante o desenvolvimento, sem encerrar o programa: comentar uma linha do shader já produz esse caso.
