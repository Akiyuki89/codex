> [!definicao]
>
> Uma **tabela de componentes** guarda um vetor para cada tipo de dado. O nome conhecido é **SoA**, do inglês “estrutura de vetores”. O contrário, um vetor de objetos completos, é o **AoS**.

> [!analogia] As cestas de café da manhã
>
> Você precisa de mil caixas de leite. Se a loja só tem **cestas prontas**, com leite, pão, geleia e fruta, vai carregar mil cestas para usar um item de cada. Se há uma **prateleira só de leite**, você enche o carrinho numa parada.

```animacao
cestas-de-cafe-cpp
```

## O que o processador carrega

O processador não busca um número na memória. Ele busca um pedaço de **64 bytes**, chamado **linha de cache**, e guarda perto de si. Se o próximo número já veio junto, sai quase de graça. Se não veio, o processador espera, e nesse tempo faria centenas de contas.

| O sistema quer | Num pedaço de 64 bytes vêm |
| --- | --- |
| Os X, com objetos de 40 bytes | 1 ou 2 X, misturados com o que não interessa |
| Os X, em coluna | 16 X, um atrás do outro |

## A tabela

```cpp src/tabela.hpp
#pragma once
#include <concepts>
#include <cstddef>
#include <cstdint>
#include <span>
#include <tuple>
#include <utility>
#include <vector>

#include "equipe.hpp"

/// Uma tabela do ECS: cada linha é uma entidade, cada coluna é um componente.
/// Cada coluna é um vetor só dela, então quem quer X não carrega a cor junto.
template <class... Componentes>
class Tabela {
public:
    /// Linhas a mais no fim de cada coluna. Quem lê em blocos de 8 pode passar da última.
    static constexpr std::size_t folga = 8;

    std::size_t tamanho() const { return tamanho_; }

    void criar(typename Componentes::tipo... valores) {
        ((vetor<Componentes>().resize(tamanho_ + 1 + folga),
          vetor<Componentes>()[tamanho_] = valores),
         ...);
        ++tamanho_;
    }

    /// A última linha ocupa o lugar da que saiu. A ordem muda, e ninguém precisa andar.
    void remover(std::size_t linha) {
        --tamanho_;
        ((vetor<Componentes>()[linha] = vetor<Componentes>()[tamanho_]), ...);
    }

    template <class C>
    std::span<typename C::tipo> coluna() {
        return {vetor<C>().data(), tamanho_};
    }

    template <class C>
    std::span<const typename C::tipo> coluna() const {
        return {std::get<qual<C>>(colunas_).data(), tamanho_};
    }

    /// Põe as linhas na ordem pedida: a nova linha i é a antiga ordem[i].
    void reordenar(std::span<const std::uint32_t> ordem, Equipe& equipe) {
        (reordenar_coluna<Componentes>(ordem, equipe), ...);
    }

private:
    /// A posição de C na lista de componentes, descoberta durante a compilação.
    template <class C>
    static constexpr std::size_t qual = [] {
        std::size_t posicao = 0;
        static_cast<void>(((std::same_as<C, Componentes> ? false : (++posicao, true)) && ...));
        return posicao;
    }();

    template <class C>
    std::vector<typename C::tipo>& vetor() {
        return std::get<qual<C>>(colunas_);
    }

    template <class C>
    void reordenar_coluna(std::span<const std::uint32_t> ordem, Equipe& equipe) {
        auto& atual = vetor<C>();
        auto& nova = std::get<qual<C>>(rascunho_);
        nova.resize(atual.size());
        equipe.dividir(tamanho_, 16'384, [&](std::size_t inicio, std::size_t fim) {
            for (std::size_t i = inicio; i < fim; ++i) nova[i] = atual[ordem[i]];
        });
        std::swap(atual, nova);
    }

    std::size_t tamanho_ = 0;
    std::tuple<std::vector<typename Componentes::tipo>...> colunas_, rascunho_;
};
```

Os três pontos em `class... Componentes` querem dizer “quantos tipos você quiser”. É por isso que a mesma classe serve aos grãos, com seis colunas, e aos pilares, com três.

### Como ler as partes estranhas

- `std::tuple<std::vector<...>...>` é a lista de colunas. `colunas_` são as de verdade, e `rascunho_` é um segundo jogo, usado na arrumação.
- `(faz_algo<Componentes>(), ...)` repete `faz_algo` para cada componente. O compilador escreve as seis linhas por você.
- `qual<C>` conta quantos componentes vêm antes de `C`. Essa conta acontece **na compilação**: no programa pronto, `coluna<X>()` já é o endereço certo.
- `std::span` é uma janela para os dados: um endereço e um tamanho. Não copia nada.

Pedir uma coluna que não existe, como `pilares.coluna<VelX>()`, nem compila.

## Apagar sem empurrar a fila

`std::vector::erase` no meio desloca todos os que vêm depois. Com um milhão de linhas, tirar mil vira um bilhão de cópias. O `remover` faz diferente:

**Tirar a linha 2 de uma tabela com 6**

```fluxo
A última linha, a 5, é copiada para o lugar da 2
O tamanho cai para 5
Ninguém mais se mexe
```

O preço é perder a ordem. Para nós é barato, porque a grade arruma tudo de novo no passo seguinte. E a linha 37 de agora pode ser outra partícula depois. Por isso existe a coluna `Id`: ela é o nome que não muda.

## Arrumar com um segundo jogo de colunas

`reordenar` recebe uma lista: “a nova linha 0 é a antiga 812, a nova linha 1 é a antiga 40…”. Ela copia para o rascunho e depois troca os dois vetores de lugar com `std::swap`, que só troca endereços. Como ninguém lê o que o outro escreve, várias threads copiam ao mesmo tempo.

O custo é guardar tudo em dobro. São 21 bytes por partícula, 42 com o rascunho. Para um milhão, 42 MB.

## A folga no fim

Cada coluna tem 8 linhas a mais do que o necessário. O sistema de empurrões lê sempre blocos de 8, e o último bloco pode passar do fim. Ler depois do fim de um vetor é comportamento indefinido em C++: pode dar lixo, pode derrubar o programa. Com a folga, a leitura continua dentro da nossa memória, e o sistema ignora o que sobrou.

> [!sim] Ponteiro guardado vira armadilha
>
> `coluna<X>()` devolve um endereço que vale **até a próxima mudança**. Depois de `criar` ou `reordenar`, o vetor pode estar em outro lugar. Peça a coluna de novo no começo de cada sistema, como o código faz.

> [!nao] Achar que coluna é sempre melhor
>
> Se o sistema usa todos os dados de poucas linhas sorteadas, o objeto inteiro ganha: tudo vem junto num pedaço só. Coluna ganha quando se varre **muitas linhas** e se usa **poucos dados** de cada uma.

> [!atencao] Sem conferência de limites
>
> `coluna<X>()[i]` não confere se `i` existe, porque a conferência custaria em bilhões de acessos. Quem cobre isso são os testes com o vigia de memória ligado.
