> [!definicao]
>
> Um erro de gráficos quase nunca derruba o programa: a tela fica **preta**, ou estranha, e nada é dito. O **RenderDoc** é um programa gratuito que **captura um quadro** do seu jogo, com todos os pedidos e dados, para você examinar com calma.

> [!analogia] O árbitro de vídeo
>
> Lance polêmico. No campo, tudo aconteceu em um segundo e cada um viu uma coisa. Na cabine, a jogada está **gravada**: o árbitro volta, avança quadro a quadro, **troca a câmera**, aproxima a linha. Ele não pergunta o que acharam. Ele **olha o que houve**.

```animacao
arbitro-de-video-cpp
```

## Antes dele, ligue as mensagens

A OpenGL guarda os erros em silêncio. Desde a 4.3, você pode pedir para ser avisado, com o texto do problema. Este programa tem dois erros de propósito:

```cpp avisos.cpp
#include <print>
#include "gl.h"

void APIENTRY aviso(GLenum, GLenum tipo, GLuint, GLenum gravidade, GLsizei, const GLchar* texto, const void*) {
  if (gravidade == GL_DEBUG_SEVERITY_NOTIFICATION) return;          // conversa fiada do driver
  std::println("[{}] {}", tipo == GL_DEBUG_TYPE_ERROR ? "ERRO" : "aviso", texto);
}

int main() {
  SDL_Init(SDL_INIT_VIDEO);
  SDL_GL_SetAttribute(SDL_GL_CONTEXT_FLAGS, SDL_GL_CONTEXT_DEBUG_FLAG);
  Janela janela("Avisos", 320, 240, 3);                             // pede OpenGL 4.3
  glEnable(GL_DEBUG_OUTPUT);
  glEnable(GL_DEBUG_OUTPUT_SYNCHRONOUS);                            // avisa dentro da chamada errada
  glDebugMessageCallback(aviso, nullptr);

  GLuint buffer;
  glGenBuffers(1, &buffer);
  std::println("1. enviar dados sem ligar o buffer");
  float dados[3] = {};
  glBufferData(GL_ARRAY_BUFFER, sizeof dados, dados, GL_STATIC_DRAW);

  std::println("2. ligar uma opção que não existe");
  glEnable(GL_TRIANGLES);

  std::println("3. agora certo");
  glBindBuffer(GL_ARRAY_BUFFER, buffer);
  glBufferData(GL_ARRAY_BUFFER, sizeof dados, dados, GL_STATIC_DRAW);
  janela.mostrar();
}
```

Com o `gl.h` de [Buffers, VAO e layout](/conceitos/buffers-vao-e-layout-dos-vertices):

```text saída
1. enviar dados sem ligar o buffer
[ERRO] GL_INVALID_OPERATION in glBufferData(no buffer bound)
2. ligar uma opção que não existe
[ERRO] GL_INVALID_ENUM in glEnable(GL_TRIANGLES)
3. agora certo
```

O texto varia conforme o driver; este é do Mesa. Com `SYNCHRONOUS`, um ponto de parada dentro da função `aviso` mostra, na pilha de chamadas, **a linha culpada** do seu código.

No Vulkan, o papel é das *validation layers*. No DirectX, da *debug layer*. Ligue-as no primeiro dia, e só na versão de desenvolvimento.

Mas o pior caso é o que não gera erro: está tudo válido e a tela está preta.

## Capturar um quadro

O RenderDoc trabalha com Vulkan, OpenGL do perfil *core* a partir da 3.2 e, no Windows, Direct3D 11 e 12. Não atende a Metal, do macOS. Ele não foi aberto aqui; o roteiro abaixo segue a documentação.

**Uma investigação**

```fluxo
Abrir o jogo por ele | File, Launch Application
Reproduzir o problema | Chegar à cena errada
Capturar | F12 ou Print Screen
Abrir a captura | Duplo clique na miniatura
Achar o pedido | Clicar na lista até a imagem mudar
```

| Painel | Responde |
| --- | --- |
| Event Browser | Quais pedidos foram feitos, e em que ordem |
| Texture Viewer | Como estava a imagem depois de cada um |
| Mesh Viewer | Os vértices que entraram e os que saíram do vertex shader |
| Pipeline State | Shader, texturas, mistura, profundidade: tudo o que estava ligado |
| Pixel History | Quem pintou este ponto, e quem tentou e foi recusado |

Nas APIs que ele suporta para isso, como Vulkan e Direct3D, dá para executar um shader passo a passo para um ponto escolhido.

## Da tela preta à causa

Siga o caminho dos dados, e pare no primeiro lugar errado:

| Pergunta | Onde olhar | Se não, a causa provável |
| --- | --- | --- |
| O pedido está na lista? | Event Browser | O `if` do jogo, ou o [culling](/conceitos/culling-e-nivel-de-detalhe-lod) |
| Os vértices que entram fazem sentido? | Mesh Viewer, entrada | [Passo ou deslocamento](/conceitos/buffers-vao-e-layout-dos-vertices) do layout |
| E os que saem, estão no campo de visão? | Mesh Viewer, saída | [Matriz](/conceitos/camera-e-projecao-em-jogos) errada ou uniform zerado |
| Algum ponto foi pintado? | Texture Viewer | Face de costas, teste de profundidade |
| Com a cor certa? | Pipeline State | Textura não ligada, luz zerada |

O Pixel History resolve boa parte sozinho: clique no ponto que deveria ter o robô, e ele diz "recusado pela profundidade".

## Dar nomes

Uma captura de verdade tem milhares de linhas. Agrupe e batize:

```cpp
glPushDebugGroup(GL_DEBUG_SOURCE_APPLICATION, 0, -1, "Sombras");
desenharSombras();
glPopDebugGroup();
glObjectLabel(GL_TEXTURE, texturaDoRobo, -1, "robo_cor");
```

São também da 4.3. A lista passa a mostrar "Sombras", "Cena", "Interface", e as texturas ganham nome em vez de número.

## Outras ferramentas

| Ferramenta | Para |
| --- | --- |
| RenderDoc | Entender **por que** saiu errado |
| PIX (Microsoft) | DirectX 12 no Windows, com medição de tempo |
| Nsight Graphics (NVIDIA), Radeon GPU Profiler (AMD) | Saber **onde o tempo foi**, na placa de cada marca |
| Xcode | Metal |

Para tempo, prefira os medidores. Os números do RenderDoc vêm de uma reprodução da captura, e não do jogo correndo.

Na falta de tudo isso, vale o truque antigo: fazer o shader [pintar a dúvida](/conceitos/depurar-shader). Normal como cor, distância como cinza, vermelho onde o valor passou de 1.

> [!atencao] A captura que não abre no colega
>
> Uma captura é reproduzida na placa de quem abre, e só é portátil entre máquinas parecidas. Ao relatar um erro, mande a captura **e** uma imagem do que você vê, com a placa e a versão do driver. Ela também contém as suas texturas e shaders: não a publique se o jogo é segredo.
