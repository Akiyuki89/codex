> [!definicao]
>
> **SIMD** vem do inglês “uma instrução, muitos dados”. Um registrador comum guarda um `float`. Um registrador AVX guarda **oito**, e uma única instrução soma os oito com outros oito.

> [!analogia] A bandeja de empadas
>
> A bandeja tem oito buracos e vai ao forno **inteira**, com o mesmo tempo para todos. Se só há cinco empadas, três buracos vão vazios, e ninguém reclama. O que não dá é tirar uma empada no meio porque ela é diferente. Quem é diferente recebe **recheio zero** e assa junto.

```animacao
bandeja-de-empadas-cpp
```

## As regras do mundo, em conta

```cpp src/simulacao.cpp
#include "simulacao.hpp"

#include <algorithm>
#include <array>
#include <cmath>
#include <numeric>
#include <stdexcept>

Simulacao::Simulacao(Regras regras, Equipe& equipe)
    : regras_(regras), equipe_(equipe), grade_(regras.largura, regras.altura) {}

void Simulacao::grao(float x, float y, float vx, float vy, std::uint8_t tinta) {
    // Um único valor que não é número passaria para as vizinhas, e delas para o mundo inteiro.
    if (!std::isfinite(x + y + vx + vy)) throw std::invalid_argument("partícula sem lugar no mundo");
    graos_.criar(x, y, vx, vy, tinta, proximo_id_++);
}

void Simulacao::passo() {
    // A ordem é sempre esta. Cada linha é um sistema: lê umas colunas e escreve outras.
    graos_.reordenar(grade_.ordenar(graos_.coluna<X>(), graos_.coluna<Y>(), equipe_), equipe_);
    empurrar();
    mover();
}

/// Soma os empurrões das vizinhas. Cada partícula escreve só na própria linha de força.
void Simulacao::empurrar() {
    const float* x = graos_.coluna<X>().data();
    const float* y = graos_.coluna<Y>().data();
    const float* vx = graos_.coluna<VelX>().data();
    const float* vy = graos_.coluna<VelY>().data();
    forca_x_.resize(graos_.tamanho());
    forca_y_.resize(graos_.tamanho());
    const std::size_t colunas = grade_.colunas(), linhas = grade_.linhas();
    const float dureza = regras_.dureza, atrito = regras_.atrito;

    equipe_.dividir(linhas, 4, [&](std::size_t primeira, std::size_t ultima) {
        for (std::size_t l = primeira; l < ultima; ++l) {
            for (std::size_t c = 0; c < colunas; ++c) {
                const std::size_t aqui = l * colunas + c;
                const std::size_t esquerda = c > 0 ? 1 : 0, direita = c + 1 < colunas ? 2 : 1;
                for (std::uint32_t i = grade_.inicio(aqui); i < grade_.inicio(aqui + 1); ++i) {
                    const float xi = x[i], yi = y[i], vxi = vx[i], vyi = vy[i];
                    alignas(32) std::array<float, 8> fx{}, fy{};
                    for (std::size_t v = l > 0 ? l - 1 : 0; v < std::min(l + 2, linhas); ++v) {
                        // Três quadradinhos lado a lado são um trecho contínuo da memória.
                        const std::size_t de = grade_.inicio(v * colunas + c - esquerda);
                        const std::size_t ate = grade_.inicio(v * colunas + c + direita);
                        for (std::size_t j = de; j < ate; j += 8) {
                            // O último bloco pode passar do trecho. Quem sobra não conta.
                            const int valem = static_cast<int>(std::min<std::size_t>(ate - j, 8));
#pragma omp simd
                            for (int k = 0; k < 8; ++k) {
                                const float dx = xi - x[j + k], dy = yi - y[j + k];
                                const float d2 = dx * dx + dy * dy;
                                const bool perto = k < valem && d2 < alcance * alcance && d2 > 1e-9F;
                                const float um_sobre_d = 1.0F / std::sqrt(perto ? d2 : 1.0F);
                                const float aperto = perto ? 1.0F - d2 * um_sobre_d / alcance : 0.0F;
                                const float empurrao = dureza * aperto * um_sobre_d;
                                fx[k] += empurrao * dx - atrito * aperto * (vxi - vx[j + k]);
                                fy[k] += empurrao * dy - atrito * aperto * (vyi - vy[j + k]);
                            }
                        }
                    }
                    forca_x_[i] = std::accumulate(fx.begin(), fx.end(), 0.0F);
                    forca_y_[i] = std::accumulate(fy.begin(), fy.end(), 0.0F);
                }
            }
        }
    });
}

namespace {
/// Aplica a força, anda e segura nas paredes. Contas no lugar de "if": as oito fazem o mesmo caminho.
void andar(float* x, float* vx, const float* forca, std::size_t quantas, float puxao, float limite,
           float quique) {
#pragma omp simd
    for (std::size_t i = 0; i < quantas; ++i) {
        const float v = vx[i] + (forca[i] + puxao) * Simulacao::passo_fixo;
        const float ideal = x[i] + v * Simulacao::passo_fixo;
        const float real = ideal < 0 ? 0 : (ideal > limite ? limite : ideal);
        vx[i] = real == ideal ? v : -v * quique;
        x[i] = real;
    }
}
}  // namespace

void Simulacao::mover() {
    float* x = graos_.coluna<X>().data();
    float* y = graos_.coluna<Y>().data();
    float* vx = graos_.coluna<VelX>().data();
    float* vy = graos_.coluna<VelY>().data();
    const auto px = pilares_.coluna<X>();
    const auto py = pilares_.coluna<Y>();
    const auto raio = pilares_.coluna<Raio>();
    const Regras& r = regras_;

    equipe_.dividir(graos_.tamanho(), 8'192, [&](std::size_t inicio, std::size_t fim) {
        const std::size_t quantas = fim - inicio;
        andar(x + inicio, vx + inicio, &forca_x_[inicio], quantas, 0, r.largura, r.quique);
        andar(y + inicio, vy + inicio, &forca_y_[inicio], quantas, r.gravidade, r.altura, r.quique);
        for (std::size_t p = 0; p < px.size(); ++p) {
            for (std::size_t i = inicio; i < fim; ++i) {
                const float dx = x[i] - px[p], dy = y[i] - py[p];
                const float d2 = dx * dx + dy * dy;
                if (d2 >= raio[p] * raio[p] || d2 == 0) continue;
                const float d = std::sqrt(d2), nx = dx / d, ny = dy / d;
                x[i] = px[p] + nx * raio[p];
                y[i] = py[p] + ny * raio[p];
                const float entrando = std::min(vx[i] * nx + vy[i] * ny, 0.0F);
                vx[i] -= (1 + r.quique) * entrando * nx;
                vy[i] -= (1 + r.quique) * entrando * ny;
            }
        }
    });
}

std::size_t Simulacao::escoar(float esquerda, float direita, float acima_de) {
    std::size_t sairam = 0;
    // De trás para a frente: quem ocupa o lugar vago já foi examinada.
    for (std::size_t i = graos_.tamanho(); i-- > 0;) {
        const float x = graos_.coluna<X>()[i];
        if (graos_.coluna<Y>()[i] > acima_de && x > esquerda && x < direita) {
            graos_.remover(i);
            ++sairam;
        }
    }
    return sairam;
}
```

## Lendo o `empurrar`

Os laços de fora andam pelos quadradinhos. Para cada partícula `i`, há três faixas de vizinhas: a linha de cima, a dela e a de baixo. Cada faixa é um trecho contínuo, graças à arrumação.

O laço de dentro dá sempre **8 voltas**. É ele que vira SIMD:

| No código | Por quê |
| --- | --- |
| `for (int k = 0; k < 8; ++k)` | O tamanho é conhecido, e cabe num registrador |
| `fx[8]` e `fy[8]` | Oito somas separadas, juntadas só no fim |
| `perto ? ... : 0.0F` no lugar de `if` | As oito fazem o mesmo caminho, e quem está longe soma zero |
| `perto ? d2 : 1.0F` dentro da raiz | Evita dividir por zero nas que serão ignoradas |
| `#pragma omp simd` | Diz ao compilador que pode juntar, sem medo |

O `d2 > 1e-9F` tira a própria partícula da conta, que tem distância zero dela mesma.

## O defeito que o teste achou

O último bloco de uma faixa pode passar do fim e pegar partículas da faixa seguinte. Na primeira versão, o comentário dizia que isso não tinha problema: quem vem depois está longe, e a distância a exclui.

Está errado. Quando uma linha do mundo está **quase vazia**, 8 posições adiante já é a linha de baixo, bem ao lado. A mesma vizinha era contada duas vezes, e o empurrão saía dobrado de um lado só.

Na tela, nada parecia estranho. Quem percebeu foi um teste: sem gravidade, a soma das velocidades tem de ficar parada, e ela mudou 25 em onze passos. A cura é `k < valem`, que custou perto de 10% do tempo desse sistema.

## A tentativa que ficou mais lenta

A primeira versão tinha o laço mais natural: `for (j = de; j < ate; ++j)`. O compilador aceitou, usou SIMD, e ficou pior:

| Só o sistema de empurrões, 1 thread | Tempo |
| --- | --- |
| Sem SIMD | 91 a 98 ms |
| SIMD com o laço natural | 105 a 142 ms |
| SIMD com blocos exatos de 8 | 24 a 34 ms |

Cada faixa tem em média umas 13 vizinhas. Com tamanho variável, o compilador precisa preparar o começo, fazer um bloco de 8, tratar os 5 que sobram e juntar as oito somas. E isso três vezes por partícula. O preparo custava mais do que o ganho.

Com blocos exatos, fazemos conta à toa em algumas vagas: 53 vagas por partícula, para 40 candidatas. Mesmo assim, sai muito mais barato.

## O `andar`

O GCC não quis juntar esse laço enquanto ele estava dentro da função anônima do `dividir`, com muitos vetores diferentes. Numa função separada, com três ponteiros, juntou. Dá para perguntar a ele:

```bash
g++ -std=c++23 -O3 -march=x86-64-v3 -fopenmp-simd -fno-math-errno \
  -fno-trapping-math -fopt-info-vec -Isrc -c src/simulacao.cpp -o /dev/null
```

Cada linha com `loop vectorized` é um laço que virou SIMD.

As duas opções `-fno-...` também contam. A primeira dispensa a raiz quadrada de avisar erro em `errno`. A segunda permite calcular valores que serão jogados fora. Não usamos `-ffast-math`, que iria além: ele deixa o compilador supor que não existe `NaN`, e aí o nosso `std::isfinite` deixaria de funcionar.

> [!sim] Um `NaN` contagia
>
> Zero vezes `NaN` é `NaN`. Uma única partícula estragada passaria o estrago às vizinhas, e delas ao mundo todo. Por isso a porta de entrada, `grao`, recusa o que não é número.

> [!nao] Escrever SIMD à mão logo de cara
>
> Existem funções como `_mm256_add_ps`, presas a um tipo de processador. Antes delas, tente dar ao compilador um laço fácil: tamanho fixo, colunas contínuas, nenhum desvio. Só depois meça se ainda falta.

> [!atencao] Nem tudo virou SIMD
>
> O laço dos pilares continua com um `continue` no meio, de uma em uma. São cinco pilares, e quase ninguém encosta neles. O sistema inteiro custa perto de 4,5 ms em uma thread, e o gasto está nos empurrões.
