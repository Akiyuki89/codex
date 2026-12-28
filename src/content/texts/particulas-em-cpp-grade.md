> [!definicao]
>
> Uma **grade espacial** corta o mundo em quadradinhos do tamanho do alcance de uma partícula. Quem pode encostar em você está no seu quadradinho ou nos oito em volta. O resto nem é olhado.

> [!analogia] As camisetas da maratona
>
> Chegaram 400 camisetas misturadas, cada uma com um número. Primeiro alguém separa **por centena**, em caixas. Depois, dentro de cada caixa, põe em ordem. Quem corre junto tem números próximos, e acha as camisetas lado a lado. E duas pessoas podem ajudar: cada uma pega **uma caixa**.

```animacao
camisetas-da-maratona-cpp
```

## A conta que não fecha

Um milhão de partículas, cada uma comparada com todas as outras, dá quase 500 bilhões de pares. Fazendo um bilhão de pares por segundo, **um passo** levaria mais de oito minutos. São 240 passos por segundo simulado.

Com a grade, cada partícula olha em média **40 candidatas** na nossa cena. São 40 milhões de comparações, 12 mil vezes menos.

## A interface

```cpp src/grade.hpp
#pragma once
#include <cstddef>
#include <cstdint>
#include <span>
#include <vector>

#include "componentes.hpp"
#include "equipe.hpp"

/// Até onde uma partícula empurra a outra. É também o lado de cada quadradinho da grade.
inline constexpr float alcance = 2.0F;

/// Divide o mundo em quadradinhos e diz quais partículas estão em cada um.
class Grade {
public:
    Grade(float largura, float altura);

    /// Devolve a ordem que deixa vizinhas no mundo vizinhas na memória.
    std::span<const std::uint32_t> ordenar(std::span<const float> x, std::span<const float> y, Equipe& equipe);

    std::size_t colunas() const { return colunas_; }
    std::size_t linhas() const { return linhas_; }

    /// Depois de ordenar, o quadradinho q guarda as partículas de inicio(q) até inicio(q + 1).
    std::uint32_t inicio(std::size_t quadradinho) const { return inicio_[quadradinho]; }

private:
    std::size_t coluna_de(float x) const;
    std::size_t linha_de(float y) const;

    std::size_t colunas_, linhas_;
    std::vector<std::uint32_t> inicio_, por_linha_, ordem_, contas_;
};
```

O mundo tem 1920 por 1080, e o alcance é 2. A grade fica com 960 colunas e 540 linhas. Ela não guarda listas de partículas. Guarda **onde cada quadradinho começa**, e só. O fim de um é o começo do seguinte.

## Ordenar contando

Um `std::sort` compara pares e é lento para isso. Aqui já sabemos quantos quadradinhos existem, e dá para ordenar **contando**:

**Ordenação por contagem**

```fluxo
Contar quantas partículas há em cada quadradinho
Somar as contagens: o começo de cada um é a soma dos anteriores
Pôr cada partícula na próxima vaga do seu quadradinho
```

```cpp src/grade.cpp
#include "grade.hpp"

#include <algorithm>
#include <cmath>
#include <utility>

Grade::Grade(float largura, float altura)
    : colunas_(static_cast<std::size_t>(std::ceil(largura / alcance))),
      linhas_(static_cast<std::size_t>(std::ceil(altura / alcance))),
      inicio_(colunas_ * linhas_ + 1) {}

std::size_t Grade::coluna_de(float x) const {
    return std::min(static_cast<std::size_t>(std::max(0.0F, x) / alcance), colunas_ - 1);
}

std::size_t Grade::linha_de(float y) const {
    return std::min(static_cast<std::size_t>(std::max(0.0F, y) / alcance), linhas_ - 1);
}

std::span<const std::uint32_t> Grade::ordenar(std::span<const float> x, std::span<const float> y,
                                              Equipe& equipe) {
    const std::size_t total = x.size();
    const std::size_t blocos = 4 * equipe.tamanho();
    const std::size_t por_bloco = total / blocos + 1;
    por_linha_.resize(total);
    ordem_.resize(total);
    contas_.assign(blocos * linhas_, 0);

    // Primeira passada: separa por linha. Cada bloco conta as suas e depois sabe onde escrever.
    equipe.dividir(blocos, 1, [&](std::size_t b, std::size_t) {
        for (std::size_t i = b * por_bloco; i < std::min((b + 1) * por_bloco, total); ++i) {
            ++contas_[b * linhas_ + linha_de(y[i])];
        }
    });
    std::uint32_t soma = 0;
    for (std::size_t l = 0; l < linhas_; ++l) {
        inicio_[l * colunas_] = soma;
        for (std::size_t b = 0; b < blocos; ++b) {
            soma += std::exchange(contas_[b * linhas_ + l], soma);
        }
    }
    inicio_.back() = soma;
    equipe.dividir(blocos, 1, [&](std::size_t b, std::size_t) {
        for (std::size_t i = b * por_bloco; i < std::min((b + 1) * por_bloco, total); ++i) {
            por_linha_[contas_[b * linhas_ + linha_de(y[i])]++] = static_cast<std::uint32_t>(i);
        }
    });

    // Segunda passada: dentro de cada linha, separa por coluna.
    equipe.dividir(linhas_, 8, [&](std::size_t primeira, std::size_t ultima) {
        std::vector<std::uint32_t> lugar(colunas_ + 1);
        for (std::size_t l = primeira; l < ultima; ++l) {
            const std::uint32_t de = inicio_[l * colunas_];
            const std::uint32_t ate = inicio_[(l + 1) * colunas_];
            std::ranges::fill(lugar, 0);
            for (std::uint32_t k = de; k < ate; ++k) ++lugar[coluna_de(x[por_linha_[k]])];
            std::uint32_t proximo = de;
            for (std::size_t c = 0; c < colunas_; ++c) {
                proximo += std::exchange(lugar[c], proximo);
                if (c > 0) inicio_[l * colunas_ + c] = lugar[c];
            }
            for (std::uint32_t k = de; k < ate; ++k) {
                ordem_[lugar[coluna_de(x[por_linha_[k]])]++] = por_linha_[k];
            }
        }
    });
    return ordem_;
}
```

### Primeira passada: por linha

O total é cortado em blocos, quatro por thread. Cada bloco tem **a sua própria linha de contagem**, e ninguém disputa contador.

Depois, uma única thread faz a soma. O laço duplo passa por todos os blocos de uma linha antes de ir para a próxima linha. O resultado é que cada bloco fica com uma faixa só dele em cada monte: o bloco 0 escreve nas primeiras vagas, o bloco 1 nas seguintes. Nenhuma trava é necessária.

`std::exchange(a, b)` põe `b` em `a` e devolve o valor antigo. É a contagem virando posição numa tacada.

### Segunda passada: por coluna

Cada linha do mundo agora é um monte separado. As threads pegam 8 linhas por vez e arrumam por coluna, cada uma no seu canto.

A ordem final depende só das posições. Com 1 ou com 8 threads, a lista sai igual, e o teste cobra isso.

## Por que arrumar a memória também

Poderíamos parar na lista `ordem` e buscar cada vizinha onde ela estiver. Só que duas partículas que se encostam podem estar a megabytes de distância na memória. A cada vizinha, uma espera.

Por isso `passo` chama `reordenar`: três quadradinhos lado a lado no mundo viram **um trecho contínuo** nas colunas. É o que permite ler 8 vizinhas de uma vez no próximo artigo.

| Etapa, 1 milhão de partículas | 1 thread | 8 threads |
| --- | --- | --- |
| Descobrir a ordem | 6 ms | 2,3 ms |
| Copiar as colunas na ordem | 3 a 5 ms | 3,4 ms |

Copiar quase não melhora com mais threads. Ela é só leitura e escrita de memória, e o caminho até a memória é um só para todas.

> [!sim] O que não é número
>
> Um `NaN` convertido em inteiro é comportamento indefinido. Em `std::max(0.0F, x)`, com o zero na frente, o `NaN` perde a comparação e vira 0. Com os argumentos trocados, ele passaria.

> [!nao] Quadradinho menor que o alcance
>
> Parece que quadradinhos menores dão menos candidatas. Mas aí uma vizinha pode estar a **dois** quadradinhos, e a busca nos oito em volta a perde sem avisar. O lado precisa ser igual ao alcance, ou maior.

> [!atencao] Todas no mesmo canto
>
> A grade ajuda quando as partículas se espalham. Se todas caírem no mesmo quadradinho, voltamos a comparar todas com todas. Aqui o empurrão impede isso: na medição, o mais cheio tinha 8.
