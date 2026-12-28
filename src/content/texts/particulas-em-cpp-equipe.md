> [!definicao]
>
> Uma **equipe de threads** (em inglês, *thread pool*) é um grupo criado no começo do programa que espera serviço. Cada passo da simulação tem vários laços, e cada laço é dividido entre elas.

> [!analogia] A colheita de uva
>
> O apito toca e todos entram no parreiral. Ninguém recebe uma lista de fileiras. Quem termina uma **pega a próxima livre**. Assim, quem achou uma fileira carregada não atrasa o grupo. O segundo apito só toca quando a última pessoa sai, e aí o caminhão pode andar.

```animacao
colheita-de-uva-cpp
```

## A classe

```cpp src/equipe.hpp
#pragma once
#include <algorithm>
#include <atomic>
#include <barrier>
#include <cstddef>
#include <functional>
#include <thread>
#include <vector>

/// Um grupo de threads que nasce uma vez e trabalha o programa inteiro.
class Equipe {
public:
    explicit Equipe(unsigned quantas) : largada_(quantas), chegada_(quantas) {
        for (unsigned i = 1; i < quantas; ++i) {
            ajudantes_.emplace_back([this] {
                while (true) {
                    largada_.arrive_and_wait();
                    if (!tarefa_) return;
                    (*tarefa_)();
                    chegada_.arrive_and_wait();
                }
            });
        }
    }

    ~Equipe() {
        tarefa_ = nullptr;
        largada_.arrive_and_wait();  // sem tarefa, cada ajudante vai embora
    }

    Equipe(const Equipe&) = delete;
    Equipe& operator=(const Equipe&) = delete;

    std::size_t tamanho() const { return ajudantes_.size() + 1; }

    /// Chama f(inicio, fim) em pedaços até cobrir [0, total). Quem acaba pega outro pedaço.
    template <class F>
    void dividir(std::size_t total, std::size_t pedaco, F&& f) {
        std::atomic<std::size_t> proximo = 0;
        const std::function<void()> trabalho = [&] {
            for (std::size_t i; (i = proximo.fetch_add(pedaco, std::memory_order_relaxed)) < total;) {
                f(i, std::min(i + pedaco, total));
            }
        };
        if (ajudantes_.empty()) return trabalho();
        tarefa_ = &trabalho;
        largada_.arrive_and_wait();
        trabalho();
        chegada_.arrive_and_wait();
    }

private:
    std::barrier<> largada_, chegada_;
    const std::function<void()>* tarefa_ = nullptr;
    std::vector<std::jthread> ajudantes_;  // por último: é o primeiro a ser destruído
};
```

### Duas barreiras

Uma `std::barrier` segura quem chega até que todos tenham chegado. A equipe usa duas:

**Um laço dividido**

```fluxo
A principal anota a tarefa
Todos passam pela barreira da largada
Cada um pega pedaços até acabar
Todos passam pela barreira da chegada
A principal continua, com o laço inteiro pronto
```

A thread principal também trabalha. Por isso uma equipe de 8 cria só 7 ajudantes.

### Pedaços, e não fatias

O jeito óbvio é dar um oitavo do trabalho a cada uma. Mas um lado do mundo está cheio e o outro está vazio, e sete ficariam olhando a oitava trabalhar.

Aqui há um contador `proximo`. O `fetch_add` soma e devolve o valor anterior **num gesto só**, então duas threads nunca recebem o mesmo pedaço. O tamanho do pedaço é uma escolha: grande demais desequilibra, pequeno demais faz todas brigarem pelo contador.

### Ir embora direito

O destrutor larga a corrida com a tarefa vazia. Cada ajudante percebe e sai do laço. O `std::jthread` espera a sua thread acabar ao ser destruído. Como `ajudantes_` é o último membro, ele é destruído **primeiro**, e as barreiras continuam vivas até a última thread sair.

## Quem pode escrever onde

| Sistema | Cada thread escreve | Precisa de trava? |
| --- | --- | --- |
| Grade | Na faixa que é só do seu bloco | Não |
| Empurrões | Na força das partículas do seu pedaço | Não |
| Andar | Nas linhas do seu pedaço | Não |
| Desenho | Em qualquer pixel | Sim, atômico |

Cada par é calculado **duas vezes**, uma para cada partícula. Parece desperdício. A alternativa é calcular uma vez e somar nas duas, mas a outra pode ser de outra thread, e a soma teria de ser atômica. Repetir a conta saiu mais simples, e o resultado não depende de quem chegou primeiro.

## O desenho

```cpp src/quadro.hpp
#pragma once
#include <cstdint>
#include <filesystem>
#include <vector>

#include "simulacao.hpp"

/// Desenha o mundo em pixels e grava em BMP, que qualquer programa de imagem abre.
class Quadro {
public:
    Quadro(std::uint32_t largura, std::uint32_t altura);

    void desenhar(const Simulacao& mundo, Equipe& equipe);
    void gravar(const std::filesystem::path& arquivo) const;

private:
    std::uint32_t largura_, altura_;
    std::vector<std::uint8_t> pixels_;  // azul, verde, vermelho; de baixo para cima
};
```

```cpp src/quadro.cpp
#include "quadro.hpp"

#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <fstream>
#include <stdexcept>

Quadro::Quadro(std::uint32_t largura, std::uint32_t altura)
    : largura_(largura / 4 * 4), altura_(altura), pixels_(std::size_t{largura_} * altura * 3) {}

void Quadro::desenhar(const Simulacao& mundo, Equipe& equipe) {
    constexpr std::array<std::array<float, 3>, 4> tintas{
        {{255, 170, 60}, {120, 220, 90}, {80, 120, 255}, {200, 90, 220}}};
    const auto x = mundo.graos().coluna<X>();
    const auto y = mundo.graos().coluna<Y>();
    const auto vx = mundo.graos().coluna<VelX>();
    const auto vy = mundo.graos().coluna<VelY>();
    const auto tinta = mundo.graos().coluna<Tinta>();
    const float escala = static_cast<float>(largura_) / mundo.regras().largura;
    std::ranges::fill(pixels_, 16);

    // Duas threads podem pintar o mesmo pixel. Um atomic relaxado por byte evita a corrida,
    // e tanto faz qual das duas tintas fica por cima.
    equipe.dividir(x.size(), 16'384, [&](std::size_t inicio, std::size_t fim) {
        for (std::size_t i = inicio; i < fim; ++i) {
            const auto coluna = std::min(static_cast<std::uint32_t>(x[i] * escala), largura_ - 1);
            const auto linha = std::min(static_cast<std::uint32_t>(y[i] * escala), altura_ - 1);
            const float pressa = std::min(std::hypot(vx[i], vy[i]) / 150.0F, 1.0F);
            std::uint8_t* pixel = &pixels_[(std::size_t{altura_ - 1 - linha} * largura_ + coluna) * 3];
            for (std::size_t c = 0; c < 3; ++c) {
                const float cor = tintas[tinta[i] % 4][c];
                std::atomic_ref(pixel[c]).store(static_cast<std::uint8_t>(cor + (255 - cor) * pressa),
                                                std::memory_order_relaxed);
            }
        }
    });
}

void Quadro::gravar(const std::filesystem::path& arquivo) const {
    std::array<std::uint8_t, 54> cabecalho{'B', 'M'};
    const auto numero = [&](std::size_t onde, std::uint32_t valor) {
        for (int b = 0; b < 4; ++b) cabecalho[onde + b] = static_cast<std::uint8_t>(valor >> (8 * b));
    };
    numero(2, static_cast<std::uint32_t>(cabecalho.size() + pixels_.size()));
    numero(10, 54);
    numero(14, 40);
    numero(18, largura_);
    numero(22, altura_);
    numero(26, 1 | 24 << 16);  // um plano, 24 bits por pixel
    std::ofstream saida(arquivo, std::ios::binary);
    saida.write(reinterpret_cast<const char*>(cabecalho.data()), cabecalho.size());
    saida.write(reinterpret_cast<const char*>(pixels_.data()),
                static_cast<std::streamsize>(pixels_.size()));
    if (!saida.flush()) throw std::runtime_error("não consegui gravar " + arquivo.string());
}
```

Com um milhão de partículas e meio milhão de pixels, duas threads vão cair no mesmo ponto. Escrever as duas ao mesmo tempo num `uint8_t` comum é **corrida de dados**, e em C++ isso é comportamento indefinido, mesmo quando tanto faz o vencedor.

`std::atomic_ref` trata um byte comum como atômico naquele instante. O `memory_order_relaxed` pede só isso, sem impor ordem entre os pixels, e custa quase o mesmo que uma escrita normal.

O BMP foi escolhido porque o cabeçalho cabe em 54 bytes e não precisa de biblioteca. As linhas vão de baixo para cima, e por isso há `altura_ - 1 - linha`. A largura é cortada para um múltiplo de 4, que é o que o formato pede.

Repare no `saida.flush()` antes de perguntar se deu certo. Sem ele, os últimos bytes ainda estariam na fila, e um disco cheio só apareceria quando ninguém mais olha.

> [!sim] Exceção dentro da tarefa
>
> Se a função de uma ajudante lançar uma exceção, o programa inteiro termina, porque não há quem a receba naquela thread. As nossas tarefas só fazem conta, com uma exceção: a grade reserva um vetor pequeno em cada pedaço. Se a memória acabar ali, o programa cai.

> [!nao] Uma thread por partícula, ou por laço
>
> Criar uma thread custa dezenas de microssegundos, e aqui são onze laços por passo, 240 passos por segundo de mundo. Crie a equipe uma vez e reaproveite.

> [!atencao] Não é o melhor para tudo
>
> Esta equipe aceita um laço por vez e não deixa uma tarefa criar outra. Para um programa grande, bibliotecas como a oneTBB fazem isso e mais. Escrevemos a nossa porque 56 linhas mostram o mecanismo inteiro.
