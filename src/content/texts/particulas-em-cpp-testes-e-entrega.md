> [!definicao]
>
> Um **teste por propriedade** não diz qual é a resposta certa. Ele diz uma regra que toda resposta certa obedece. Numa simulação é o que funciona, porque ninguém calcula à mão o lugar de um milhão de partículas.

> [!analogia] As duas contas da rifa
>
> Depois da festa, duas pessoas contam o dinheiro da rifa, **cada uma do seu jeito**: uma por nota, outra por bilhete vendido. Se os totais batem, dá para confiar. Se não batem, alguém errou, e foi descoberto **antes** de ir ao banco.

```animacao
duas-contas-da-rifa-cpp
```

## Os testes

```cpp testes/testes.cpp
#include <cmath>
#include <limits>
#include <print>
#include <random>
#include <source_location>
#include <vector>

#include "../carga/ingenua.hpp"
#include "cena.hpp"
#include "quadro.hpp"

namespace {
int falhas = 0;

void confere(bool certo, const char* o_que, std::source_location onde = std::source_location::current()) {
    if (certo) return;
    ++falhas;
    std::println("FALHOU na linha {}: {}", onde.line(), o_que);
}

Simulacao espalhada(Equipe& equipe, Regras regras, int quantas, float margem) {
    Simulacao mundo(regras, equipe);
    std::mt19937 sorteio(42);
    std::uniform_real_distribution<float> x(margem, regras.largura - margem), y(margem, regras.altura - margem);
    std::uniform_real_distribution<float> v(-50, 50);
    for (int i = 0; i < quantas; ++i) mundo.grao(x(sorteio), y(sorteio), v(sorteio), v(sorteio), 0);
    return mundo;
}

/// O resultado não pode depender de quantas threads trabalharam. Nem no último bit.
void mesma_conta_com_qualquer_numero_de_threads() {
    const auto roda = [](unsigned threads) {
        Equipe equipe(threads);
        Simulacao mundo({}, equipe);
        represa(mundo, 20'000);
        for (int i = 0; i < 200; ++i) mundo.passo();
        const auto x = mundo.graos().coluna<X>();
        const auto id = mundo.graos().coluna<Id>();
        std::vector<float> por_id(x.size());
        for (std::size_t i = 0; i < x.size(); ++i) por_id[id[i]] = x[i];
        return por_id;
    };
    confere(roda(1) == roda(8), "1 e 8 threads deram mundos diferentes");
}

/// A grade é um atalho. Tem que achar as mesmas vizinhas que o caminho longo acha.
void grade_acha_as_mesmas_vizinhas() {
    Equipe equipe(4);
    Simulacao mundo = espalhada(equipe, {.largura = 100, .altura = 60}, 3'000, 0);
    Grade grade(100, 60);
    const auto x = mundo.graos().coluna<X>();
    const auto y = mundo.graos().coluna<Y>();
    const auto ordem = grade.ordenar(x, y, equipe);
    const auto perto = [&](std::size_t a, std::size_t b) {
        return a != b && std::hypot(x[a] - x[b], y[a] - y[b]) < alcance;
    };
    long pela_grade = 0, uma_a_uma = 0;
    for (std::size_t l = 0; l < grade.linhas(); ++l) {
        for (std::size_t c = 0; c < grade.colunas(); ++c) {
            for (auto i = grade.inicio(l * grade.colunas() + c); i < grade.inicio(l * grade.colunas() + c + 1); ++i) {
                for (std::size_t v = l > 0 ? l - 1 : 0; v < std::min(l + 2, grade.linhas()); ++v) {
                    const auto de = grade.inicio(v * grade.colunas() + (c > 0 ? c - 1 : 0));
                    const auto ate = grade.inicio(v * grade.colunas() + std::min(c + 2, grade.colunas()));
                    for (auto j = de; j < ate; ++j) pela_grade += perto(ordem[i], ordem[j]);
                }
            }
        }
    }
    for (std::size_t a = 0; a < x.size(); ++a) {
        for (std::size_t b = 0; b < x.size(); ++b) uma_a_uma += perto(a, b);
    }
    confere(uma_a_uma > 1'000, "o teste quase não tem vizinhas");
    confere(pela_grade == uma_a_uma, "a grade perdeu ou inventou vizinhas");
}

/// A versão ingênua é lenta e fácil de conferir. As duas têm que contar a mesma história.
void ingenua_e_projeto_concordam() {
    Equipe equipe(4);
    const Regras regras{.largura = 300, .altura = 200};
    Simulacao mundo(regras, equipe);
    Ingenua ingenua(regras);
    std::mt19937 sorteio(7);
    std::uniform_real_distribution<float> x(0, 300), y(0, 200);
    for (int i = 0; i < 8'000; ++i) {
        const float px = x(sorteio), py = y(sorteio);
        mundo.grao(px, py, 0, 0, 0);
        ingenua.grao(px, py);
    }
    for (int i = 0; i < 20; ++i) mundo.passo(), ingenua.passo();
    float maior = 0;
    for (std::size_t i = 0; i < 8'000; ++i) {
        const Objeto& o = *ingenua.objetos()[mundo.graos().coluna<Id>()[i]];
        maior = std::max({maior, std::abs(o.x - mundo.graos().coluna<X>()[i]),
                          std::abs(o.y - mundo.graos().coluna<Y>()[i])});
    }
    confere(maior < 0.01F, "as duas versões se afastaram");
}

/// Empurrão tem ida e volta: sem gravidade nem parede, a soma das velocidades não muda.
void empurroes_se_cancelam() {
    Equipe equipe(4);
    Simulacao mundo = espalhada(equipe, {.largura = 200, .altura = 200, .gravidade = 0}, 5'000, 60);
    const auto soma = [&] {
        double s = 0;
        for (const float v : mundo.graos().coluna<VelX>()) s += v;
        return s;
    };
    const double antes = soma();
    for (int i = 0; i < 50; ++i) mundo.passo();
    confere(std::abs(soma() - antes) < 1.0, "apareceu velocidade do nada");
}

void ninguem_sai_do_mundo_e_o_id_acompanha() {
    Equipe equipe(3);
    Simulacao mundo({.largura = 300, .altura = 200}, equipe);
    represa(mundo, 10'000);
    for (int i = 0; i < 300; ++i) mundo.passo();
    const std::size_t sairam = mundo.escoar(0, 150, 190);
    for (int i = 0; i < 100; ++i) mundo.passo();
    confere(sairam > 0, "o ralo não tirou ninguém");
    confere(mundo.graos().tamanho() == 10'000 - sairam, "sumiu partícula sem passar pelo ralo");
    std::vector<int> vistas(10'000);
    for (std::size_t i = 0; i < mundo.graos().tamanho(); ++i) {
        const float x = mundo.graos().coluna<X>()[i], y = mundo.graos().coluna<Y>()[i];
        confere(x >= 0 && x <= 300 && y >= 0 && y <= 200, "partícula fora do mundo");
        confere(++vistas[mundo.graos().coluna<Id>()[i]] == 1, "duas partículas com o mesmo id");
    }
}

template <class F>
bool recusou(F&& f) {
    try {
        f();
    } catch (const std::exception&) {
        return true;
    }
    return false;
}

void falhas_avisam() {
    Equipe equipe(2);
    Simulacao mundo({}, equipe);
    mundo.passo();  // um mundo vazio também anda
    confere(recusou([&] { mundo.grao(std::numeric_limits<float>::quiet_NaN(), 1, 0, 0, 0); }),
            "aceitou uma posição que não é número");
    Quadro quadro(64, 64);
    quadro.desenhar(mundo, equipe);
    confere(recusou([&] { quadro.gravar("/dev/full"); }), "disco cheio passou em silêncio");
}
}  // namespace

int main() {
    mesma_conta_com_qualquer_numero_de_threads();
    grade_acha_as_mesmas_vizinhas();
    ingenua_e_projeto_concordam();
    empurroes_se_cancelam();
    ninguem_sai_do_mundo_e_o_id_acompanha();
    falhas_avisam();
    std::println("{}", falhas == 0 ? "tudo certo" : "há falhas");
    return falhas == 0 ? 0 : 1;
}
```

| Teste | A regra do mundo que ele cobra |
| --- | --- |
| Mesma conta com qualquer número de threads | O resultado não depende de quem chegou primeiro |
| Grade acha as mesmas vizinhas | O atalho concorda com o caminho longo |
| Ingênua e projeto concordam | Duas versões escritas de formas diferentes dão o mesmo mundo |
| Empurrões se cancelam | Movimento não nasce do nada |
| Ninguém sai, e o id acompanha | Toda linha é copiada inteira, sem misturar partículas |
| Falhas avisam | `NaN` e disco cheio não passam calados |

O quarto teste achou o defeito da vizinha contada duas vezes. Na tela, ele era invisível.

O `/dev/full` é um arquivo especial do Linux que responde “disco cheio” a toda gravação. É o jeito mais fácil de testar esse caso sem encher o disco.

Não usamos biblioteca de testes. `std::source_location` conta em que linha a conferência foi chamada, e isso basta para um projeto deste tamanho.

## Rodar com os vigias

Em C++, um erro de memória pode passar meses sem sintoma. O compilador sabe pôr um vigia em cada acesso:

```bash
cmake -S . -B vigia-memoria -DVIGIA=address,undefined
cmake --build vigia-memoria && ctest --test-dir vigia-memoria

cmake -S . -B vigia-threads -DVIGIA=thread
cmake --build vigia-threads && ctest --test-dir vigia-threads
```

```text
1/2 Test #1: testes ...........................   Passed    0.81 sec
2/2 Test #2: argumento_errado .................   Passed    0.00 sec

100% tests passed, 0 tests failed out of 2
```

Essa saída é a da versão sem vigia. Com eles, os dois testes também passam, e o tempo total sobe para 8 segundos com o de memória e 16 com o de threads. São duas pastas separadas porque os dois vigias não funcionam juntos.

## Duas falhas de verdade

**Disco cheio.** Trocamos o primeiro quadro por um atalho para `/dev/full` e rodamos o programa:

```text
erro: não consegui gravar quadros/0000.bmp
```

O código de saída é 1. Sem o `flush` antes da conferência, ele poderia dizer que gravou tudo.

**Argumento torto.** `./build/particulas mil` responde isto, também com código 1:

```text
erro: esperava um número, veio 'mil'
```

## A entrega

```bash
cmake -S . -B entrega -DCMAKE_EXE_LINKER_FLAGS=-static
cmake --build entrega --target particulas
strip entrega/particulas
```

Sai um arquivo de 2,5 MB que leva tudo dentro, até a biblioteca do C++. Rodamos aqui, e o `ldd` confirma: `not a dynamic executable`. Para pôr num contêiner, siga o [Dockerfile para Go, Java e C++](/conceitos/dockerfile-para-go-java-e-cpp). Não montamos essa imagem.

## Antes de usar num jogo

- [ ] Testes rodando com os dois vigias a cada mudança
- [ ] Processador mínimo decidido: AVX2 ou não
- [ ] Número de threads escolhido pela medida, e não pelo total de núcleos
- [ ] Passo fixo separado da velocidade da tela
- [ ] Medida feita com as partículas já misturadas
- [ ] Plano para quando não der tempo: menos partículas, nunca passo maior

## Para ir além

1. **Dois líquidos.** Crie um componente `Peso` e faça o óleo boiar na água. Veja quantos arquivos mudam.
2. **Arrumar menos vezes.** A ordem muda pouco de um passo para o outro. Com quadradinhos um pouco maiores que o alcance, dá para arrumar só a cada quatro passos. Meça o que ganha e o que perde.
3. **Cada par uma vez só.** Pinte as linhas da grade em três cores e processe uma cor por vez, para que duas threads nunca toquem a mesma partícula. Compare com o jeito atual.

> [!nao] Comparar números quebrados com igualdade
>
> O teste das threads usa `==` de propósito, porque a ordem das somas é a mesma. Já entre a versão ingênua e o projeto, a ordem muda e o último algarismo também. Ali a comparação tem folga: a maior distância precisa ficar abaixo de 0,01.

> [!atencao] O que ficou de fora
>
> Não há janela, mouse, terceira dimensão nem placa de vídeo. Outro processador ou outro compilador pode dar um mundo diferente nos últimos algarismos, e com o tempo a diferença cresce. Só testamos com o GCC, no Linux.
