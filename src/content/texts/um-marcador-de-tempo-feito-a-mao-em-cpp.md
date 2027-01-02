> [!definicao]
>
> Um **marcador de tempo** é um objeto pequeno que liga o cronômetro quando nasce e o desliga quando morre. Posto no começo de um bloco, ele mede o bloco inteiro. É a ideia de [RAII](/conceitos/raii-em-cpp) usada para contar tempo.

> [!analogia] O tíquete do estacionamento
>
> Na entrada, a máquina entrega um **tíquete com a hora**. Na saída, a cancela lê o tíquete e faz a conta. Ninguém precisa lembrar de ligar ou parar um relógio: quem entrou, sai, por qualquer portão, e a hora fica anotada.

```animacao
tiquete-do-estacionamento-cpp
```

## O marcador

```cpp marca.h
#pragma once
#include <chrono>
#include <map>
#include <print>
#include <string>

using Relogio = std::chrono::steady_clock;

struct Conta { double ms = 0; int vezes = 0; };
inline std::map<std::string, Conta> contas;

class Marca {
 public:
  explicit Marca(const char* nome) : nome_(nome), inicio_(Relogio::now()) {}
  ~Marca() {
    std::chrono::duration<double, std::milli> durou = Relogio::now() - inicio_;
    Conta& c = contas[nome_];
    c.ms += durou.count();
    ++c.vezes;
  }
  Marca(const Marca&) = delete;
  Marca& operator=(const Marca&) = delete;

 private:
  const char* nome_;
  Relogio::time_point inicio_;
};

inline void relatorio(int quadros) {
  for (auto& [nome, c] : contas)
    std::println("{:<10} {:6.2f} ms por quadro, {} vez(es)", nome, c.ms / quadros, c.vezes / quadros);
}
```

Copiar o marcador contaria o mesmo tempo duas vezes, por isso a cópia está proibida.

## No jogo

As esperas abaixo fazem o papel do trabalho:

```cpp jogo.cpp
#include <thread>
#include "marca.h"
using namespace std::chrono_literals;

void fisica() {
  Marca m("fisica");
  std::this_thread::sleep_for(3ms);
}

void inimigos(bool pausado) {
  Marca m("inimigos");
  if (pausado) return;                       // a saída pelo meio também é contada
  std::this_thread::sleep_for(5ms);
}

int main() {
  const int quadros = 20;
  for (int i = 0; i < quadros; ++i) {
    Marca m("quadro");
    fisica();
    fisica();
    inimigos(i % 2 == 0);
  }
  relatorio(quadros);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
fisica       6.19 ms por quadro, 2 vez(es)
inimigos     2.56 ms por quadro, 1 vez(es)
quadro       8.75 ms por quadro, 1 vez(es)
```

A física rodou duas vezes por quadro, e a soma das partes dá quase o total. Os inimigos ficaram perto de 2,5 ms por quadro porque em metade deles o jogo estava pausado. Já se vê um defeito da média: ela descreve um quadro que **nunca aconteceu**. O assunto volta em [Travadinhas](/conceitos/travadinhas-a-media-engana-em-cpp).

## Ver na linha do tempo

Em vez de somar, dá para anotar **cada** marca em um arquivo. Existe um formato de texto, o *trace* do Chrome, que visualizadores prontos entendem:

```cpp linha.cpp
#include <chrono>
#include <cstdio>
#include <thread>
using namespace std::chrono_literals;
using Relogio = std::chrono::steady_clock;

const auto comeco = Relogio::now();
FILE* arq = nullptr;
bool primeira = true;

struct Marca {
  const char* nome;
  Relogio::time_point inicio = Relogio::now();
  explicit Marca(const char* n) : nome(n) {}
  ~Marca() {
    auto us = [](auto d) { return std::chrono::duration<double, std::micro>(d).count(); };
    std::fprintf(arq, "%s\n{\"name\":\"%s\",\"ph\":\"X\",\"pid\":1,\"tid\":1,\"ts\":%.0f,\"dur\":%.0f}",
                 primeira ? "[" : ",", nome, us(inicio - comeco), us(Relogio::now() - inicio));
    primeira = false;
  }
};

int main() {
  arq = std::fopen("quadro.json", "w");
  {
    Marca q("quadro");
    { Marca m("fisica"); std::this_thread::sleep_for(3ms); }
    { Marca m("desenho"); std::this_thread::sleep_for(6ms); }
  }
  std::fputs("\n]\n", arq);
  std::fclose(arq);
}
```

```bash
g++ -std=c++23 -O2 linha.cpp -o linha && ./linha && cat quadro.json
```

```text saída
[
{"name":"fisica","ph":"X","pid":1,"tid":1,"ts":33,"dur":3082},
{"name":"desenho","ph":"X","pid":1,"tid":1,"ts":3128,"dur":6072},
{"name":"quadro","ph":"X","pid":1,"tid":1,"ts":33,"dur":9171}
]
```

`ts` é quando começou e `dur` é quanto durou, em milionésimos de segundo. Abra a página `ui.perfetto.dev`, arraste o arquivo, e as caixas aparecem umas dentro das outras: o quadro em cima, a física e o desenho embaixo.

O "quadro" foi gravado por último, porque foi o último a **morrer**. O visualizador usa os horários e arruma a ordem.

## Cuidados

- Dê nome à variável: `Marca m("x");`. Escrevendo `Marca("x");`, o objeto nasce e morre **na mesma linha**, e mede nada.
- Perguntar a hora custa dezenas de nanossegundos. Dentro de um laço de cem mil voltas, a marca pesa mais que o trabalho.
- Com várias [threads](/conceitos/threads-com-jthread-em-cpp), o `map` acima quebra. Cada uma precisa anotar na própria lista.

> [!atencao] O nome precisa durar
>
> O marcador guarda só o endereço do texto. Com nomes entre aspas, tudo bem: eles vivem até o fim do programa. Com um `std::string` montado na hora, o texto pode morrer antes do marcador, e o relatório lê lixo.
