> [!definicao]
>
> **GLSL** e **HLSL** são linguagens para escrever [shaders](/conceitos/vertex-e-fragment-shaders). A primeira nasceu com a OpenGL, a segunda com o DirectX. As duas lembram o C, com tipos prontos para vetores e matrizes. Quem aprende uma lê a outra no mesmo dia.

> [!analogia] Português daqui e de lá
>
> No Brasil se espera o **ônibus**; em Lisboa, o **autocarro**. Aqui se toma o café da manhã; lá, o pequeno-almoço. A gramática é a mesma, e a conversa anda. O perigo está nas palavras iguais com **sentido diferente**: peça uma "propina" em Portugal e vão lhe cobrar a taxa da universidade.

```animacao
portugues-daqui-e-de-la-cpp
```

## O mesmo shader nas duas

Um ponto com luz simples, em GLSL:

```glsl
#version 410 core
in vec3 normal;
in vec2 uv;
uniform sampler2D imagem;
uniform vec3 paraLuz;
out vec4 cor;

void main() {
  float forca = max(dot(normalize(normal), paraLuz), 0.0);
  vec3 base = texture(imagem, uv).rgb;
  cor = vec4(mix(base * 0.2, base, forca), 1.0);
}
```

E em HLSL:

```hlsl
Texture2D imagem : register(t0);
SamplerState filtro : register(s0);
cbuffer Cena : register(b0) { float3 paraLuz; };

struct Entrada { float4 pos : SV_Position; float3 normal : NORMAL; float2 uv : TEXCOORD0; };

float4 main(Entrada e) : SV_Target {
  float forca = max(dot(normalize(e.normal), paraLuz), 0.0);
  float3 base = imagem.Sample(filtro, e.uv).rgb;
  return float4(lerp(base * 0.2, base, forca), 1.0);
}
```

As contas do meio são as mesmas. Muda a **moldura**: em GLSL, entradas e saídas são variáveis soltas. Em HLSL, a função recebe uma struct e devolve um valor, e cada campo leva uma etiqueta (`SV_Position`, `TEXCOORD0`) que diz o papel dele.

## Pequeno dicionário

| GLSL | HLSL | O que é |
| --- | --- | --- |
| `vec2 vec3 vec4` | `float2 float3 float4` | Vetores |
| `mat4` | `float4x4` | Matriz |
| `mix(a, b, t)` | `lerp(a, b, t)` | Mistura |
| `fract(x)` | `frac(x)` | Parte depois da vírgula |
| `M * v` | `mul(M, v)` | Matriz vezes vetor |
| `texture(t, uv)` | `t.Sample(s, uv)` | Ler a imagem |
| `dFdx(x)` | `ddx(x)` | Quanto x muda de um ponto ao vizinho |
| `gl_Position` | `SV_Position` | A posição de saída |
| `uniform` em bloco | `cbuffer` | Dados iguais para todos |

`dot`, `normalize`, `max`, `clamp`, `step` e `smoothstep` têm o mesmo nome nas duas.

## As palavras de sentido diferente

**Matriz vezes vetor.** Em GLSL, `M * v` é a multiplicação de matriz. Em HLSL, `M * v` tenta multiplicar número a número; quem faz a conta certa é `mul`.

**Criar uma matriz.** `mat2(1, 2, 3, 4)` preenche por **colunas**. `float2x2(1, 2, 3, 4)` preenche por **linhas**. O mesmo texto dá duas matrizes, uma virada em relação à outra.

**A profundidade.** Na OpenGL, a faixa visível vai de -1 a 1. No DirectX, na Vulkan e na Metal, de 0 a 1. Uma matriz de projeção copiada de um lado para o outro corta metade da cena.

**O y.** A imagem começa embaixo na OpenGL e em cima no DirectX. Copiado sem ajuste, o quadro sai de cabeça para baixo.

## Ler o erro do compilador

O driver compila o GLSL e devolve uma mensagem. O texto muda de um fabricante para outro, e a linha costuma estar certa. Este programa compila três shaders com defeito e mostra o que ele responde:

```cpp erros.cpp
#include <print>
#include "gl.h"

void tentar(const char* nome, const char* texto) {
  try {
    compilar(GL_FRAGMENT_SHADER, texto);
    std::println("{}: compilou", nome);
  } catch (const std::exception& e) {
    std::println("{}:\n{}", nome, e.what());
  }
}

int main() {
  Janela janela("erros", 64, 64);
  tentar("nome do HLSL", R"(#version 410 core
out vec4 cor;
void main() {
  cor = vec4(lerp(0.0, 1.0, 0.5));
})");
  tentar("tamanhos diferentes", R"(#version 410 core
out vec4 cor;
void main() {
  vec3 c = vec2(1.0, 0.5);
  cor = vec4(c, 1.0);
})");
  tentar("variável que não existe", R"(#version 410 core
out vec4 cor;
void main() {
  cor = vec4(brilho);
})");
}
```

Com o `gl.h` de [Buffers, VAO e layout](/conceitos/buffers-vao-e-layout-dos-vertices):

```bash
g++ -std=c++23 -Wall -Wextra erros.cpp -o erros -lSDL3 -lGL && ./erros
```

```text saída
nome do HLSL:
0:4(13): error: no function with name 'lerp'
0:4(8): error: cannot construct `vec4' from a non-numeric data type

tamanhos diferentes:
0:4(2): error: initializer of type vec2 cannot be assigned to variable of type vec3

variável que não existe:
0:4(13): error: `brilho' undeclared
0:4(8): error: cannot construct `vec4' from a non-numeric data type
```

`0:4(13)` é "texto 0, **linha 4**, coluna 13". A contagem inclui a linha do `#version`. Por isso os textos dos exemplos começam grudados no `R"(`: uma linha em branco ali deslocaria tudo, e o `#version` precisa ser a primeira coisa.

## Escrever uma vez

Ninguém quer manter dois conjuntos de shaders. As saídas comuns:

| Caminho | Como |
| --- | --- |
| Tudo em HLSL | O compilador DXC, da Microsoft, gera o formato do DirectX 12 e também o SPIR-V da Vulkan |
| Tudo em GLSL | O glslang gera SPIR-V, e o SPIRV-Cross devolve HLSL, MSL ou outro GLSL |
| Uma linguagem nova | A Slang, parecida com HLSL, gera para vários destinos |
| Na engine | Unreal e Unity partem de HLSL e convertem sozinhas; a Godot tem uma linguagem próxima do GLSL |

**SPIR-V** é um formato já compilado, com que a Vulkan trabalha. Ele não é feito para ser lido por gente. Compilar antes tem outra vantagem: o erro aparece na sua máquina, e não na do jogador. Veja [Compilar shaders antes](/conceitos/compilar-shaders-antes).

> [!atencao] Número inteiro no lugar errado
>
> `1 / 2` vale **0** nas duas linguagens, como no C++. Em shader, escreva `1.0 / 2.0`. Alguns drivers convertem inteiros sem reclamar e outros recusam, e o shader que roda na sua máquina falha na do vizinho.
