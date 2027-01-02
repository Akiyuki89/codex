> [!definicao]
>
> Muitos jogos dividem o quadro em duas threads. A **thread do jogo** lê o controle, move os personagens e decide o que acontece. A **thread de desenho** pega o resultado e manda a placa de vídeo pintar. Elas trabalham ao mesmo tempo, em quadros **diferentes**.

> [!analogia] O roteirista e o desenhista do gibi
>
> O roteirista escreve a página 8 **enquanto** o desenhista desenha a 7. Se um esperasse o outro, o gibi levaria o dobro do tempo. Há um combinado: ao terminar, o roteirista entrega uma **cópia da página**. O desenhista nunca trabalha em cima do caderno do roteirista, que está sendo **riscado naquele momento**.

```animacao
roteirista-e-desenhista-cpp
```

## A conta

Suponha 8 ms para calcular e 8 ms para preparar o desenho:

| | Em sequência | Duas threads |
| --- | --- | --- |
| Um quadro a cada | 16 ms | 8 ms |
| Do botão à tela | 16 ms | 16 ms, mais a espera pela troca |
| Núcleos usados | 1 | 2 |

O ritmo dobra. O atraso entre apertar e ver **não** diminui. Por isso dividir assim ajuda a fluidez, e não o tempo de resposta.

## A entrega

Duas folhas. Enquanto uma é escrita, a outra é desenhada, e dois [semáforos](/conceitos/semaforos-latch-e-barrier-em-cpp) controlam a troca:

```cpp gibi.cpp
#include <array>
#include <chrono>
#include <print>
#include <semaphore>
#include <thread>
#include <vector>
using namespace std::chrono_literals;

struct Foto { int quadro = 0; std::vector<float> posicoes; bool ultima = false; };   // o que é preciso para desenhar

std::array<Foto, 2> folhas;
std::counting_semaphore<2> emBranco(2), escritas(0);

void desenhar() {                                       // a thread de desenho
  for (int f = 0;; f = 1 - f) {
    escritas.acquire();                                 // espera uma folha pronta
    const Foto& foto = folhas[f];
    bool ultima = foto.ultima;
    std::this_thread::sleep_for(8ms);                   // faz o papel do desenho
    if (foto.quadro <= 3) std::println("desenhei o quadro {}: Faísca em {}", foto.quadro, foto.posicoes[0]);
    emBranco.release();                                 // devolve a folha
    if (ultima) return;
  }
}

int main() {
  auto inicio = std::chrono::steady_clock::now();
  const int total = 30;
  {
    std::jthread desenhista(desenhar);
    float x = 0;                                        // o mundo vivo, só desta thread
    for (int q = 1, f = 0; q <= total; ++q, f = 1 - f) {
      std::this_thread::sleep_for(8ms);                 // faz o papel das regras
      x += 10;
      emBranco.acquire();                               // espera uma folha livre
      folhas[f].quadro = q;
      folhas[f].posicoes.assign({x, 50});               // cópia
      folhas[f].ultima = q == total;
      escritas.release();
    }
  }
  double ms = std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - inicio).count();
  std::println("perto de {:.0f} ms por quadro", ms / total);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra gibi.cpp -o gibi && ./gibi
```

```text saída
desenhei o quadro 1: Faísca em 10
desenhei o quadro 2: Faísca em 20
desenhei o quadro 3: Faísca em 30
perto de 8 ms por quadro
```

Em sequência, seriam 16 por quadro. Se a thread do jogo é a mais rápida, ela para em `emBranco.acquire()` e espera: sem esse freio, ela encheria a memória de páginas que ninguém desenhou. É a [variação do Double Buffer](/conceitos/double-buffer-ler-um-escrever-no-outro-em-cpp) entre threads.

## O que entra na foto

Só o necessário para desenhar: posição, modelo, cor, câmera. Ficam de fora vida, caminho da inteligência, inventário. A foto pequena tem outra vantagem: a thread de desenho **não consegue** mexer nas regras, nem por engano.

Uma foto é também uma boa fronteira de projeto. Dá para gravar fotos e desenhá-las depois, ou testar as regras sem janela nenhuma.

## As regras das placas

| Ferramenta | Quem pode chamar |
| --- | --- |
| OpenGL e raylib | Uma thread por vez, e na prática a que abriu a janela |
| Vulkan, DirectX 12, Metal | Várias threads podem **preparar** listas; uma entrega à placa |
| Janela e teclado | Quase sempre a thread principal. No macOS, obrigatoriamente |

Por isso o desenho mais comum é o inverso do que se imagina: a **principal** desenha e cuida da janela, e a lógica vai para outra. Criar uma textura na thread errada, com OpenGL, dá tela preta ou queda.

## Precisa disso?

```ramos
O que o profiler mostra?
O quadro cabe no orçamento com uma thread -> Não divida. É a vida mais tranquila
A GPU é o gargalo -> Não ajuda. A CPU já está esperando
Regras e desenho pesam parecido, e somados não cabem -> Divida
Uma parte das regras pesa muito -> Corte essa parte em jobs
```

Engines modernas vão além: o quadro inteiro vira [jobs](/conceitos/job-system-para-jogos), e a "thread de desenho" é mais uma tarefa. A Unreal mantém três papéis: a *Game Thread*, a *Render Thread* e a *RHI Thread*, que fala com a placa.

> [!atencao] Passar um ponteiro não é passar uma cópia
>
> Se a foto guarda um ponteiro para o inimigo, a thread de desenho lê o inimigo **enquanto** ele se move, ou depois de ter sido apagado. O defeito aparece como um boneco que pisca em outro lugar, uma vez por dia. Copie os números.
