> [!definicao]
>
> Um **compute shader** é um programa para a placa de vídeo que **não faz parte do desenho**. Ele recebe buffers e imagens, faz uma conta milhares de vezes em paralelo e escreve o resultado na memória. É a placa usada como calculadora.

> [!analogia] Os pintores contam feijão
>
> Hoje não há muro para pintar, e chegaram cem sacos de feijão para separar. O encarregado olha a turma parada e decide: "**formem grupos de oito**, cada grupo pega um saco". Ninguém usou pincel. As mesmas mãos que pintavam azulejos agora contam grãos, todas ao mesmo tempo.

```animacao
pintores-contam-feijao-cpp
```

## Grupos dentro de grupos

O trabalho é dividido em dois níveis. No shader, `local_size` diz quantas contas há em um **grupo**. No C++, `glDispatchCompute` diz **quantos grupos** disparar.

Para 1.000 partículas com grupos de 64: 1000 ÷ 64 = 15,6, então são **16 grupos**, 1.024 contas. As 24 que sobram precisam ser dispensadas dentro do shader.

Cada conta sabe quem é pelo `gl_GlobalInvocationID`, um número de 0 a 1023.

| `local_size` | Para |
| --- | --- |
| `x = 64` | Listas: partículas, objetos |
| `x = 8, y = 8` | Imagens: desfoque, iluminação |
| `x = 4, y = 4, z = 4` | Volumes: neblina, voxels |

## Partículas que nunca passam pela CPU

Cada partícula cai, e o shader conta quantas já tocaram o chão. Compute shaders existem na OpenGL a partir da **4.3**, e por isso o segundo argumento da janela muda:

```cpp particulas.cpp
#include <print>
#include <vector>
#include "gl.h"

struct Particula { float x, y, vx, vy; };                      // 16 bytes: um vec4, sem surpresa no encaixe

int main() {
  Janela janela("compute", 64, 64, 3);                         // OpenGL 4.3
  constexpr int N = 1000;
  std::vector<Particula> v(N);
  for (int i = 0; i < N; ++i) v[i] = {float(i), 1 + i * 0.01f, 2, 0};

  GLuint s = compilar(GL_COMPUTE_SHADER, R"(#version 430 core
layout(local_size_x = 64) in;
layout(std430, binding = 0) buffer Particulas { vec4 p[]; };   // xy = lugar, zw = velocidade
layout(std430, binding = 1) buffer Contagem { uint noChao; };
uniform float dt;
void main() {
  uint i = gl_GlobalInvocationID.x;
  if (i >= p.length()) return;                                 // as que sobram no último grupo
  if (p[i].y <= 0.0) return;                                   // já caiu
  p[i].w -= 10.0 * dt;
  p[i].xy += p[i].zw * dt;
  if (p[i].y <= 0.0) { p[i].y = 0.0; atomicAdd(noChao, 1u); }  // um por vez
})");
  GLuint prog = glCreateProgram();
  glAttachShader(prog, s);
  glLinkProgram(prog);

  GLuint buffers[2], zero = 0;
  glGenBuffers(2, buffers);
  glBindBufferBase(GL_SHADER_STORAGE_BUFFER, 0, buffers[0]);
  glBufferData(GL_SHADER_STORAGE_BUFFER, N * sizeof(Particula), v.data(), GL_DYNAMIC_COPY);
  glBindBufferBase(GL_SHADER_STORAGE_BUFFER, 1, buffers[1]);
  glBufferData(GL_SHADER_STORAGE_BUFFER, sizeof zero, &zero, GL_DYNAMIC_COPY);

  glUseProgram(prog);
  glUniform1f(glGetUniformLocation(prog, "dt"), 1.0f / 64);
  for (int passo = 1; passo <= 96; ++passo) {
    glDispatchCompute((N + 63) / 64, 1, 1);                    // 16 grupos
    glMemoryBarrier(GL_SHADER_STORAGE_BARRIER_BIT);            // o próximo passo lê o que este escreveu
    if (passo % 32 == 0) {                                     // só para mostrar: ler é caro
      GLuint caidas = 0;
      glMemoryBarrier(GL_BUFFER_UPDATE_BARRIER_BIT);
      glGetBufferSubData(GL_SHADER_STORAGE_BUFFER, 0, sizeof caidas, &caidas);
      std::println("{:.1f} s: {} no chão", passo / 64.0, caidas);
    }
  }
}
```

Com o `gl.h` de [Buffers, VAO e layout](/conceitos/buffers-vao-e-layout-dos-vertices):

```bash
g++ -std=c++23 -Wall -Wextra particulas.cpp -o particulas -lSDL3 -lGL && ./particulas
```

```text saída
0.5 s: 29 no chão
1.0 s: 408 no chão
1.5 s: 1000 no chão
```

As posições foram uma vez e nunca voltaram. Para desenhar, o mesmo buffer pode ser ligado como lista de vértices: a placa calcula e a placa desenha.

## As duas linhas que não podem faltar

**`glMemoryBarrier`**: sem ela, o passo 2 pode começar antes de o passo 1 terminar de escrever. Pode dar certo na sua placa por sorte.

**`atomicAdd`**: mil contas querem somar 1 no mesmo número. Com `noChao = noChao + 1`, duas leem 7, as duas escrevem 8, e uma se perde. É a [condição de corrida](/conceitos/condicao-de-corrida-e-deadlock-em-cpp), agora com milhares de operários.

## O que passar para a placa

| Vai bem | Vai mal |
| --- | --- |
| Muitos dados, mesma conta | Poucos dados |
| Resultado usado na própria placa | Resultado que a CPU precisa já |
| Contas independentes | Cada passo depende do anterior |
| Aceita um quadro de atraso | Regra que decide a partida |

Alguns usos comuns em jogos: decidir quais objetos aparecem, sem perguntar à CPU ([culling](/conceitos/culling-e-nivel-de-detalhe-lod)); distribuir luzes por pedaço da tela; [pós-processamento](/conceitos/pos-processamento-bloom-tone-mapping-e-anti-aliasing); tecido, grama e fumaça.

O lado da web e da Three.js está em [Compute shaders](/conceitos/compute-shaders) e [Partículas na GPU](/conceitos/particulas-na-gpu).

> [!nao] std430, e não std140
>
> Nos *storage buffers* existe uma regra de encaixe mais apertada, a `std430`, em que uma lista de `float` ocupa 4 bytes por item. A pegadinha do `vec3` com 16 bytes continua valendo. Usar `vec4`, como aqui, evita a conversa.

> [!atencao] Ler de volta no mesmo quadro
>
> `glGetBufferSubData` faz a CPU parar até a placa terminar tudo. No exemplo serve para imprimir. Em um jogo, peça hoje e leia daqui a dois quadros, ou nem leia: deixe o resultado alimentar o desenho.
