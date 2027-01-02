> [!definicao]
>
> O **render graph** (ou *frame graph*) descreve um quadro como um conjunto de **passes**. Cada passe diz que imagens lê e qual produz. A partir dessas ligações, a engine decide a ordem, pula o que é inútil e reaproveita memória. Você declara, e ela organiza.

> [!analogia] As panelas da feijoada
>
> Para a feijoada de domingo, cada um escreve num papel o que precisa e o que entrega: quem faz a farofa precisa do bacon; quem frita o bacon precisa da frigideira. Lendo os papéis, dona Lia **monta a ordem** sozinha. Descobre que ninguém pediu o arroz-doce e nem acende aquele fogo. E quando a panela do feijão esvazia, ela lava e usa de novo para a couve.

```animacao
panelas-da-feijoada-cpp
```

## Quando isso vira um problema

Um quadro com sombra, cena, brilho e interface tem quatro passes, e a ordem cabe na cabeça. Com quinze, cada opção do menu (sem sombra, com brilho, com desfoque) muda a lista. Aparecem então três defeitos: um passe que lê uma imagem ainda não pintada, um passe que roda para nada e dez imagens do tamanho da tela vivas ao mesmo tempo.

Uma imagem de 1920 × 1080 com 8 bytes por ponto, comum para guardar luz em [HDR](/conceitos/cor-gama-e-hdr), ocupa quase 16 MB. Dez delas são 160 MB.

## O grafo

```cpp grafo.h
#pragma once
#include <algorithm>
#include <functional>
#include <map>
#include <stdexcept>
#include <string>
#include <utility>
#include <vector>

namespace bancada {
struct Passe {
  std::string nome;
  std::vector<std::string> le;
  std::string escreve;
  std::function<void()> executar;
};

class Grafo {
  std::vector<Passe> passes;

  void visitar(const std::string& imagem, std::vector<int>& estado, std::vector<std::size_t>& ordem) const {
    bool alguem = false;
    for (std::size_t i = 0; i < passes.size(); ++i) {
      if (passes[i].escreve != imagem) continue;
      alguem = true;
      if (estado[i] == 2) continue;                              // já está na ordem
      if (estado[i] == 1) throw std::runtime_error("volta sem fim em " + passes[i].nome);
      estado[i] = 1;
      for (const auto& l : passes[i].le) visitar(l, estado, ordem);      // antes, o que ele precisa
      estado[i] = 2;
      ordem.push_back(i);
    }
    if (!alguem) throw std::runtime_error("ninguém produz " + imagem);
  }

public:
  struct Plano { std::vector<std::size_t> ordem; std::map<std::string, int> memoria; int blocos = 0; };

  void incluir(Passe p) { passes.push_back(std::move(p)); }
  const Passe& passe(std::size_t i) const { return passes[i]; }
  std::size_t total() const { return passes.size(); }

  Plano planejar(const std::string& final) const {
    Plano plano;
    std::vector<int> estado(passes.size());
    visitar(final, estado, plano.ordem);                         // parte do fim: o inútil nem aparece

    std::map<std::string, std::size_t> ultimoUso;
    for (std::size_t k = 0; k < plano.ordem.size(); ++k)
      for (const auto& l : passes[plano.ordem[k]].le) ultimoUso[l] = k;
    std::vector<int> livres;
    for (std::size_t k = 0; k < plano.ordem.size(); ++k) {
      const Passe& p = passes[plano.ordem[k]];
      if (livres.empty()) livres.push_back(plano.blocos++);      // não há bloco sobrando: cria um
      plano.memoria[p.escreve] = livres.back();
      livres.pop_back();
      for (const auto& [imagem, uso] : ultimoUso)
        if (uso == k) livres.push_back(plano.memoria[imagem]);   // ninguém mais lê: o bloco volta
    }
    return plano;
  }
};
}
```

A função `visitar` anda **de trás para a frente**. Começa na imagem final e pergunta "quem te produz?", depois "e do que ele precisa?". É a mesma ordenação usada em [Dependências entre tarefas](/conceitos/dependencias-entre-tarefas-em-cpp). Um passe que não leva à imagem final nunca é visitado, e por isso some sem ninguém o desligar.

## Um quadro de verdade

Os passes foram incluídos fora de ordem de propósito:

```cpp quadro.cpp
#include <print>
#include "grafo.h"

using namespace bancada;

int main() {
  Grafo g;
  auto nada = [] {};                                             // aqui iriam as chamadas à placa
  g.incluir({"interface", {"nitida"}, "tela", nada});
  g.incluir({"brilho", {"claros"}, "halo", nada});
  g.incluir({"cena", {"sombra"}, "luz", nada});
  g.incluir({"ver normais", {"luz"}, "depuracao", nada});        // esquecido por alguém
  g.incluir({"sombras", {}, "sombra", nada});
  g.incluir({"separar claros", {"luz"}, "claros", nada});
  g.incluir({"juntar", {"luz", "halo"}, "composta", nada});
  g.incluir({"antisserrilhado", {"composta"}, "nitida", nada});

  const auto plano = g.planejar("tela");
  for (std::size_t i : plano.ordem) {
    const Passe& p = g.passe(i);
    std::string lidas;
    for (const auto& l : p.le) lidas += l + "[" + std::to_string(plano.memoria.at(l)) + "] ";
    std::println("{:<16} lê {:<20} escreve {}[{}]", p.nome, lidas.empty() ? "-" : lidas, p.escreve, plano.memoria.at(p.escreve));
    p.executar();
  }
  std::println("{} de {} passes; {} imagens em {} blocos de memória", plano.ordem.size(), g.total(), plano.memoria.size(), plano.blocos);

  Grafo ruim;
  ruim.incluir({"espelho", {"cena"}, "reflexo", nada});
  ruim.incluir({"cena", {"reflexo"}, "cena", nada});
  try { ruim.planejar("cena"); } catch (const std::exception& e) { std::println("erro: {}", e.what()); }
}
```

```bash
g++ -std=c++23 -Wall -Wextra quadro.cpp -o quadro && ./quadro
```

```text saída
sombras          lê -                    escreve sombra[0]
cena             lê sombra[0]            escreve luz[1]
separar claros   lê luz[1]               escreve claros[0]
brilho           lê claros[0]            escreve halo[2]
juntar           lê luz[1] halo[2]       escreve composta[0]
antisserrilhado  lê composta[0]          escreve nitida[1]
interface        lê nitida[1]            escreve tela[0]
7 de 8 passes; 7 imagens em 3 blocos de memória
erro: volta sem fim em cena
```

O número entre colchetes é o bloco de memória. Acompanhe o bloco 0: ele começa como `sombra`, e quando a cena acaba de ler, vira outra imagem. Sete imagens couberam em menos da metade dos blocos.

O passe "ver normais" não aparece, porque nada que vai para a tela depende dele. E o espelho que reflete a cena que contém o espelho foi recusado **antes** de chegar à placa, com um nome para procurar.

## O que as engines tiram disso

| Ganho | Por quê |
| --- | --- |
| Opções do menu sem `if` espalhado | Não incluiu o passe, o grafo se rearranja |
| Menos memória de vídeo | Imagens que não vivem juntas dividem o bloco |
| Esperas certas em Vulkan e DirectX 12 | O grafo sabe quem escreve antes de quem lê, e põe as barreiras |
| Trabalho em paralelo | Passes sem ligação podem ir para filas diferentes |

A terceira linha é a razão de a técnica ter se espalhado: nessas APIs, [quem programa diz quando esperar](/conceitos/vulkan-por-que-tanto-codigo), e errar uma barreira dá defeito em uma placa e não em outra.

## O que esta versão não faz

- Trata todas as imagens como iguais. De verdade, só divide memória quem tem tamanho e formato compatíveis.
- Recebe um passe com **uma** saída. Passes reais escrevem várias (cor, profundidade).
- Não guarda nada de um quadro para outro. O antisserrilhado temporal, por exemplo, precisa da imagem anterior, que fica fora da reciclagem.
- O `executar` está vazio: o programa planeja, e não pinta. O plano é a parte que dá para conferir sem placa de vídeo.

> [!atencao] Um grafo para quatro passes
>
> Com poucos passes e uma ordem fixa, quatro chamadas em sequência são mais claras e mais curtas que qualquer grafo. Troque quando mudar a ordem começar a dar medo, e não antes.
