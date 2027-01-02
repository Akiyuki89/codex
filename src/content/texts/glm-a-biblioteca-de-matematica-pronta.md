> [!definicao]
>
> **GLM** (*OpenGL Mathematics*) é uma biblioteca de C++ com vetores, matrizes e quatérnions prontos. Ela copia os nomes da **GLSL**, a linguagem dos programas que rodam na placa de vídeo, de modo que a conta escrita em C++ e a escrita no shader ficam quase iguais.

> [!analogia] A tomada do mesmo padrão
>
> Você comprou uma luminária, e o plugue entrou na tomada da parede. Ninguém combinou com você: os dois lados seguiram o **mesmo padrão**. O C++ e a placa de vídeo são dois fabricantes. A GLM é o plugue já no padrão da parede.

```animacao
tomada-do-mesmo-padrao-cpp
```

## Por que fazer à mão, então?

Você escreveu `V2`, `M3` e `Quat` neste módulo para saber **o que** está pedindo. Em um projeto, use a pronta: foi testada por muita gente, cobre casos esquecidos e conversa com as outras bibliotecas.

| Neste módulo | Na GLM |
| --- | --- |
| `V2`, `V3` | `glm::vec2`, `glm::vec3` |
| `escalar(a, b)` | `glm::dot(a, b)` |
| `vetorial(a, b)` | `glm::cross(a, b)` |
| `normalizar(v)` | `glm::normalize(v)` |
| `tamanho(v)`, distância | `glm::length(v)`, `glm::distance(a, b)` |
| `bater(v, n, 1)` | `glm::reflect(v, n)` |
| `std::lerp` | `glm::mix(a, b, t)` |
| Matriz de 4 por 4 | `glm::mat4` |
| `Quat` | `glm::quat` |

Cuidado com um nome: `v.length()` não é o tamanho do vetor. É a **quantidade de números** dele, e para um `vec3` dá sempre 3.

## Incluir

Ela não tem nada para compilar: são só cabeçalhos. No CMake, com o [FetchContent](/conceitos/dependencias-com-fetchcontent-em-cpp):

```cmake
FetchContent_Declare(glm
  GIT_REPOSITORY https://github.com/g-truc/glm.git
  GIT_TAG 1.0.3
  GIT_SHALLOW TRUE)
FetchContent_MakeAvailable(glm)
target_link_libraries(faisca PRIVATE glm::glm)
```

## As contas do módulo, de novo

```cpp contas.cpp
#define GLM_ENABLE_EXPERIMENTAL              // o to_string fica na área experimental
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>
#include <glm/gtc/quaternion.hpp>
#include <glm/gtx/string_cast.hpp>
#include <print>

int main() {
  glm::vec3 faisca{2, 0, 3}, bateria{6, 0, 6};
  glm::vec3 falta = bateria - faisca;
  std::println("distância {}, direção {}", glm::length(falta), glm::to_string(glm::normalize(falta)));
  std::println("quique {}", glm::to_string(glm::reflect(glm::vec2{3, 4}, glm::vec2{0, -1})));

  // O caminho da antena até a tela, do artigo sobre espaços.
  glm::mat4 modelo = glm::translate(glm::mat4{1}, {3, 2, 0}) * glm::scale(glm::mat4{1}, {2, 2, 2});
  glm::mat4 visao = glm::lookAt(glm::vec3{0, 2, 10}, glm::vec3{0, 2, 0}, glm::vec3{0, 1, 0});
  glm::mat4 projecao = glm::perspective(glm::radians(90.0f), 640.0f / 360.0f, 0.1f, 100.0f);
  glm::vec4 r = projecao * visao * modelo * glm::vec4{0, 1, 0, 1};
  glm::vec2 recorte = glm::vec2{r} / r.w;
  std::println("tela ({:.1f}, {:.1f})", (recorte.x + 1) / 2 * 640, (1 - recorte.y) / 2 * 360);

  glm::quat de = glm::angleAxis(0.0f, glm::vec3{0, 1, 0});
  glm::quat ate = glm::angleAxis(glm::radians(90.0f), glm::vec3{0, 1, 0});
  glm::vec3 meio = glm::slerp(de, ate, 0.5f) * glm::vec3{0, 0, 1};
  std::println("no meio do giro: {}", glm::to_string(meio));
}
```

```bash
g++ -std=c++23 contas.cpp -o contas && ./contas
```

```text saída
distância 5, direção vec3(0.800000, 0.000000, 0.600000)
quique vec2(3.000000, -4.000000)
tela (374.0, 144.0)
no meio do giro: vec3(0.707107, 0.000000, 0.707107)
```

Direção (0,8, 0, 0,6), quique (3, -4), tela (374, 144): os mesmos números que fizemos à mão nos outros artigos.

`glm::mat4{1}` é a **identidade**, a matriz que não muda nada. As funções `translate`, `rotate` e `scale` recebem uma matriz e devolvem ela com mais um passo. Como o ponto fica à direita, o último passo escrito age primeiro: aqui, estica e depois move.

## Trocar letras de lugar

Os vetores têm apelidos. `v.x`, `v.r` e `v[0]` são o mesmo número: o primeiro nome para posição, o segundo para cor. Converter entre tamanhos é escrever o construtor: `glm::vec4{pos, 1}` põe o quarto número, e `glm::vec3{v4}` joga fora o último.

## Entregar à placa de vídeo

```cpp
#include <glm/gtc/type_ptr.hpp>

glUniformMatrix4fv(onde, 1, GL_FALSE, glm::value_ptr(projecao * visao * modelo));
```

`value_ptr` dá o endereço do primeiro número. A GLM guarda coluna por coluna, igual ao OpenGL, e por isso o terceiro parâmetro é `GL_FALSE`: não precisa virar a tabela. Você vai usar essa linha em [Um triângulo em OpenGL](/conceitos/um-triangulo-em-opengl).

## Tropeços comuns

| O que se vê | O que houve |
| --- | --- |
| Giro sem sentido | Passou graus. Use `glm::radians(90.0f)` |
| Objeto some ou vai longe | `glm::vec3 v;` sem valor: escreva `glm::vec3 v{0};` |
| Objeto todo retorcido | `glm::mat4 m;` sem o `{1}` da identidade |
| `no match for 'operator*'` | Misturou tipos: `v * 2` com inteiro. Escreva `v * 2.0f` |
| Cena de cabeça para baixo no Vulkan | O y do recorte é ao contrário do OpenGL: `projecao[1][1] *= -1` |
| Profundidade errada no Vulkan e no DirectX | Defina `GLM_FORCE_DEPTH_ZERO_TO_ONE` antes de incluir |

As duas últimas linhas vêm da documentação e não foram testadas aqui.

> [!nao] Outras opções
>
> A raylib traz a `raymath.h`. A Unreal e a Unity têm tipos próprios, e dentro delas você usa os delas. A DirectXMath é a da Microsoft. Todas fazem as mesmas contas: muda a ordem dos parâmetros e da multiplicação.

> [!atencao] Dois tipos de vetor no mesmo projeto
>
> Motor de física, gráficos e biblioteca de animação costumam trazer cada um o seu `vec3`. Escolha **um** para o seu código e converta só na fronteira, em funções pequenas como `paraGlm(b2Vec2 v)`. Misturar por dentro vira uma sopa de conversões.
