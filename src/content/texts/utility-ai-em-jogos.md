> [!definicao]
>
> **Utility AI** (IA por utilidade) decide **dando notas**. Para cada ação, o inimigo calcula quanto ela vale agora, em um número de 0 a 1. Depois faz a de maior nota. Não há ordem fixa de prioridade: ela muda com a situação.

> [!analogia] Três panelas no fogo
>
> O arroz, o molho e o feijão estão no fogo ao mesmo tempo. Quem cozinha não mexe sempre no arroz primeiro. Mexe na panela que está **mais perto de queimar**. O molho borbulhou, vai para ele. Resolveu, a urgência dele cai, e outra panela passa à frente. A cada olhada, a conta é refeita.

```animacao
tres-panelas-no-fogo-cpp
```

## De um número do jogo para uma vontade

"Bateria em 30%" ainda não diz quanto o aspirador **quer** recarregar. Quem faz essa tradução é uma **curva**: entra a situação, sai a vontade.

| Curva | Com a bateria caindo | Serve para |
| --- | --- | --- |
| Reta | A vontade sobe por igual | Ponto de partida |
| Quadrada | Quase nada no começo, dispara no fim | Urgências: bateria, vida, fome |
| Degrau suave | Muda depressa em volta de um ponto | "Perto" e "longe" |

```cpp utilidade.h
#pragma once
#include <algorithm>
#include <cmath>
#include <functional>
#include <string>
#include <vector>

struct Situacao { float bateria, distancia, sujeira; };    // bateria e sujeira de 0 a 1

inline float urgencia(float falta) { return falta * falta; }                       // dispara no fim
inline float perto(float d, float meio) { return 1 / (1 + std::exp((d - meio) * 1.5f)); }  // degrau suave

struct Acao {
  std::string nome;
  std::vector<std::function<float(const Situacao&)>> vontades;

  float nota(const Situacao& s) const {
    float n = 1;
    for (auto& v : vontades) n *= std::clamp(v(s), 0.0f, 1.0f);
    return n;
  }
};
```

As vontades de uma ação se **multiplicam**. Perseguir depende de o Faísca estar perto **e** de haver bateria. Se uma das duas é zero, a nota é zero, e a outra não a salva. Com soma, um aspirador sem carga ainda tentaria correr.

```cpp main.cpp
#include <print>
#include "utilidade.h"

int main() {
  const std::vector<Acao> acoes{
      {"perseguir", {[](auto& s) { return perto(s.distancia, 5); }, [](auto& s) { return s.bateria * 2; }}},
      {"recarregar", {[](auto& s) { return urgencia(1 - s.bateria); }}},
      {"limpar", {[](auto& s) { return s.sujeira * 0.6f; }, [](auto& s) { return s.bateria * 2; }}},
      {"patrulhar", {[](auto&) { return 0.15f; }}},          // vontade fixa: o que fazer sem nada melhor
  };
  struct { const char* caso; Situacao s; } casos[]{
      {"tudo calmo", {0.9f, 20, 0.1f}},   {"chão sujo", {0.8f, 20, 0.9f}},
      {"Faísca perto", {0.8f, 2, 0.9f}},  {"perto, pouca carga", {0.15f, 2, 0.9f}},
      {"perto, carga média", {0.4f, 4, 0.2f}}};

  std::print("{:<20}", "");
  for (auto& a : acoes) std::print("{:>11}", a.nome);
  std::println("   escolha");
  for (auto& [caso, s] : casos) {
    std::print("{:<20}", caso);
    for (auto& a : acoes) std::print("{:>11.2f}", a.nota(s));
    auto melhor = std::ranges::max_element(acoes, {}, [&](const Acao& a) { return a.nota(s); });
    std::println("   {}", melhor->nome);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
                      perseguir recarregar     limpar  patrulhar   escolha
tudo calmo                 0.00       0.01       0.06       0.15   patrulhar
chão sujo                  0.00       0.04       0.54       0.15   limpar
Faísca perto               0.99       0.04       0.54       0.15   perseguir
perto, pouca carga         0.30       0.72       0.16       0.15   recarregar
perto, carga média         0.65       0.36       0.10       0.15   perseguir
```

Compare as linhas "Faísca perto" e "perto, pouca carga". A distância é a mesma. O que mudou foi a bateria, e a decisão mudou junto. Com uma árvore de prioridade fixa, você teria de escrever essa exceção.

Patrulhar tem nota fixa e baixa. É a ação padrão: ganha quando nenhuma outra passa de 0,15.

## O indeciso

Duas notas quase iguais, 0,50 e 0,51, trocam de lugar a cada instante, e o inimigo fica parado no meio. Dois remédios:

- **Compromisso**: some um bônus, como 0,1, à nota da ação em andamento. Outra precisa ganhar **com folga**.
- **Decidir menos vezes**: duas a cinco vezes por segundo atendem quase todo jogo.

É a mesma ideia dos dois limites nas [máquinas de estados](/conceitos/maquinas-de-estados-finitos).

## Menos previsível

Sempre a maior nota dá um inimigo certeiro e repetitivo. Uma variação comum é **sortear entre as três melhores**, com chance proporcional à nota. Uma ação de 0,8 sai mais que a de 0,4, que também aparece. Deixe de fora as notas muito baixas, ou o inimigo fará uma tolice de vez em quando.

## Ajustar é o trabalho

As notas não saem certas de primeira. Três hábitos ajudam:

1. Mostre a tabela de notas **na tela**, em cima do inimigo. Sem ela, você ajusta no escuro. Veja [Depurar a IA com desenho na tela](/conceitos/depurar-a-ia-com-desenho-na-tela).
2. Guarde as curvas em arquivo, para mudar sem compilar.
3. Mexa em **uma** curva por vez.

| | Árvore | Utility AI |
| --- | --- | --- |
| Prioridade | Fixa, pela ordem dos galhos | Muda com a situação |
| Ler e prever | Fica visível no desenho | Exige olhar as notas |
| Bom para | Sequências de passos | Escolher entre muitas opções |

Dá para juntar: a utilidade escolhe **o que** fazer e uma árvore pequena cuida de **como**.

> [!nao] Muitas vontades empurram para baixo
>
> Cinco vontades de 0,9 multiplicadas dão 0,59. Uma ação com muitos critérios perde de uma com poucos, mesmo sendo boa em tudo. Compense, ou use a média geométrica, que é a raiz de ordem cinco desse produto.

> [!atencao] Notas em escalas diferentes
>
> Se uma vontade vai de 0 a 1 e outra de 0 a 100, a segunda manda em tudo. Todas as curvas devolvem de 0 a 1, e o `clamp` garante.
