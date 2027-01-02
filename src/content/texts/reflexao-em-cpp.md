> [!definicao]
>
> **Reflexão** é a capacidade de um programa **olhar para os próprios tipos**: quais campos tem a `struct Faisca`, como se chamam, de que tipo são. Com isso, um código escrito uma vez serve para qualquer `struct`.

> [!analogia] A etiqueta da camisa
>
> Por dentro da gola há uma etiqueta: "algodão 60%, poliéster 40%, lavar a 30 graus". Quem lava não precisa conhecer a camisa. Lê a etiqueta e sabe o que fazer, com essa e com qualquer outra. Um tipo sem reflexão é uma roupa sem etiqueta: cada lavada vira uma adivinhação.

```animacao
etiqueta-da-camisa-cpp
```

## O trabalho repetido

Um componente do jogo aparece em muitos lugares: na hora de salvar, de abrir, no painel do [editor](/conceitos/hierarquia-de-cena-e-inspetor), no console e na rede. Cada lugar lista os campos à mão. Nasce um campo novo, `escudo`, e alguém esquece um dos cinco. O jogo salva tudo, menos o escudo.

O ideal é escrever a lista **uma vez**.

## A etiqueta feita à mão

Um **ponteiro para membro**, como `&Faisca::vida`, diz "o campo vida de um Faísca qualquer". Juntamos cada um com o nome e guardamos tudo em uma [tupla](/conceitos/tuple-e-pair-em-cpp):

```cpp reflexao.h
#pragma once
#include <string_view>
#include <tuple>

template <class Dono, class Tipo>
struct Campo {
  std::string_view nome;
  Tipo Dono::*membro;
};

// Chama f(nome, valor) para cada campo do objeto.
template <class T, class F>
void paraCada(T& objeto, F f) {
  std::apply([&](auto... c) { (f(c.nome, objeto.*(c.membro)), ...); }, std::remove_const_t<T>::campos());
}
```

O `(f(...), ...)` é uma [fold expression](/conceitos/templates-variadicos-e-fold-expressions-em-cpp): repete a chamada para cada campo. Agora a `struct` ganha a etiqueta:

```cpp faisca.h
#pragma once
#include <string>
#include "reflexao.h"

struct Faisca {
  std::string nome = "Faísca";
  int vida = 3;
  float velocidade = 90;
  bool escudo = false;

  static constexpr auto campos() {
    return std::tuple{Campo{"nome", &Faisca::nome}, Campo{"vida", &Faisca::vida},
                      Campo{"velocidade", &Faisca::velocidade}, Campo{"escudo", &Faisca::escudo}};
  }
};
```

## Um código, qualquer struct

Três funções que nunca ouviram falar do Faísca:

```cpp usar.cpp
#include <print>
#include <sstream>
#include <typeinfo>
#include "faisca.h"

struct Aspirador {
  float alcance = 60;
  int dano = 1;
  static constexpr auto campos() {
    return std::tuple{Campo{"alcance", &Aspirador::alcance}, Campo{"dano", &Aspirador::dano}};
  }
};

template <class T> std::string salvar(const T& o) {
  std::ostringstream s;
  paraCada(o, [&](auto nome, const auto& valor) { s << nome << ' ' << valor << '\n'; });
  return s.str();
}

template <class T> bool mudar(T& o, std::string_view qual, const std::string& texto) {
  bool mudou = false;
  paraCada(o, [&](auto nome, auto& valor) {
    if (nome == qual) { std::istringstream s(texto); mudou = bool(s >> valor); }
  });
  return mudou;
}

template <class T> void painel(const T& o) {
  paraCada(o, [](auto nome, const auto& valor) {
    using V = std::remove_cvref_t<decltype(valor)>;
    const char* peca = std::is_same_v<V, bool> ? "caixinha" : std::is_arithmetic_v<V> ? "régua" : "texto";
    std::println("  {:<11}{:<9} {}", nome, peca, valor);
  });
}

int main() {
  Faisca f;
  std::print("{}", salvar(f));
  std::println("mudar velocidade: {}", mudar(f, "velocidade", "120"));
  std::println("mudar velocidad:  {}", mudar(f, "velocidad", "120"));
  std::println("painel do Faísca:");
  painel(f);
  std::println("painel do Aspirador:");
  painel(Aspirador{});
}
```

```bash
g++ -std=c++23 -Wall -Wextra usar.cpp -o usar && ./usar
```

```text saída
nome Faísca
vida 3
velocidade 90
escudo 0
mudar velocidade: true
mudar velocidad:  false
painel do Faísca:
  nome       texto     Faísca
  vida       régua     3
  velocidade régua     120
  escudo     caixinha  false
painel do Aspirador:
  alcance    régua     60
  dano       régua     1
```

O painel escolheu a peça certa para cada tipo: caixinha para `bool`, régua para número. Um componente novo ganha save, console e painel só por ter a etiqueta.

Tudo isso é resolvido na compilação. Em tempo de jogo, não há busca por nome, a não ser em `mudar`, que recebe o nome digitado.

## E se alguém esquecer um campo?

A lista ainda é escrita à mão, e um campo novo pode ficar de fora. Uma rede de proteção barata é conferir o tamanho:

```cpp
static_assert(sizeof(Aspirador) == 8, "mudou a struct? confira campos()");
```

Acrescentar um `int` muda o tamanho, a compilação para, e a mensagem diz onde olhar.

## No C++26, a linguagem responde

O C++26, com publicação oficial pendente em janeiro de 2027, inclui reflexão. O operador `^^` pede a descrição de um tipo, e `[: :]` faz o caminho de volta, da descrição para o código:

```cpp
#include <meta>

template <class T>
void mostrar(const T& o) {
  constexpr auto ctx = std::meta::access_context::current();
  template for (constexpr auto m :
                std::define_static_array(std::meta::nonstatic_data_members_of(^^T, ctx)))
    std::println("{} = {}", std::meta::identifier_of(m), o.[:m:]);
}
```

Nenhuma lista, nenhum macro: o compilador conhece os campos. Este trecho não foi executado aqui, porque o GCC 15 não tem o recurso. O GCC 16 tem, com `-std=c++26 -freflection`. Antes de usar em um projeto, confira se todos os compiladores da equipe aceitam.

## Como os outros resolvem

| Caminho | Exemplo | Custo |
| --- | --- | --- |
| Lista escrita à mão | Este artigo | Uma linha por campo |
| Macro | `NLOHMANN_DEFINE_TYPE_...`, em [JSON](/conceitos/json-e-formatos-binarios) | Mensagens de erro confusas |
| Ferramenta que lê o código | `UPROPERTY()` na Unreal | Um passo a mais na compilação |
| A linguagem | C++26 | Compilador novo |

Em C#, a reflexão existe desde o começo e funciona com o programa rodando. É por isso que a Unity mostra qualquer campo público no painel sem ajuda sua.

> [!atencao] Nome de campo vira contrato
>
> Com reflexão, o nome `vida` vai parar no save. Renomear para `energia` no código quebra os saves antigos. Guarde o nome antigo na etiqueta ou escreva um degrau em [Versões do save](/conceitos/versoes-do-arquivo-de-save).
