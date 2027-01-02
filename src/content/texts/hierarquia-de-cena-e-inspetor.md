> [!definicao]
>
> A **hierarquia** é o painel que lista os objetos da cena em **árvore**: a luz é filha do Faísca, que está na cozinha. O **inspetor** é o painel que mostra e edita os **campos** do objeto escolhido. Juntos, são onde se passa a maior parte do tempo em um editor.

> [!analogia] A árvore da família e a ficha
>
> Na parede da avó há uma **árvore genealógica**: quem é filho de quem. Você aponta para a tia Lúcia, e a avó abre a **gaveta** e tira a ficha dela: nascimento, cidade, profissão. A árvore diz onde a pessoa está na família. A ficha diz como ela é. Aponte para outra, e muda só a ficha.

```animacao
arvore-genealogica-cpp
```

## Os dados

Uma lista de objetos, cada um com o número do pai. Os campos se apresentam por uma etiqueta, como em [Reflexão em C++](/conceitos/reflexao-em-cpp):

```cpp cena.h
#pragma once
#include <algorithm>
#include <string>
#include <tuple>
#include <vector>

template <class D, class T> struct Campo { const char* nome; T D::*membro; float minimo = 0, maximo = 0; };

struct Objeto {
  int id = 0, pai = 0;                                // pai 0: raiz da cena
  std::string nome;
  float x = 0, y = 0;
  int vida = 1;
  bool visivel = true;
  static constexpr auto campos() {
    return std::tuple{Campo{"x", &Objeto::x, 0.0f, 640.0f}, Campo{"y", &Objeto::y, 0.0f, 360.0f},
                      Campo{"vida", &Objeto::vida, 0.0f, 10.0f}, Campo{"visivel", &Objeto::visivel}};
  }
};

struct Cena {
  std::vector<Objeto> objetos;
  int selecionado = 0;                                // a conversa entre os dois painéis

  Objeto* achar(int id) {
    auto it = std::ranges::find(objetos, id, &Objeto::id);
    return it == objetos.end() ? nullptr : &*it;
  }
  bool temFilhos(int id) const { return std::ranges::contains(objetos, id, &Objeto::pai); }

  bool mudarPai(int id, int novoPai) {                // sobe do novo pai até a raiz
    for (int p = novoPai; p != 0;) {
      if (p == id) return false;                      // ele é meu neto: daria uma volta
      Objeto* o = achar(p);
      if (!o) return false;
      p = o->pai;
    }
    if (Objeto* o = achar(id)) { o->pai = novoPai; return true; }
    return false;
  }
};
```

## Os dois painéis

```cpp paineis.h
#pragma once
#include <type_traits>
#include "cena.h"
#include "imgui.h"

struct Pedido { int id = 0, pai = -1; };              // o que fazer depois de desenhar

inline void desenharNo(Cena& c, const Objeto& o, Pedido& pedido) {
  ImGuiTreeNodeFlags como = ImGuiTreeNodeFlags_DefaultOpen | ImGuiTreeNodeFlags_OpenOnArrow;
  if (!c.temFilhos(o.id)) como |= ImGuiTreeNodeFlags_Leaf;
  if (c.selecionado == o.id) como |= ImGuiTreeNodeFlags_Selected;

  bool aberto = ImGui::TreeNodeEx(reinterpret_cast<void*>(std::intptr_t(o.id)), como, "%s%s",
                                  o.nome.c_str(), c.selecionado == o.id ? "  <--" : "");
  if (ImGui::IsItemClicked()) c.selecionado = o.id;
  if (ImGui::BeginDragDropSource()) {                 // pegar este objeto
    ImGui::SetDragDropPayload("objeto", &o.id, sizeof o.id);
    ImGui::TextUnformatted(o.nome.c_str());
    ImGui::EndDragDropSource();
  }
  if (ImGui::BeginDragDropTarget()) {                 // soltar outro em cima deste
    if (auto* p = ImGui::AcceptDragDropPayload("objeto")) pedido = {*static_cast<const int*>(p->Data), o.id};
    ImGui::EndDragDropTarget();
  }
  if (!aberto) return;
  for (const Objeto& filho : c.objetos) if (filho.pai == o.id) desenharNo(c, filho, pedido);
  ImGui::TreePop();
}

inline void hierarquia(Cena& c) {
  Pedido pedido;
  for (const Objeto& o : c.objetos) if (o.pai == 0) desenharNo(c, o, pedido);
  if (pedido.pai >= 0) c.mudarPai(pedido.id, pedido.pai);      // só agora mexe na lista
}

template <class T> bool inspecionar(T& o) {           // serve para qualquer tipo com campos()
  bool mudou = false;
  std::apply([&](auto... campo) {
    auto um = [&](auto k) {
      auto& v = o.*(k.membro);
      using V = std::remove_reference_t<decltype(v)>;
      if constexpr (std::is_same_v<V, bool>) mudou |= ImGui::Checkbox(k.nome, &v);
      else if constexpr (std::is_same_v<V, int>) mudou |= ImGui::SliderInt(k.nome, &v, int(k.minimo), int(k.maximo));
      else if constexpr (std::is_same_v<V, float>) mudou |= ImGui::DragFloat(k.nome, &v, 1, k.minimo, k.maximo, "%.1f");
    };
    (um(campo), ...);
  }, T::campos());
  return mudou;
}

inline bool inspetor(Cena& c) {
  Objeto* o = c.achar(c.selecionado);
  if (!o) { ImGui::TextDisabled("nada escolhido"); return false; }
  ImGui::SeparatorText(o->nome.c_str());
  return inspecionar(*o);
}
```

O mais importante é o que **não** há: nenhum painel conhece o outro. A hierarquia escreve em `selecionado`, e o inspetor lê. Amanhã a visão 3D também escreve ali, e tudo continua de acordo.

O `Pedido` evita mudar a árvore no meio do próprio desenho, cuidado que vimos em [Interface com Dear ImGui](/conceitos/interface-com-dear-imgui).

## Ver funcionando

Um teste sem janela, que pede ao ImGui os painéis em texto:

```cpp teste.cpp
#include <cstdio>
#include <print>
#include "imgui_impl_null.h"
#include "paineis.h"

int main() {
  ImGui::CreateContext();
  ImGui_ImplNull_Init();
  ImGui::GetIO().IniFilename = nullptr;
  Cena c{{{1, 0, "cozinha"}, {2, 1, "Faisca", 120, 300, 3}, {3, 2, "antena"}, {4, 3, "luz", 0, -24}, {5, 1, "porta", 600, 280}}};

  auto mostrar = [&](bool comFicha) {
    ImGui_ImplNull_NewFrame();
    ImGui::NewFrame();
    ImGui::Begin("Editor");
    ImGui::LogToTTY();
    hierarquia(c);
    if (comFicha) inspetor(c);
    ImGui::LogFinish();
    std::puts("");
    std::fflush(stdout);
    ImGui::End();
    ImGui::Render();
  };
  c.selecionado = 2;
  mostrar(true);
  std::println("luz passa a ser da porta: {}", c.mudarPai(4, 5));
  std::println("Faisca dentro da antena dele: {}", c.mudarPai(2, 3));
  std::fflush(stdout);
  mostrar(false);
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste -limgui && ./teste
```

```text saída
> cozinha
    > Faisca  <--
        > antena
            > luz
    > porta
--- Faisca
{ 120.0 } x
{ 300.0 } y
{ 3 } vida
[x] visivel

luz passa a ser da porta: true
Faisca dentro da antena dele: false
> cozinha
    > Faisca  <--
        > antena
    > porta
        > luz
```

O inspetor escolheu a peça de cada campo sozinho. Criar um componente novo, com a sua `campos()`, já lhe dá um painel.

O segundo pedido foi recusado. Sem essa conferência, o Faísca seria filho da antena, que é filha do Faísca, e o desenho da árvore nunca terminaria.

## Detalhes que fazem diferença

| Situação | O que se espera |
| --- | --- |
| Trocar o pai | O objeto fica no mesmo lugar **do mundo**: recalcule a posição local, como em [Hierarquia de transformações](/conceitos/hierarquia-de-transformacoes-em-jogos) |
| Apagar um pai | Apagar os filhos junto, com um desfazer que traz todos de volta |
| Dois escolhidos | O inspetor mostra os campos comuns; valores diferentes aparecem como um traço |
| Mudou um valor | Passa pelo [desfazer](/conceitos/desfazer-e-refazer-em-jogos) |

> [!atencao] Guardar o ponteiro do escolhido
>
> Um `Objeto*` guardado entre quadros aponta para o lugar errado assim que o `vector` cresce ou alguém apaga um objeto. Guarde o **número**, e procure a cada quadro.
