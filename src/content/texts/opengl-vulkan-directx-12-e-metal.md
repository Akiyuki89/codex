> [!definicao]
>
> Uma **API gráfica** é a língua em que o programa pede coisas à placa de vídeo: criar uma imagem, carregar um shader, desenhar. As quatro principais em jogos são **OpenGL**, **Vulkan**, **DirectX 12** e **Metal**. As ideias são as mesmas. O que muda é quanto você precisa dizer.

> [!analogia] Câmbio automático e câmbio manual
>
> No **automático**, você acelera e o carro escolhe a marcha. Na maior parte do tempo acerta, e às vezes troca na hora errada sem avisar. No **manual**, a marcha é sua: dá para tirar mais do motor, e dá para estragar a embreagem. Os dois carros andam na mesma rua.

```animacao
cambio-automatico-e-manual-cpp
```

## As quatro

| | OpenGL | Vulkan | DirectX 12 | Metal |
| --- | --- | --- | --- | --- |
| De quem é | Khronos, um consórcio | Khronos | Microsoft | Apple |
| Onde roda | Windows, Linux; no Mac, parada na 4.1 | Windows, Linux, Android | Windows, Xbox | Mac, iPhone, iPad |
| Estilo | Automático | Manual | Manual | No meio do caminho |
| Linguagem dos shaders | GLSL | SPIR-V, gerado de GLSL ou HLSL | HLSL | MSL |
| Situação | 4.6 é a última versão | Linha 1.4, recebe novidades | Recebe novidades | Metal 4 desde 2025 |

O **DirectX 11** continua por aí: é o "automático" da Microsoft, com muito jogo feito nele.

A Apple declarou o OpenGL obsoleto em 2018, no macOS 10.14. Ele ainda abre, sem melhorias, e a empresa pede que se use Metal. Para Vulkan no Mac existe o MoltenVK, que traduz as chamadas para Metal.

## O que significa "manual"

Na OpenGL, você diz "desenhe isto com esta textura". O **driver**, o programa do fabricante da placa, confere tudo, guarda cópias, escolhe a hora e evita conflitos. Você não vê esse trabalho, e de vez em quando ele aparece como uma travada.

Nas modernas, esse trabalho é seu:

| Tarefa | OpenGL | Vulkan e DirectX 12 |
| --- | --- | --- |
| Reservar memória da placa | O driver | Você |
| Esperar a placa terminar de usar um buffer | O driver | Você |
| Avisar que uma imagem mudou de uso | O driver | Você |
| Preparar comandos em várias threads | Muito limitado | Foi feita para isso |
| Conferir erros | Em toda chamada | Só com uma camada de validação ligada |

O prêmio é previsibilidade: o custo está à vista, e a CPU gasta menos em cada pedido. Um motor com milhares de objetos ganha com isso. Um jogo pequeno, quase nada.

## Qual versão eu tenho?

O programa pode perguntar. Este abre uma janela com a [SDL](/conceitos/sdl-e-glfw-em-jogos) e lê a versão e alguns limites:

```cpp versao.cpp
#define GL_GLEXT_PROTOTYPES
#include <SDL3/SDL.h>
#include <SDL3/SDL_opengl.h>
#include <print>

int main() {
  SDL_Init(SDL_INIT_VIDEO);
  SDL_Window* janela = SDL_CreateWindow("versão", 64, 64, SDL_WINDOW_OPENGL);
  SDL_GLContext contexto = SDL_GL_CreateContext(janela);
  if (!contexto) { std::println("sem OpenGL: {}", SDL_GetError()); return 1; }

  GLint maior = 0, menor = 0, textura = 0, camadas = 0;
  glGetIntegerv(GL_MAJOR_VERSION, &maior);
  glGetIntegerv(GL_MINOR_VERSION, &menor);
  glGetIntegerv(GL_MAX_TEXTURE_SIZE, &textura);
  glGetIntegerv(GL_MAX_TEXTURE_IMAGE_UNITS, &camadas);
  std::println("OpenGL {}.{}", maior, menor);
  std::println("maior textura: {} x {}", textura, textura);
  std::println("texturas ao mesmo tempo em um fragment shader: {}", camadas);

  SDL_GL_DestroyContext(contexto);
  SDL_DestroyWindow(janela);
  SDL_Quit();
}
```

```bash
g++ -std=c++23 -Wall -Wextra versao.cpp -o versao -lSDL3 -lGL && ./versao
```

```text saída
OpenGL 4.6
maior textura: 16384 x 16384
texturas ao mesmo tempo em um fragment shader: 32
```

Os seus números podem ser outros: esta saída veio de um OpenGL que desenha por software, sem placa.

## Qual aprender

```ramos
O que você quer?
Entender como a placa desenha -> OpenGL 4, por este módulo
Fazer um jogo 2D -> raylib ou SDL; a API fica escondida
Escrever um motor para Windows e Linux -> Vulkan, depois da OpenGL
Trabalhar em console ou em jogo grande de Windows -> DirectX 12
Publicar em iPhone e Mac -> Metal, ou Vulkan com MoltenVK
Rodar no navegador -> WebGPU
```

Nada do que se aprende na primeira se perde. Vértices, shaders, texturas, profundidade e matrizes são os mesmos nas quatro. Ao chegar à Vulkan com essas ideias prontas, sobra para aprender só a parte do controle.

Se você usa Unreal, Unity ou Godot, a engine fala com todas elas. O que se escreve são os shaders, e a escolha da API vira uma opção do projeto.

> [!nao] E a WebGPU?
>
> É a quinta língua, criada para o navegador e disponível também fora dele. Ela conversa com Vulkan, DirectX 12 ou Metal por baixo. Está em [WebGPU e as camadas que escondem a API](/conceitos/webgpu-e-as-camadas-que-escondem-a-api).

> [!atencao] Escolher pela velocidade dos outros
>
> "Vulkan é mais rápida" vale quando a CPU é o que segura o desenho. Se o peso está nos shaders, a placa faz a mesma conta, venha o pedido de onde vier. [Meça antes](/conceitos/gargalo-de-cpu-ou-de-gpu-em-cpp) de trocar.
