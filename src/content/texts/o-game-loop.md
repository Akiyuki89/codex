> [!definicao]
>
> O **game loop** é o laço que mantém a engine viva. Cada volta é um **quadro** e passa pelas mesmas fases, na mesma ordem: medir o tempo, ler a entrada, avançar o mundo, desenhar e esperar a hora do próximo.

> [!analogia] O bonde circular
>
> O bonde faz sempre a mesma volta: praça, mercado, escola, hospital, praça. Ele **não espera** alguém chamar para sair. Se não há passageiro, passa do mesmo jeito. E sai da praça em hora marcada: se a volta foi rápida, ele aguarda uns segundos antes de partir de novo.

```animacao
bonde-circular-cpp
```

## Um programa que não espera

Uma calculadora fica parada até você apertar uma tecla. Um jogo, não. O aspirador continua andando enquanto você pensa, a poeira cai, a música toca. Por isso o jogo **pergunta** ("tem alguma tecla?") e segue em frente, com resposta ou sem.

Você já escreveu o laço de três passos em [O laço do jogo na prática](/conceitos/o-laco-do-jogo-na-pratica). Dentro de uma engine ele ganha mais paradas:

**Um quadro da engine**

```fluxo
Tempo | Quanto passou desde o quadro anterior
Entrada | Recolhe os eventos da janela e do controle
Simulação | Física, inimigos, regras, animação
Cena | Calcula onde cada coisa ficou
Desenho | Monta a lista e entrega à placa de vídeo
Limpeza | Remove quem morreu, troca de fase se for preciso
Espera | Aguarda a hora do próximo quadro
```

A ordem importa. Ler a entrada **depois** de simular faria todo comando chegar com um quadro de atraso. Remover objetos **no meio** da simulação deixaria outros apontando para quem já não existe.

## O primeiro problema: depressa demais

Sem nada que segure, o laço roda o mais rápido que consegue. Este programa dá voltas por um décimo de segundo:

```cpp solto.cpp
#include <chrono>
#include <print>

int main() {
  using relogio = std::chrono::steady_clock;
  const auto fim = relogio::now() + std::chrono::milliseconds(100);
  long voltas = 0;
  while (relogio::now() < fim) ++voltas;
  std::println("mais de mil voltas em 0,1 s? {}", voltas > 1000 ? "sim" : "não");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra solto.cpp -o solto && ./solto
```

```text saída
mais de mil voltas em 0,1 s? sim
```

A tela do jogador mostra 60 ou 144 quadros por segundo. Tudo acima disso é jogado fora, e cobra em calor, barulho de ventoinha e bateria.

## Marcar a hora da saída

Há dois jeitos de segurar o laço. O primeiro é pedir à placa de vídeo que espere a tela: a **sincronia vertical**, ou *vsync*. O segundo é dormir até a hora marcada:

```cpp ritmo.cpp
#include <chrono>
#include <print>
#include <thread>

using namespace std::chrono_literals;
using relogio = std::chrono::steady_clock;

int main() {
  constexpr auto porQuadro = 1'000'000us / 60;      // 16.666 microssegundos
  const auto inicio = relogio::now();
  auto proximo = inicio;

  for (int quadro = 0; quadro < 30; ++quadro) {
    std::this_thread::sleep_for(3ms);               // faz de conta que é o jogo trabalhando
    proximo += porQuadro;                           // soma à hora ANTERIOR
    std::this_thread::sleep_until(proximo);
  }

  const std::chrono::duration<double> passou = relogio::now() - inicio;
  std::println("30 quadros em {:.1f} s", passou.count());
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra ritmo.cpp -o ritmo && ./ritmo
```

```text saída
30 quadros em 0.5 s
```

Trinta quadros a 60 por segundo são meio segundo, mesmo com 3 ms de trabalho em cada um.

O detalhe está em `proximo += porQuadro`. Se cada volta fizesse "durma 16 ms", o trabalho entraria **por cima** da espera, e o quadro teria 19 ms. Somando à hora anterior, um quadro que atrasou é compensado no seguinte.

O relógio certo é o `steady_clock`, que só anda para a frente. O `system_clock` acompanha a hora do computador e pode pular quando ela é corrigida.

| Forma de esperar | Vantagem | Cuidado |
| --- | --- | --- |
| Vsync | Sem imagem rasgada no meio | O ritmo passa a ser o da tela da pessoa |
| `sleep_until` | Você escolhe o ritmo, até sem janela | O sistema pode acordar o programa um pouco tarde |
| Nenhuma | Serve para medir o máximo | Gasta tudo que o aparelho tem |

Na raylib, `SetTargetFPS(60)` faz a segunda. Por isso os seus jogos já andavam no ritmo.

## Quanto tempo passou?

Com vsync, o mesmo jogo roda a 60 no seu monitor e a 144 no do vizinho. Se o Faísca anda 2 pontos **por quadro**, no vizinho ele corre mais que o dobro. Uma parte da resposta você já conhece, o [delta time](/conceitos/mover-com-delta-time). Dentro da engine ela tem uma forma mais firme, que é o próximo assunto: [Passo de tempo fixo e variável](/conceitos/passo-de-tempo-fixo-e-variavel).

## Onde o laço some

Na Unreal, na Unity e na Godot você não encontra o `while`. Ele está dentro da engine, e o que chega a você são as paradas do bonde: `Tick`, `Update`, `_process`. Quando um comando parece chegar atrasado ou um objeto some fora de hora, volte à lista de fases e pergunte **em qual parada** o seu código está rodando.

> [!nao] Navegador e celular
>
> Nesses lugares, o sistema não aceita um programa que nunca devolve o controle. O laço é virado do avesso: você entrega uma função `umQuadro()`, e o navegador a chama a cada desenho. Separar o conteúdo do `while` em uma função desde o começo deixa essa porta aberta.

> [!atencao] Carregar fase dentro do quadro
>
> Abrir um arquivo grande no meio do laço congela o jogo: nenhuma parada seguinte acontece enquanto a leitura não termina. O sistema pode até avisar que o programa "não está respondendo". Carregue [em segundo plano](/conceitos/carregar-em-segundo-plano-sem-travar-em-cpp) ou em fatias pequenas.
