> [!definicao]
>
> **Desfazer** é voltar o projeto ao estado anterior à última mudança. **Refazer** é aplicá-la de novo. Para isso, toda mudança passa por um **histórico**, que guarda como **fazer** e como **voltar**. Nenhum painel altera a cena por fora dele.

> [!analogia] O cubo mágico
>
> Você vai girar o cubo para aprender um truque e tem medo de se perder. Então anota cada giro: "direita para cima", "topo para a esquerda". Para voltar, lê a lista **de trás para a frente** e faz cada giro ao contrário. Se voltou três e girou diferente, risca o resto da lista: aquele caminho não existe mais.

```animacao
cubo-magico-cpp
```

## Duas maneiras de guardar

| | Guardar a mudança | Guardar a cena inteira |
| --- | --- | --- |
| Memória | Pouca | Muita, por passo |
| Trabalho | Uma ida e uma volta por tipo de ação | Uma cópia |
| Risco | Esquecer um efeito na volta | Quase nenhum |
| Bom para | Editor grande | Fase pequena, protótipo |

A segunda é subestimada. Uma fase de 200 KB, cinquenta passos: 10 MB. Para um editor pequeno, é a melhor escolha. Aqui fazemos a primeira, que aguenta crescer. A ideia de guardar ações como objetos veio de [State e Command](/conceitos/state-e-command-em-cpp).

## O histórico

```cpp historico.h
#pragma once
#include <functional>
#include <string>
#include <vector>

struct Mudanca {
  std::string nome;                       // aparece no menu: "Desfazer mover porta"
  std::function<void()> ida, volta;
  std::string chave;                      // mudanças seguidas com a mesma chave se fundem
};

class Historico {
  std::vector<Mudanca> lista;
  std::size_t agora = 0;                  // quantas estão aplicadas
  std::size_t salvo = 0;
  bool podeFundir = false;
  static constexpr std::size_t nunca = std::size_t(-1);
  static constexpr std::size_t maximo = 200;
public:
  void fazer(Mudanca m) {
    m.ida();
    if (agora < lista.size()) {           // havia futuro: ele some
      if (salvo != nunca && salvo > agora) salvo = nunca;
      lista.resize(agora);
    }
    if (podeFundir && agora > 0 && !m.chave.empty() && lista.back().chave == m.chave && salvo != agora) {
      lista.back().ida = std::move(m.ida);                 // a volta continua sendo a primeira
      return;
    }
    lista.push_back(std::move(m));
    ++agora;
    podeFundir = true;
    if (lista.size() > maximo) {
      lista.erase(lista.begin());
      --agora;
      salvo = salvo == 0 || salvo == nunca ? nunca : salvo - 1;
    }
  }
  void soltou() { podeFundir = false; }   // o mouse foi solto: o próximo arrasto é outro
  bool desfazer() { soltou(); if (agora == 0) return false; lista[--agora].volta(); return true; }
  bool refazer() { soltou(); if (agora == lista.size()) return false; lista[agora++].ida(); return true; }
  void marcarSalvo() { salvo = agora; soltou(); }
  bool naoSalvo() const { return salvo != agora; }
  std::string proximo() const { return agora ? "Desfazer " + lista[agora - 1].nome : "Nada a desfazer"; }
};
```

Três pontos merecem atenção:

- **Fundir.** Ao arrastar, a posição muda sessenta vezes por segundo. Todas têm a chave `mover:porta`. A volta guardada é a da **primeira**, e a ida, a da **última**.
- **`soltou`.** Sem ele, dois arrastos seguidos da mesma porta virariam um.
- **`salvo`.** O asterisco do título ("cozinha*") é a pergunta `salvo != agora`. Desfazer até o ponto salvo apaga o asterisco, como a pessoa espera.

```cpp editar.cpp
#include <map>
#include <print>
#include "historico.h"

int main() {
  std::map<std::string, int> x{{"porta", 100}, {"mesa", 40}};
  Historico h;

  auto mover = [&](const std::string& qual, int para) {
    int de = x.at(qual);
    h.fazer({"mover " + qual, [&x, qual, para] { x[qual] = para; }, [&x, qual, de] { x[qual] = de; }, "mover:" + qual});
  };
  auto apagar = [&](const std::string& qual) {
    int era = x.at(qual);
    h.fazer({"apagar " + qual, [&x, qual] { x.erase(qual); }, [&x, qual, era] { x[qual] = era; }, ""});
  };
  auto ver = [&](const char* titulo) {
    std::print("{:<24}", titulo);
    for (const auto& [n, v] : x) std::print("{}={} ", n, v);
    std::println("{} | {}", h.naoSalvo() ? "*" : " ", h.proximo());
  };

  ver("começo");
  for (int p = 101; p <= 160; ++p) mover("porta", p);           // um arrasto: 60 mudanças
  h.soltou();
  ver("arrastei a porta");
  h.marcarSalvo();
  apagar("mesa");
  ver("salvei, apaguei a mesa");
  h.desfazer();
  ver("desfiz");
  h.desfazer();
  ver("desfiz de novo");
  h.refazer();
  ver("refiz");
  mover("mesa", 55);
  ver("movi a mesa");
  std::println("refazer agora? {}", h.refazer() ? "sim" : "não há futuro");
}
```

```bash
g++ -std=c++23 -Wall -Wextra editar.cpp -o editar && ./editar
```

```text saída
começo                  mesa=40 porta=100   | Nada a desfazer
arrastei a porta        mesa=40 porta=160 * | Desfazer mover porta
salvei, apaguei a mesa  porta=160 * | Desfazer apagar mesa
desfiz                  mesa=40 porta=160   | Desfazer mover porta
desfiz de novo          mesa=40 porta=100 * | Nada a desfazer
refiz                   mesa=40 porta=160   | Desfazer mover porta
movi a mesa             mesa=55 porta=160 * | Desfazer mover mesa
refazer agora? não há futuro
```

Sessenta mudanças viraram uma: um Ctrl+Z levou a porta de 160 a 100. Ao mover a mesa depois de desfazer, o "apagar mesa" que esperava no futuro foi descartado.

## O que costuma furar

| Furo | Conserto |
| --- | --- |
| A mudança guarda um ponteiro para o objeto | Guarde o número; apagar e restaurar muda o endereço |
| Restaurar um objeto com número novo | Devolva o **mesmo** número, senão as mudanças antigas não o acham |
| Apagar um pai | A volta precisa trazer os filhos e as ligações |
| Um painel muda a cena direto | Toda escrita passa por `fazer`, sem exceção |
| Uma ação que muda vinte objetos | Um grupo: uma entrada, com vinte idas e vinte voltas |

O segundo caso é o mais traiçoeiro. O sintoma é um Ctrl+Z que funciona, e o seguinte não faz nada.

## O que não entra

Seleção, posição da câmera e painéis abertos ficam, em geral, de fora: ninguém quer gastar cinco Ctrl+Z voltando cliques. Alguns editores guardam a seleção **junto** da mudança, para que, ao desfazer, a pessoa veja o que mudou. É um bom meio-termo.

> [!nao] Testar com o acaso
>
> Faça mil ações sorteadas, desfaça todas e compare com o começo. Refaça todas e compare com o fim. Esse teste de dez linhas acha voltas esquecidas que ninguém encontraria à mão.

> [!atencao] Gravar não é desfazível
>
> Ações que mexem em arquivos no disco, como apagar uma textura, não voltam com Ctrl+Z sozinhas. Mova para uma lixeira do projeto em vez de apagar, e a volta passa a ser "trazer da lixeira".
