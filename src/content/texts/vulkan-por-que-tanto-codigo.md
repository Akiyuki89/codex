> [!definicao]
>
> A **Vulkan** é uma API gráfica em que quase nada é automático. Você escolhe a placa, reserva a memória, grava os comandos, diz quem espera quem e descreve cada opção antes de usar. O código cresce porque ele contém as decisões que, na OpenGL, o driver tomava em silêncio.

> [!analogia] O buffet e a festa por conta própria
>
> Contratando um **buffet**, você diz "festa para cinquenta, sábado" e aparece. Fazendo **por conta própria**, você reserva o salão, compra, define a hora de ligar o forno e quem serve a mesa enquanto o outro lava. Dá dez vezes mais trabalho. Em compensação, sabe por que o bolo atrasou, e no centésimo aniversário sai mais barato.

```animacao
buffet-e-festa-propria-cpp
```

## A lista de preparação

Antes do primeiro triângulo:

**O que se cria**

```fluxo
Instância | A conexão com a Vulkan
Placa | Escolher entre as que existem e criar o dispositivo
Filas | Os balcões onde se entregam os pedidos
Swapchain | As imagens que se revezam na janela
Shaders | Já compilados, em SPIR-V
Pipeline | Shaders, layout e opções, tudo em um objeto
Comandos | As listas onde se grava o que fazer
Sincronia | Cercas e semáforos: quem espera quem
```

Na OpenGL existem quase todas essas coisas. O driver as criava sem contar.

## Gravar agora, executar depois

Nada é executado quando você chama. Os comandos vão para um **command buffer**, e a lista pronta é entregue à fila. É esse desenho que permite usar vários núcleos: cada thread grava a sua lista.

O ponto delicado é reaproveitar memória enquanto a placa ainda lê. Este modelo em C++ comum mostra o problema. A "placa" executa a lista com um quadro de atraso, como a de verdade:

```cpp fila.cpp
#include <functional>
#include <print>
#include <queue>
#include <string>
#include <utility>
#include <vector>

using Lista = std::vector<std::function<void()>>;

struct Fila {                                          // a placa, um quadro atrás
  std::queue<Lista> esperando;
  void enviar(Lista l) { esperando.push(std::move(l)); }
  void executarUma() {
    for (auto& comando : esperando.front()) comando();
    esperando.pop();
  }
};

void jogar(int quantosBuffers) {
  std::vector<int> buffer(quantosBuffers);             // a posição do herói, lida pela placa
  Fila fila;
  std::print("{} buffer(s):", quantosBuffers);
  for (int quadro = 1; quadro <= 5; ++quadro) {
    int i = quadro % quantosBuffers;
    buffer[i] = quadro * 10;                           // a CPU escreve
    Lista lista;
    lista.push_back([&buffer, i, quadro] { std::print("  quadro {} desenhou {}", quadro, buffer[i]); });
    fila.enviar(std::move(lista));
    if (quadro > 1) fila.executarUma();                // ela está desenhando o anterior
  }
  std::println("");
}

int main() { jogar(1); jogar(2); }
```

```bash
g++ -std=c++23 -Wall -Wextra fila.cpp -o fila && ./fila
```

```text saída
1 buffer(s):  quadro 1 desenhou 20  quadro 2 desenhou 30  quadro 3 desenhou 40  quadro 4 desenhou 50
2 buffer(s):  quadro 1 desenhou 10  quadro 2 desenhou 20  quadro 3 desenhou 30  quadro 4 desenhou 40
```

Com um buffer só, o quadro 1 foi desenhado com a posição do 2: a CPU escreveu por cima antes de a placa ler. Com dois, cada quadro vê o seu. Na OpenGL o driver percebia e fazia cópias por baixo do pano. Na Vulkan, é você quem cria **um conjunto por quadro em andamento** e usa uma cerca para saber quando pode mexer de novo.

## Três maneiras de esperar

| Peça | Quem espera | Exemplo |
| --- | --- | --- |
| Cerca (*fence*) | A CPU espera a placa | "O quadro 1 terminou? Posso reutilizar o buffer dele" |
| Semáforo | Uma fila espera outra etapa da placa | "Só mostre a imagem depois de pintada" |
| Barreira | Um comando espera outro | "Esta imagem foi alvo de pintura e agora será lida" |

A barreira é a mais estranha para quem chega da OpenGL. Uma imagem muda de arrumação interna conforme o uso. Antes de usar a sombra que acabou de pintar, você precisa declarar a mudança. O trecho abaixo faz isso com a sincronização da Vulkan 1.3. Ele é um pedaço de programa, para você reconhecer o estilo, e não foi executado aqui:

```cpp
VkImageMemoryBarrier2 barreira{
    .sType = VK_STRUCTURE_TYPE_IMAGE_MEMORY_BARRIER_2,
    .srcStageMask = VK_PIPELINE_STAGE_2_LATE_FRAGMENT_TESTS_BIT,
    .srcAccessMask = VK_ACCESS_2_DEPTH_STENCIL_ATTACHMENT_WRITE_BIT,
    .dstStageMask = VK_PIPELINE_STAGE_2_FRAGMENT_SHADER_BIT,
    .dstAccessMask = VK_ACCESS_2_SHADER_SAMPLED_READ_BIT,
    .oldLayout = VK_IMAGE_LAYOUT_DEPTH_ATTACHMENT_OPTIMAL,
    .newLayout = VK_IMAGE_LAYOUT_SHADER_READ_ONLY_OPTIMAL,
    .image = mapaDeSombra,
    .subresourceRange = {VK_IMAGE_ASPECT_DEPTH_BIT, 0, 1, 0, 1}};
```

Leia em voz alta: "o que **escreveu** profundidade precisa terminar antes que o shader de cor **leia**, e a imagem muda de arrumação no caminho".

Errar uma barreira pode funcionar na sua placa e piscar na de outra pessoa. Motores grandes calculam as barreiras sozinhos, com um [render graph](/conceitos/render-graph-em-jogos).

## O anjo da guarda

Por velocidade, a Vulkan não confere nada. Um parâmetro errado pode travar o computador sem mensagem. Por isso existem as **camadas de validação**: durante o desenvolvimento, elas ficam entre o seu programa e o driver, conferem cada chamada e explicam o erro em inglês claro. Na versão do jogador, desligue.

Nunca escreva Vulkan sem elas.

## Encurtar sem esconder

| Biblioteca | Cuida de |
| --- | --- |
| vk-bootstrap | Instância, escolha da placa e swapchain |
| Vulkan Memory Allocator | Reservar e dividir a memória |
| volk | Carregar as funções |

Com elas, mais o *dynamic rendering* da versão 1.3, que dispensa objetos antigos de configuração, o triângulo encolhe bastante. Tutoriais mais antigos ainda ensinam o caminho comprido.

## Vale a pena?

Vale para escrever um motor que precisa preparar milhares de desenhos em várias threads, para quem quer trabalhar com isso e para quem tem curiosidade sobre o que a placa faz. Para um jogo pequeno, o mesmo resultado sai com OpenGL, com uma [camada no meio](/conceitos/webgpu-e-as-camadas-que-escondem-a-api) ou com uma engine.

> [!atencao] Começar por aqui
>
> Aprender matriz, textura, luz **e** sincronização ao mesmo tempo é a receita para desistir. Tenha antes uma cena 3D com sombra em OpenGL. Aí a Vulkan vira uma tradução, e não duas matérias de uma vez.
