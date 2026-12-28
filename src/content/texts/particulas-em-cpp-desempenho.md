> [!definicao]
>
> Medir **em separado** é mudar uma coisa por vez. Sabendo só que a versão nova é 200 vezes mais rápida, não dá para dizer de onde veio o ganho, nem o que vale repetir em outro projeto.

> [!analogia] Os parafusos pela garagem
>
> Montar uma estante leva vinte minutos se os parafusos estão **num pote na sua frente**. Se cada um está numa gaveta da garagem, leva a tarde, e a chave de fenda gira na mesma velocidade. O tempo foi embora **andando**, sem nenhum parafuso na mão.

```animacao
parafusos-na-garagem-cpp
```

## A versão ingênua

```cpp carga/ingenua.hpp
#pragma once
#include <cmath>
#include <cstdint>
#include <memory>
#include <unordered_map>
#include <vector>

#include "simulacao.hpp"

/// O jeito que sai primeiro da cabeça: um objeto por partícula, com tudo dela junto.
class Objeto {
public:
    Objeto(float x, float y) : x(x), y(y) {}
    virtual ~Objeto() = default;

    virtual void empurrar(const Objeto& outra, const Regras& r) {
        const float dx = x - outra.x, dy = y - outra.y;
        const float d = std::sqrt(dx * dx + dy * dy);
        if (d >= alcance || d < 3e-5F) return;
        const float aperto = 1 - d / alcance;
        fx += r.dureza * aperto * dx / d - r.atrito * aperto * (vx - outra.vx);
        fy += r.dureza * aperto * dy / d - r.atrito * aperto * (vy - outra.vy);
    }

    virtual void mover(const Regras& r) {
        vx += fx * Simulacao::passo_fixo;
        vy += (fy + r.gravidade) * Simulacao::passo_fixo;
        x += vx * Simulacao::passo_fixo;
        y += vy * Simulacao::passo_fixo;
        if (x < 0) x = 0, vx *= -r.quique;
        if (x > r.largura) x = r.largura, vx *= -r.quique;
        if (y < 0) y = 0, vy *= -r.quique;
        if (y > r.altura) y = r.altura, vy *= -r.quique;
        fx = fy = 0;
    }

    float x, y, vx = 0, vy = 0, fx = 0, fy = 0;
    std::uint32_t tinta = 0, id = 0;
};

class Ingenua {
public:
    explicit Ingenua(Regras regras) : regras_(regras) {}

    void grao(float x, float y) { objetos_.push_back(std::make_unique<Objeto>(x, y)); }

    void passo() {
        std::unordered_map<std::int64_t, std::vector<Objeto*>> grade;
        for (auto& o : objetos_) grade[chave(casa(o->x), casa(o->y))].push_back(o.get());
        for (auto& o : objetos_) {
            for (std::int64_t l = casa(o->y) - 1; l <= casa(o->y) + 1; ++l) {
                for (std::int64_t c = casa(o->x) - 1; c <= casa(o->x) + 1; ++c) {
                    const auto achou = grade.find(chave(c, l));
                    if (achou == grade.end()) continue;
                    for (const Objeto* outra : achou->second) {
                        if (outra != o.get()) o->empurrar(*outra, regras_);
                    }
                }
            }
        }
        for (auto& o : objetos_) o->mover(regras_);
    }

    const std::vector<std::unique_ptr<Objeto>>& objetos() const { return objetos_; }

private:
    static std::int64_t casa(float v) { return static_cast<std::int64_t>(v / alcance); }
    static std::int64_t chave(std::int64_t c, std::int64_t l) { return l * 100'000 + c; }

    Regras regras_;
    std::vector<std::unique_ptr<Objeto>> objetos_;
};
```

Ela não é boba. Tem grade, porque sem grade um passo levaria minutos. Usa um objeto por partícula, um `std::unique_ptr` para cada um e um `std::unordered_map` do quadradinho para a lista de quem está nele. É o código que muita gente escreveria, e a física é a mesma. Um teste confere que as duas versões concordam.

## O medidor

```cpp carga/medir.cpp
#include <algorithm>
#include <chrono>
#include <cstring>
#include <memory>
#include <numeric>
#include <print>
#include <random>
#include <vector>

#include "cena.hpp"
#include "ingenua.hpp"

namespace {
/// Roda uma vez para esquentar, depois devolve a mediana em milissegundos.
template <class F>
double mediana(int vezes, F&& f) {
    f();
    std::vector<double> tempos;
    for (int i = 0; i < vezes; ++i) {
        const auto antes = std::chrono::steady_clock::now();
        f();
        tempos.push_back(
            std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - antes).count());
    }
    std::ranges::sort(tempos);
    return tempos[tempos.size() / 2];
}

/// A mesma conta (x += vx * passo) sobre os mesmos dados, guardados de três jeitos.
void disposicao(std::size_t quantas) {
    constexpr float dt = Simulacao::passo_fixo;
    std::vector<std::unique_ptr<Objeto>> espalhados;
    for (std::size_t i = 0; i < quantas; ++i) espalhados.push_back(std::make_unique<Objeto>(1.0F, 1.0F));
    std::ranges::shuffle(espalhados, std::mt19937(7));
    std::vector<Objeto> lado_a_lado(quantas, Objeto(1.0F, 1.0F));
    std::vector<float> x(quantas, 1.0F), vx(quantas, 1.0F);

    const double a = mediana(20, [&] { for (auto& o : espalhados) o->x += o->vx * dt; });
    const double b = mediana(20, [&] { for (auto& o : lado_a_lado) o.x += o.vx * dt; });
    const double c = mediana(20, [&] { for (std::size_t i = 0; i < quantas; ++i) x[i] += vx[i] * dt; });
    std::println("{:>10} | objetos espalhados {:7.3f} ms | objetos em fila {:7.3f} ms | colunas {:7.3f} ms",
                 quantas, a, b, c);
}
}  // namespace

int main(int argc, char** argv) {
    const std::size_t quantas = 1'000'000;
    std::println("Objeto ocupa {} bytes", sizeof(Objeto));
    for (const std::size_t n : {10'000UZ, 100'000UZ, 1'000'000UZ}) disposicao(n);

    for (const unsigned threads : {1U, 2U, 4U, 8U}) {
        Equipe equipe(threads);
        Simulacao mundo({}, equipe);
        represa(mundo, quantas);
        std::println("projeto, {} threads: {:.1f} ms por passo", threads, mediana(60, [&] { mundo.passo(); }));
    }
    if (argc > 1 && std::strcmp(argv[1], "tudo") == 0) {
        Equipe equipe(1);
        Simulacao modelo({}, equipe);
        represa(modelo, quantas);
        std::vector<std::size_t> ordem(quantas);
        std::iota(ordem.begin(), ordem.end(), 0);
        for (const char* como : {"em fila", "misturadas"}) {
            Ingenua ingenua{Regras{}};
            for (const std::size_t i : ordem) {
                ingenua.grao(modelo.graos().coluna<X>()[i], modelo.graos().coluna<Y>()[i]);
            }
            std::println("ingênua, partículas {}: {:.1f} ms por passo", como,
                         mediana(10, [&] { ingenua.passo(); }));
            std::ranges::shuffle(ordem, std::mt19937(7));
        }
    }
}
```

A função `mediana` roda uma vez sem contar, para esquentar, e fica com o valor do meio. Um engasgo do sistema não estraga a mediana, e estragaria a média.

```bash
./build/medir tudo
cmake -S . -B sem-simd -DCOM_SIMD=OFF
cmake --build sem-simd && ./sem-simd/medir
```

Todos os números abaixo são de duas rodadas, num computador de 16 processadores lógicos, com outros programas abertos.

## Um: a disposição na memória

A mesma conta, `x += vx * dt`, sobre os mesmos dados:

| Partículas | Objetos espalhados | Objetos em fila | Colunas |
| --- | --- | --- | --- |
| 10 mil | 0,008 ms | 0,005 ms | 0,001 ms |
| 100 mil | 0,27 e 0,34 ms | 0,08 ms | 0,006 e 0,010 ms |
| 1 milhão | 10,0 e 10,6 ms | 2,6 e 3,0 ms | 0,14 ms |

Com 10 mil, tudo cabe perto do processador, e espalhar quase não pesa. Com um milhão, os objetos espalhados ficam **70 vezes** mais lentos que as colunas. Cada um custa uma ida à memória. O teste pequeno esconderia o problema.

## Dois: o SIMD

| O passo inteiro, 1 milhão | Sem SIMD | Com SIMD |
| --- | --- | --- |
| 1 thread | 109 e 125 ms | 39 ms |
| 8 threads | 23 e 30 ms | 10 ms |

São oito contas por vez, e o ganho é de quase três. Os outros sistemas, como a arrumação, não usam SIMD, e parte das vagas é conta jogada fora.

## Três: as threads

| Threads | Tempo por passo | Ganho |
| --- | --- | --- |
| 1 | 39 a 45 ms | 1 |
| 2 | 20 a 25 ms | 1,9 |
| 4 | 12 a 15 ms | 3 |
| 8 | 10 a 12 ms | 3,8 |

De 4 para 8, quase não anda. As threads fazem conta depressa, e todas pedem dados pela mesma porta da memória. Se o seu gráfico achata assim, mais núcleos não resolvem. O caminho é mover menos dados.

## Quatro: tudo junto

| Versão | Um passo com 1 milhão |
| --- | --- |
| Ingênua, recém-criada | 143 e 171 ms |
| Ingênua, com as partículas misturadas | 2.320 e 2.410 ms |
| Projeto, 1 thread | 39 e 45 ms |
| Projeto, 8 threads | 11 e 12 ms |

As duas primeiras linhas são **o mesmo código**. Na primeira, os objetos foram criados na ordem em que estão no mundo, e quem é vizinho no mundo é vizinho na memória. Na segunda, foram criados em ordem sorteada, que é para onde a simulação caminha conforme a água se mistura. Só isso custa 15 vezes.

É o motivo da arrumação a cada passo. Ela gasta perto de 10 ms em uma thread e garante que o caso ruim nunca chega.

> [!sim] O gargalo muda de lugar
>
> Com 1 thread, os empurrões são 70% do passo. Com 8, a arrumação e a cópia já pesam quase tanto quanto eles. Meça de novo depois de cada melhoria, porque o próximo alvo raramente é o anterior.

> [!nao] Medir com a memória recém-criada
>
> Um teste curto cria os objetos em ordem, e o alocador os põe em fila. O programa parece ótimo. Meses de uso depois, com objetos criados e apagados, ele fica 15 vezes mais lento e ninguém mexeu no código. Misture antes de medir.

> [!atencao] Ainda não é tempo real
>
> Para mostrar 30 quadros por segundo com 8 passos cada, um passo teria de caber em 4 ms, e o nosso leva mais de 10. Com perto de 300 mil partículas a conta sugere que caberia, mas isso não foi medido. Jogos com um milhão costumam levar essa conta para a placa de vídeo.
