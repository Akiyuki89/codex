> [!definicao]
>
> Uma **draw call** é um pedido de desenho: "desenhe esta malha". Cada pedido custa um tanto de trabalho à CPU, seja a malha grande ou pequena. **Lotes** e **instancing** são duas maneiras de pedir muita coisa de uma vez.

> [!analogia] Ir ao mercado por um tomate
>
> Você precisa de dez tomates. Indo ao mercado e voltando **com um por vez**, gasta a tarde inteira, e o tomate não tem culpa. O tempo foi embora no caminho. Com uma lista, uma viagem resolve. E pedindo "**dez iguais a este**", nem é preciso escrever dez linhas.

```animacao
tomate-no-mercado-cpp
```

## Onde está o custo

Antes de cada pedido o driver confere o estado, prepara o que mudou e enfileira. Dez mil pedidos de dois triângulos podem travar a CPU enquanto a placa cochila. Um pedido de vinte mil triângulos passa sem ninguém notar.

Trocar o que está ligado também pesa. Do mais caro ao mais barato, em geral:

| Troca | Peso |
| --- | --- |
| Destino da pintura (framebuffer) | Alto |
| Shader | Alto |
| Textura | Médio |
| Malha | Médio |
| Um uniform | Baixo |

## Arrumar a fila

Se a ordem de desenho é "como estão na lista", o jogo alterna entre materiais sem necessidade. Monte uma lista de pedidos, dê a cada um uma chave com shader e textura, e ordene:

```cpp fila.cpp
#include <algorithm>
#include <cstdint>
#include <print>
#include <vector>

struct Pedido { std::uint32_t chave; int objeto; };

std::uint32_t chave(int shader, int textura, int malha) { return shader << 24 | textura << 12 | malha; }

struct Trocas { int shader = 0, textura = 0, malha = 0; };

Trocas contar(const std::vector<Pedido>& v) {
  Trocas t;
  std::uint32_t antes = ~0u;
  for (const Pedido& p : v) {
    t.shader += (p.chave >> 24) != (antes >> 24);
    t.textura += (p.chave >> 12 & 0xFFF) != (antes >> 12 & 0xFFF);
    t.malha += (p.chave & 0xFFF) != (antes & 0xFFF);
    antes = p.chave;
  }
  return t;
}

int main() {
  std::vector<Pedido> pedidos;
  for (int i = 0; i < 2000; ++i) {                            // 2000 objetos misturados pela fase
    int malha = i * 7919 % 50;                                // 50 malhas, 10 texturas, 4 shaders
    pedidos.push_back({chave(malha % 4, malha % 10, malha), i});
  }
  auto dizer = [](const char* nome, Trocas t) {
    std::println("{}: {:>4} trocas de shader, {:>4} de textura, {:>4} de malha", nome, t.shader, t.textura, t.malha);
  };
  dizer("como vieram", contar(pedidos));
  std::ranges::sort(pedidos, {}, &Pedido::chave);
  dizer("ordenados  ", contar(pedidos));
}
```

```bash
g++ -std=c++23 -Wall -Wextra fila.cpp -o fila && ./fila
```

```text saída
como vieram: 2000 trocas de shader, 2000 de textura, 2000 de malha
ordenados  :    4 trocas de shader,   20 de textura,   50 de malha
```

Os mesmos dois mil desenhos, com uma fração das trocas. Depois de ordenar, aparecem grupos de quarenta objetos com **a mesma malha em sequência**. Esses grupos são o próximo passo.

Essa chave vale para os opacos. Os [transparentes](/conceitos/transparencia-e-mistura-em-jogos) precisam da ordem de distância.

## Instancing

"Desenhe esta malha 300 vezes." O vertex shader recebe em `gl_InstanceID` o número da cópia e, com ele, decide o lugar. Aqui, 300 baterias em um pedido:

```cpp baterias.cpp
#include <vector>
#include "gl.h"

int main() {
  Janela janela("Baterias", 640, 320);
  const float malha[] = {-0.5f, -1, 0.5f, -1, 0.5f, 1, -0.5f, -1, 0.5f, 1, -0.5f, 1};      // um retângulo em pé

  constexpr int N = 300;                                            // por cópia: x, y, tamanho, carga
  std::vector<float> copias;
  for (int i = 0; i < N; ++i) {
    int coluna = i % 30, linha = i / 30;
    float carga = (i * 37 % 100) / 100.0f;
    copias.insert(copias.end(), {coluna / 15.0f - 0.967f, linha / 5.0f - 0.9f, 0.045f, carga});
  }

  GLuint vao, vbo[2];
  glGenVertexArrays(1, &vao);
  glBindVertexArray(vao);
  glGenBuffers(2, vbo);
  glBindBuffer(GL_ARRAY_BUFFER, vbo[0]);
  glBufferData(GL_ARRAY_BUFFER, sizeof malha, malha, GL_STATIC_DRAW);
  glVertexAttribPointer(0, 2, GL_FLOAT, GL_FALSE, 0, nullptr);
  glEnableVertexAttribArray(0);

  glBindBuffer(GL_ARRAY_BUFFER, vbo[1]);
  glBufferData(GL_ARRAY_BUFFER, copias.size() * sizeof(float), copias.data(), GL_DYNAMIC_DRAW);
  glVertexAttribPointer(1, 4, GL_FLOAT, GL_FALSE, 0, nullptr);
  glEnableVertexAttribArray(1);
  glVertexAttribDivisor(1, 1);                                      // este dado avança por CÓPIA, não por vértice

  GLuint p = programa(R"(#version 410 core
layout(location = 0) in vec2 canto;
layout(location = 1) in vec4 copia;
out float altura;
flat out float carga;
void main() {
  gl_Position = vec4(copia.xy + canto * vec2(copia.z, copia.z * 1.6), 0.0, 1.0);
  altura = canto.y * 0.5 + 0.5;
  carga = copia.w;
})", R"(#version 410 core
in float altura;
flat in float carga;
out vec4 cor;
void main() { cor = vec4(vec3(altura < carga ? 1.0 : 0.25), 1.0); })");

  while (janela.aberta()) {
    glClear(GL_COLOR_BUFFER_BIT);
    glUseProgram(p);
    glDrawArraysInstanced(GL_TRIANGLES, 0, 6, N);                   // um pedido, 300 baterias
    janela.mostrar();
  }
}
```

Com o `gl.h` de [Buffers, VAO e layout](/conceitos/buffers-vao-e-layout-dos-vertices):

```text saída

 %%%%%  .::::  .::::   ::::.  ::::.  ++++-  :::::  .::::  :####:  ::::.
 @@@@@  .::::  +%%%%:  ::::.  ::::.  @@@@*  :::::  :----. -@@@@-  ::::.
 @@@@@  -++++  *@@@@-  ::::.  ####+  @@@@*  :::::  *@@@@- -@@@@- .----:
 %%%%%  +%%%%  +%%%%: .----:  %%%%+  %%%%+  +++++  +%%%%: :%%%%: :%%%%+

 :::::  .::::  .::::  .====-  ::::.  ::::.  :::::  .::::   ::::   ::::.
 @@@@@  .::::  .::::  -@@@@*  ::::.  ++++-  :::::  .::::  :%%%%:  ::::.
 @@@@@  .::::  *@@@@- -@@@@*  ::::.  @@@@*  :::::  :----. -@@@@-  ::::.
 @@@@@  -++++  *@@@@- -@@@@*  %%%%+  @@@@*  :::::  *@@@@- -@@@@- .----:
 -----  :----  :----. .----:  ----:  ----:  :::::  :----. .----. .----:

 -----  .::::  .::::  :****=  ::::.  ::::.  @@@@@  .::::   ::::   ::::.
 @@@@@  .::::  .::::  -@@@@*  ::::.  ++++-  @@@@@  .::::  -@@@@-  ::::.
 @@@@@  .::::  *@@@@- -@@@@*  ::::.  @@@@*  @@@@@  -++++. -@@@@-  ::::.
 %%%%%  -====  +%%%%: :%%%%+  %%%%+  %%%%+  %%%%%  +%%%%: :%%%%: .----:

 :::::  =####  .::::   ::::.  ::::.  ::::.  :::::  .::::   ::::  .++++-
 -----  *@@@@  .::::  :####+  ::::.  ::::.  @@@@@  .::::   ::::  -@@@@*
 @@@@@  *@@@@  .::::  -@@@@*  ::::.  ****=  @@@@@  .::::  -@@@@- -@@@@*
 @@@@@  *@@@@  *@@@@- -@@@@*  ::::.  @@@@*  @@@@@  =****: -@@@@- -@@@@*
 -----  :----  :----. .----:  ----:  ----:  -----  :----. .----. .----:
```

Este é um canto da janela, com dez das trinta colunas. Cada bateria tem lugar e carga próprios, e a CPU falou com a placa **uma vez**. O segredo é `glVertexAttribDivisor(1, 1)`: o dado 1 só avança quando muda a cópia.

É a versão na placa do [Flyweight](/conceitos/flyweight-mil-arvores-um-modelo-em-cpp): a malha é uma só, e o que é de cada um fica em uma lista.

## Lotes

Instancing pede malhas **iguais**. Para sprites e letras, que são retângulos com pedaços diferentes da mesma imagem, usa-se o **lote**: a CPU escreve todos os cantos já no lugar em um buffer, e manda tudo de uma vez. É o que a raylib faz sem você ver quando desenha cem sprites da mesma textura. Ela só manda o lote quando a textura muda, e por isso alternar entre duas imagens a cada sprite anula o ganho.

O [atlas](/conceitos/atlas-de-texturas) existe para isso: muitas figuras em uma imagem só, e nenhuma troca.

| Situação | Técnica |
| --- | --- |
| Mil árvores do mesmo modelo | Instancing |
| Quinhentos sprites diferentes | Lote com atlas |
| Cenário parado feito de muitas peças | Juntar tudo em uma malha só, ao carregar |
| Dezenas de milhares de objetos variados | Pedidos indiretos: a própria placa lê a lista |

> [!atencao] Juntar demais
>
> Uma malha só com a cidade inteira é um pedido lindo, e obriga a placa a processar a cidade toda quando você vê uma esquina. Junte por vizinhança, para que o [culling](/conceitos/culling-e-nivel-de-detalhe-lod) ainda consiga descartar pedaços.
