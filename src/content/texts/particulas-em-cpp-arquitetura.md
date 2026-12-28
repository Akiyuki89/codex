> [!definicao]
>
> **ECS** é a sigla em inglês de entidade, componente e sistema. A **entidade** é uma linha da tabela, o **componente** é uma coluna, e o **sistema** é uma função que percorre algumas colunas.

> [!analogia] O regulamento e a transmissão
>
> O regulamento do futebol diz o que é gol e o que é falta. Ele não fala de **câmera**. A TV troca o ângulo, a rádio só narra, e o jogo é o mesmo. Se a regra dependesse da câmera, cada canal passaria uma partida diferente.

```animacao
regulamento-e-transmissao-cpp
```

## Quem conhece quem

| Arquivo | O que faz | Quem ele conhece |
| --- | --- | --- |
| `main` | Junta tudo e mede o tempo | Todos |
| `quadro` | Lê o mundo e pinta | `simulacao`, `equipe` |
| `simulacao` | As regras | `grade`, `tabela`, `equipe` |
| `grade` | Quem está perto de quem | `equipe` |
| `tabela` | Guarda as colunas | `equipe` |
| `equipe` | Reparte o trabalho | Ninguém |

Cada arquivo só conhece os que estão abaixo dele. O `quadro` conhece a `simulacao`, e ela nunca ouviu falar do `quadro`. Por isso o mesmo mundo serve ao programa, ao medidor e aos testes, que não desenham nada.

## Os componentes

```cpp src/componentes.hpp
#pragma once
#include <cstdint>

#include "tabela.hpp"

// Cada componente só diz que tipo guarda. O nome dele escolhe a coluna.
struct X { using tipo = float; };
struct Y { using tipo = float; };
struct VelX { using tipo = float; };
struct VelY { using tipo = float; };
struct Raio { using tipo = float; };
struct Tinta { using tipo = std::uint8_t; };
struct Id { using tipo = std::uint32_t; };

using Graos = Tabela<X, Y, VelX, VelY, Tinta, Id>;
using Pilares = Tabela<X, Y, Raio>;
```

Cada componente é um tipo vazio que só diz o que guarda. Não há uma classe `Particula` em lugar nenhum. Uma partícula é **a linha 37 de seis colunas**. Os pilares são outra tabela, com colunas diferentes, e reaproveitam `X` e `Y`.

## As regras do mundo

```cpp src/simulacao.hpp
#pragma once
#include <cstdint>
#include <vector>

#include "componentes.hpp"
#include "equipe.hpp"
#include "grade.hpp"

struct Regras {
    float largura = 1920, altura = 1080;
    float gravidade = 20;   // puxa para baixo; o y cresce para baixo, como na tela
    float dureza = 6000;    // força do empurrão quando duas se sobrepõem
    float atrito = 12;      // quanto a diferença de velocidade se desfaz
    float quique = 0.3F;    // quanto da velocidade volta ao bater na parede
};

/// O mundo e as regras. Não sabe desenhar, não abre arquivo, não olha o relógio.
class Simulacao {
public:
    /// O passo é sempre o mesmo. Com passo variável, o resultado mudaria de máquina para máquina.
    static constexpr float passo_fixo = 1.0F / 240.0F;

    Simulacao(Regras regras, Equipe& equipe);

    void grao(float x, float y, float vx, float vy, std::uint8_t tinta);
    void pilar(float x, float y, float raio) { pilares_.criar(x, y, raio); }

    void passo();

    /// Tira quem caiu no ralo e devolve quantos saíram.
    std::size_t escoar(float esquerda, float direita, float acima_de);

    const Regras& regras() const { return regras_; }
    const Graos& graos() const { return graos_; }
    const Pilares& pilares() const { return pilares_; }

private:
    void empurrar();
    void mover();

    Regras regras_;
    Equipe& equipe_;
    Grade grade_;
    Graos graos_;
    Pilares pilares_;
    std::vector<float> forca_x_, forca_y_;
    std::uint32_t proximo_id_ = 0;
};
```

A função `passo` chama os sistemas numa ordem fixa. Repare em três ausências: não há largura de imagem, nome de arquivo nem hora.

O `Equipe& equipe` chega de fora. Quem cria as threads é o `main`, e o teste cria outra equipe, de outro tamanho.

## Por que o passo é fixo

A tentação é medir quanto tempo passou desde o último quadro e andar esse tanto. Dá dois problemas:

| Passo variável | Passo fixo |
| --- | --- |
| Máquina lenta anda em saltos grandes | Todas andam os mesmos saltinhos |
| Duas execuções dão resultados diferentes | O mesmo começo dá o mesmo fim |
| Um engasgo vira um salto enorme, e tudo atravessa tudo | Um engasgo só atrasa o quadro |

E o tamanho importa. Trocamos `1/240` por `1/60` e rodamos a mesma cena por perto de um segundo simulado:

| Tempo no mundo | Maior velocidade, passo de 1/240 | Maior velocidade, passo de 1/60 |
| --- | --- | --- |
| 0,25 s | 167 | 1.433 |
| 0,5 s | 152 | 70.535 |
| 0,7 s | 165 | 205.312 |

Com o salto grande, uma partícula entra fundo na outra antes de sentir o empurrão. O empurrão vem exagerado, ela voa longe e entra fundo na próxima. A energia cresce do nada.

Num jogo com janela, o laço principal guarda o tempo que passou numa variável e gasta esse tempo em passos inteiros de `1/240`. O que sobra fica para o próximo quadro.

## A cena e o programa

```cpp src/cena.hpp
#pragma once
#include <cmath>
#include <cstddef>

#include "simulacao.hpp"

/// Um bloco de partículas preso à esquerda, que desaba sobre cinco pilares.
inline void represa(Simulacao& mundo, std::size_t quantas) {
    const Regras& r = mundo.regras();
    const auto por_linha = static_cast<std::size_t>(std::sqrt(static_cast<float>(quantas) * 0.75F));
    for (std::size_t i = 0; i < quantas; ++i) {
        const auto coluna = static_cast<float>(i % por_linha);
        const auto linha = static_cast<float>(i / por_linha);
        const float torto = (i / por_linha) % 2 == 0 ? 0.0F : 0.5F;
        mundo.grao(2 + coluna + torto, r.altura - 2 - linha * 0.9F, 0, 0,
                   static_cast<std::uint8_t>(coluna * 4 / static_cast<float>(por_linha)));
    }
    for (int p = 0; p < 5; ++p) {
        const auto n = static_cast<float>(p);
        mundo.pilar(r.largura * (0.55F + 0.09F * n), r.altura * (p % 2 == 0 ? 0.80F : 0.55F),
                    r.altura * 0.05F);
    }
}
```

```cpp src/main.cpp
#include <charconv>
#include <chrono>
#include <cstring>
#include <exception>
#include <filesystem>
#include <format>
#include <print>
#include <stdexcept>
#include <thread>

#include "cena.hpp"
#include "quadro.hpp"

namespace {
constexpr int quadros_por_segundo = 30;
constexpr int passos_por_quadro = static_cast<int>(1 / Simulacao::passo_fixo) / quadros_por_segundo;

std::size_t numero(int argc, char** argv, int qual, std::size_t padrao) {
    if (qual >= argc) return padrao;
    std::size_t valor = 0;
    const char* fim = argv[qual] + std::strlen(argv[qual]);
    const auto [parou, erro] = std::from_chars(argv[qual], fim, valor);
    if (erro != std::errc{} || parou != fim || valor == 0) {
        throw std::invalid_argument(std::format("esperava um número, veio '{}'", argv[qual]));
    }
    return valor;
}
}  // namespace

int main(int argc, char** argv) try {
    const std::size_t particulas = numero(argc, argv, 1, 1'000'000);
    const std::size_t quadros = numero(argc, argv, 2, 150);
    const std::size_t threads = numero(argc, argv, 3, std::max(1U, std::thread::hardware_concurrency() / 2));
    const std::filesystem::path pasta = "quadros";
    std::filesystem::create_directories(pasta);

    Equipe equipe(static_cast<unsigned>(threads));
    Simulacao mundo({}, equipe);
    represa(mundo, particulas);
    Quadro quadro(960, 540);

    using relogio = std::chrono::steady_clock;
    std::chrono::duration<double, std::milli> nos_passos{};
    std::size_t sairam = 0;
    for (std::size_t q = 0; q < quadros; ++q) {
        const auto antes = relogio::now();
        for (int p = 0; p < passos_por_quadro; ++p) mundo.passo();
        nos_passos += relogio::now() - antes;
        sairam += mundo.escoar(1'740, 1'920, 1'070);
        quadro.desenhar(mundo, equipe);
        quadro.gravar(pasta / std::format("{:04}.bmp", q));
    }
    std::println("{} quadros de {} partículas com {} threads: {:.2f} ms por passo", quadros, particulas,
                 threads, nos_passos.count() / static_cast<double>(quadros * passos_por_quadro));
    std::println("{} partículas saíram pelo ralo", sairam);
    return 0;
} catch (const std::exception& erro) {
    std::println(stderr, "erro: {}", erro.what());
    return 1;
}
```

O `main` é o único que conhece todo mundo. Ele cria a equipe, monta a cena, dá 8 passos por quadro e grava. O cronômetro cobre só os passos, porque queremos saber o custo da simulação, sem o do disco.

A função `numero` usa `std::from_chars`, que avisa quando o texto não é número e onde parou de ler. Assim `10x` é recusado, em vez de virar 10.

O `try` abraça a função inteira. Qualquer exceção vira uma linha legível e código de saída 1.

> [!nao] Pôr a regra dentro do componente
>
> Um `struct X` com função `mover` parece organizado e traz de volta o problema: a regra passa a olhar uma partícula por vez. No ECS, o componente só guarda, e a regra varre a coluna.

> [!atencao] Quando ECS é exagero
>
> Uma tela com vinte objetos fica mais clara com vinte objetos comuns. O ECS paga quando há **muitos iguais**, ou quando os tipos de coisa mudam o tempo todo. Aqui são um milhão.
