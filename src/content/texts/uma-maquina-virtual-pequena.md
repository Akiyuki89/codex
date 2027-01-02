> [!definicao]
>
> Uma **máquina virtual** (VM), neste sentido, é um programa que **executa ordens numeradas**. Cada ordem é um número pequeno, o **opcode**: 1 é "ponha um valor", 2 é "some". Uma lista delas é o **bytecode**. É assim que Lua, Python e os Blueprints funcionam por dentro.

> [!analogia] A pilha de bandejas
>
> No refeitório, o ajudante segue uma lista: "ponha o 3, ponha o 4, **some**". Ele escreve cada número em uma bandeja e empilha. Quando a ordem é somar, tira **as duas de cima**, faz a conta e devolve uma com o resultado. Ele não sabe para que serve a conta. Só segue a lista.

```animacao
pilha-de-bandejas-cpp
```

## Da conta à lista de ordens

A regra de dano do Faísca é `(força - defesa) * 2`, com mínimo de 1. Em uma máquina de pilha, os valores vêm **antes** da operação:

| Ordem | Pilha depois (força 12, defesa 5) |
| --- | --- |
| LER força | 12 |
| LER defesa | 12, 5 |
| SUBTRAIR | 7 |
| POR 2 | 7, 2 |
| MULTIPLICAR | 14 |
| POR 1 | 14, 1 |
| MAIOR | 14 |
| FIM | resposta: 14 |

Não há parênteses. A ordem da lista já diz o que vem primeiro.

## A máquina

```cpp vm.h
#pragma once
#include <algorithm>
#include <array>
#include <cstdint>
#include <expected>
#include <span>
#include <string>
#include <vector>

enum class Op : std::uint8_t { fim, por, ler, guardar, somar, subtrair, multiplicar, maior, menor_que, pular, pular_se_zero };

using Codigo = std::vector<std::int32_t>;                      // ordem, argumento, ordem, ordem...
constexpr bool temArgumento(Op o) { return o == Op::por || o == Op::ler || o == Op::guardar || o == Op::pular || o == Op::pular_se_zero; }

// Executa e devolve o topo da pilha. "vars" são as variáveis que o jogo empresta.
inline std::expected<int, std::string> rodar(const Codigo& c, std::span<int> vars, int limite = 10'000) {
  std::array<int, 32> pilha{};
  std::size_t topo = 0, pc = 0;                                // pc: em que ponto da lista estou
  bool ruim = false;
  auto por = [&](int v) { if (topo == pilha.size()) ruim = true; else pilha[topo++] = v; };
  auto tirar = [&] { if (topo == 0) { ruim = true; return 0; } return pilha[--topo]; };

  while (limite-- > 0) {
    if (pc >= c.size()) return std::unexpected("a lista acabou sem FIM");
    Op op = Op(c[pc++]);
    int arg = 0;
    if (temArgumento(op)) { if (pc >= c.size()) return std::unexpected("ordem sem argumento"); arg = c[pc++]; }
    switch (op) {
      case Op::fim: { int r = tirar(); if (ruim) return std::unexpected("pilha vazia"); return r; }
      case Op::por: por(arg); break;
      case Op::ler: case Op::guardar:
        if (arg < 0 || std::size_t(arg) >= vars.size()) return std::unexpected("variável que não existe");
        if (op == Op::ler) por(vars[std::size_t(arg)]); else vars[std::size_t(arg)] = tirar();
        break;
      case Op::somar: { int b = tirar(), a = tirar(); por(int(unsigned(a) + unsigned(b))); break; }
      case Op::subtrair: { int b = tirar(), a = tirar(); por(int(unsigned(a) - unsigned(b))); break; }
      case Op::multiplicar: { int b = tirar(), a = tirar(); por(int(unsigned(a) * unsigned(b))); break; }
      case Op::maior: { int b = tirar(), a = tirar(); por(std::max(a, b)); break; }
      case Op::menor_que: { int b = tirar(), a = tirar(); por(a < b); break; }
      case Op::pular: pc = std::size_t(arg); break;
      case Op::pular_se_zero: if (tirar() == 0) pc = std::size_t(arg); break;
      default: return std::unexpected("ordem desconhecida");
    }
    if (ruim) return std::unexpected("pilha vazia ou cheia demais");
  }
  return std::unexpected("passou do limite de passos");
}
```

O coração é pequeno: pega uma ordem, avança o `pc`, faz, repete. `pular` só muda o `pc`, e com ele nascem o "se" e o "enquanto".

Cada acesso é conferido. Um bytecode vindo de um arquivo pode estar estragado ou ser mal-intencionado, e a máquina nunca deve ler fora dos seus lugares. A soma em `unsigned` evita o [estouro](/conceitos/inteiros-tamanhos-e-estouro-em-cpp) de `int`, que em C++ é comportamento indefinido.

## Um tradutor para nomes

Escrever números à mão cansa. Este montador traduz palavras, e `@nome` marca um ponto da lista para onde pular:

```cpp montador.h
#pragma once
#include <map>
#include <sstream>
#include <stdexcept>
#include "vm.h"

inline Codigo montar(const std::string& texto, const std::map<std::string, int>& vars) {
  static const std::map<std::string, Op> ops{{"FIM", Op::fim}, {"POR", Op::por}, {"LER", Op::ler}, {"GUARDAR", Op::guardar},
      {"SOMAR", Op::somar}, {"SUBTRAIR", Op::subtrair}, {"MULTIPLICAR", Op::multiplicar}, {"MAIOR", Op::maior},
      {"MENOR_QUE", Op::menor_que}, {"PULAR", Op::pular}, {"PULAR_SE_ZERO", Op::pular_se_zero}};
  Codigo c;
  std::map<std::string, int> marcas;
  std::vector<std::pair<std::size_t, std::string>> pendentes;   // pulos para marcas ainda não vistas
  std::istringstream s(texto);
  for (std::string p; s >> p;) {
    if (p[0] == '@') { marcas[p] = int(c.size()); continue; }
    auto it = ops.find(p);
    if (it == ops.end()) throw std::runtime_error("não conheço a ordem " + p);
    c.push_back(int(it->second));
    if (!temArgumento(it->second)) continue;
    std::string a;
    s >> a;
    if (a[0] == '@') { pendentes.emplace_back(c.size(), a); c.push_back(0); }
    else if (auto v = vars.find(a); v != vars.end()) c.push_back(v->second);
    else c.push_back(std::stoi(a));
  }
  for (auto& [onde, marca] : pendentes) c[onde] = marcas.at(marca);
  return c;
}
```

```cpp usar.cpp
#include <print>
#include "montador.h"

int main() {
  const std::map<std::string, int> nomes{{"forca", 0}, {"defesa", 1}, {"i", 2}, {"total", 3}};
  auto mostrar = [](const char* t, const std::expected<int, std::string>& r) {
    std::println("{:<12}{}", t, r ? std::to_string(*r) : "erro: " + r.error());
  };
  Codigo dano = montar("LER forca LER defesa SUBTRAIR POR 2 MULTIPLICAR POR 1 MAIOR FIM", nomes);
  std::print("bytecode:");
  for (int n : dano) std::print(" {}", n);
  std::println("");
  int forte[] = {12, 5, 0, 0}, fraco[] = {3, 9, 0, 0};
  mostrar("forte", rodar(dano, forte));
  mostrar("fraco", rodar(dano, fraco));

  Codigo soma = montar(R"(@volta LER i POR 5 MENOR_QUE PULAR_SE_ZERO @sai
      LER i POR 1 SOMAR GUARDAR i  LER total LER i SOMAR GUARDAR total  PULAR @volta
      @sai LER total FIM)", nomes);
  int v[] = {0, 0, 0, 0};
  mostrar("1 a 5", rodar(soma, v));

  mostrar("sem fim", rodar(montar("@a PULAR @a", nomes), v));
  mostrar("pilha", rodar(montar("SOMAR FIM", nomes), v));
  mostrar("estragado", rodar({77, 3}, v));
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra -fsanitize=address,undefined usar.cpp -o usar && ./usar
```

```text saída
bytecode: 2 0 2 1 5 1 2 6 1 1 7 0
forte       14
fraco       1
1 a 5       15
sem fim     erro: passou do limite de passos
pilha       erro: pilha vazia ou cheia demais
estragado   erro: ordem desconhecida
```

A mesma lista de doze números serviu para dois golpes. O laço somou de 1 a 5. Os três programas ruins foram parados pela máquina, com o motivo.

## Para que serve em um jogo

- **Magias e itens** descritos pelos designers, guardados como dados.
- **Regras iguais em todo aparelho**, porque a máquina só usa inteiros. Ajuda no [lockstep](/conceitos/lockstep-deterministico-em-jogos).
- **Cercado de nascença.** Não existe ordem para abrir arquivo, então ninguém abre.

E o limite: aqui não há funções, textos nem listas. Cada uma custa bastante trabalho, mais o compilador que lê uma linguagem de gente. Quando a lista de desejos chegar a três itens, [embuta Lua](/conceitos/embutir-lua-com-sol2). O bytecode dela está em [Bytecode em Lua](/conceitos/bytecode-em-lua).

> [!nao] Pilha ou registradores
>
> A nossa usa uma pilha, como a do Python. A da Lua usa **registradores**: cada ordem diz onde estão os dois valores e onde pôr o resultado. São menos ordens por conta, e cada uma é maior.

> [!atencao] Trocar a ordem do enum
>
> O bytecode gravado em arquivo guarda os **números**. Inserir uma ordem nova no meio do `enum` muda o sentido de todos os arquivos antigos. Acrescente sempre no fim, e grave uma versão junto.
