> [!definicao]
>
> O **núcleo** (*core*) é o módulo de baixo da engine. Ele oferece três serviços que todo o resto usa: o **registro** de mensagens, a **memória** temporária de cada quadro e o **relógio**. Ele não depende de nenhum outro módulo.

> [!analogia] A obra antes das paredes
>
> Em uma casa nova, antes do reboco, passam os **canos, os fios e o esgoto**. Ninguém visita a casa para admirar um cano. Mas a cozinha, o banheiro e a lavanderia só funcionam porque a água já chega ali. E quem esquece de passar o cano quebra a parede depois.

```animacao
obra-antes-das-paredes-cpp
```

## O registro

O assunto inteiro está em [Logs em uma engine](/conceitos/logs-em-uma-engine). O núcleo precisa da versão curta: gravidade, **canal** (qual módulo falou) e número do quadro. Para onde a linha vai é decidido de fora:

```cpp log.h
#pragma once
#include <format>
#include <functional>
#include <string>
#include <utility>
#include <vector>

namespace bancada {
enum class Nivel { Detalhe, Info, Aviso, Erro };

class Log {
  std::vector<std::function<void(Nivel, const std::string&)>> destinos;    // tela, arquivo, editor...
public:
  Nivel minimo = Nivel::Info;
  long quadro = 0;
  void ligar(std::function<void(Nivel, const std::string&)> d) { destinos.push_back(std::move(d)); }

  template <class... A>
  void diz(Nivel n, const char* canal, std::format_string<A...> f, A&&... a) {
    if (n < minimo) return;                                                // nem monta o texto
    const char letra = "dIAE"[int(n)];
    const std::string linha = std::format("{} q{:<4} {:<8} {}", letra, quadro, canal, std::format(f, std::forward<A>(a)...));
    for (auto& d : destinos) d(n, linha);
  }
};
}
```

## A memória do quadro

Durante um quadro, a engine monta muitas listas que morrem no fim dele: quem aparece na tela, quem bateu em quem. Pedir e devolver cada uma ao sistema custa tempo, como você viu em [Evitar alocações no quadro](/conceitos/evitar-alocacoes-no-quadro-em-cpp).

A [arena](/conceitos/alocadores-arena-pool-e-stack-em-cpp) é um bloco grande e um marcador. Cada pedido empurra o marcador. No fim do quadro, ele volta ao zero:

```cpp arena.h
#pragma once
#include <algorithm>
#include <cstddef>
#include <memory_resource>
#include <vector>

namespace bancada {
class ArenaDoQuadro : public std::pmr::memory_resource {
  std::vector<std::byte> bloco;
  std::size_t usado = 0, pico = 0, fora = 0;

  void* do_allocate(std::size_t n, std::size_t alinhar) override {
    void* p = bloco.data() + usado;
    std::size_t sobra = bloco.size() - usado;
    if (!std::align(alinhar, n, p, sobra)) {                  // não coube: pede ao sistema e anota
      ++fora;
      return std::pmr::new_delete_resource()->allocate(n, alinhar);
    }
    usado = std::size_t(static_cast<std::byte*>(p) - bloco.data()) + n;
    pico = std::max(pico, usado);
    return p;
  }
  void do_deallocate(void* p, std::size_t n, std::size_t alinhar) override {
    const auto* b = static_cast<std::byte*>(p);
    if (b < bloco.data() || b >= bloco.data() + bloco.size()) std::pmr::new_delete_resource()->deallocate(p, n, alinhar);
  }                                                           // o que é da arena só volta em recolher()
  bool do_is_equal(const memory_resource& o) const noexcept override { return this == &o; }

public:
  explicit ArenaDoQuadro(std::size_t bytes) : bloco(bytes) {}
  void recolher() { usado = 0; }
  std::size_t maiorUso() const { return pico; }
  std::size_t pedidosFora() const { return fora; }
};
}
```

Por ser um `memory_resource`, ela serve direto aos contêineres `std::pmr`, explicados em [PMR](/conceitos/pmr-alocadores-da-biblioteca-padrao-em-cpp). Se faltar espaço, o jogo não cai: o pedido vai para o sistema e fica contado. Esse número diz se o bloco está pequeno.

## O relógio

O tempo que chega é irregular: 16 ms, 15, 40. A simulação quer passos iguais, pelo motivo visto em [Passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel).

```cpp relogio.h
#pragma once
#include <algorithm>

namespace bancada {
class Relogio {
  double resto = 0;
public:
  static constexpr double passo = 1.0 / 60;
  double escala = 1;                                          // 0 pausa, 0.5 câmera lenta
  long passos = 0;

  int avancar(double reais) {                                 // quantos passos dar agora
    resto += std::min(reais, 0.25) * escala;                  // depois de um travamento, não corre atrás
    const int n = int(resto / passo + 1e-9);
    resto -= n * passo;
    passos += n;
    return n;
  }
  double entre() const { return std::max(0.0, resto / passo); }   // de 0 a 1, para interpolar o desenho
};
}
```

O `1e-9` perdoa o erro de arredondamento. Sem ele, três quadros de exatamente 1/60 poderiam virar dois passos.

## Um objeto para levar os três

Falta decidir como os módulos alcançam isso. Variável global parece prático e cobra depois, nos testes e na [ordem de ligar e desligar](/conceitos/inicializacao-e-encerramento-dos-subsistemas). A Bancada usa um objeto, criado no `main` e passado por referência:

```cpp main.cpp
#include <print>
#include <utility>
#include "arena.h"
#include "log.h"
#include "relogio.h"

using namespace bancada;

struct Nucleo {
  Log log;
  ArenaDoQuadro quadro{16 * 1024};
  Relogio relogio;
};

struct Cena {
  std::vector<float> xs = std::vector<float>(600);
  void passo(Nucleo& n) {
    std::pmr::vector<int> naTela(&n.quadro);                  // vive só neste quadro
    for (std::size_t i = 0; i < xs.size(); ++i)
      if ((xs[i] += float(i) * 0.01f) < 5) naTela.push_back(int(i));
    n.log.diz(Nivel::Detalhe, "cena", "{} na tela", naTela.size());
  }
};

int main() {
  Nucleo n;
  n.log.ligar([](Nivel, const std::string& l) { std::println("{}", l); });
  int problemas = 0;
  n.log.ligar([&](Nivel v, const std::string&) { problemas += v >= Nivel::Aviso; });

  Cena cena;
  n.log.diz(Nivel::Info, "nucleo", "ligado, passo de {:.2f} ms", Relogio::passo * 1000);
  for (double ms : {16.7, 15.0, 40.0, 900.0, 16.7}) {         // o que uma máquina de verdade entrega
    ++n.log.quadro;
    const int passos = n.relogio.avancar(ms / 1000);
    if (ms > 100) n.log.diz(Nivel::Aviso, "tempo", "quadro de {} ms, cortado em 250", ms);
    for (int i = 0; i < passos; ++i) cena.passo(n);
    n.log.diz(Nivel::Info, "tempo", "{:>5} ms: {} passos, sobra {:.2f}", ms, passos, n.relogio.entre());
    n.quadro.recolher();
  }
  n.log.diz(Nivel::Info, "memoria", "pico de {} bytes, {} pedidos fora", n.quadro.maiorUso(), n.quadro.pedidosFora());
  std::println("avisos contados: {}", problemas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o nucleo && ./nucleo
```

```text saída
I q0    nucleo   ligado, passo de 16.67 ms
I q1    tempo     16.7 ms: 1 passos, sobra 0.00
I q2    tempo       15 ms: 0 passos, sobra 0.90
I q3    tempo       40 ms: 3 passos, sobra 0.30
A q4    tempo    quadro de 900 ms, cortado em 250
I q4    tempo      900 ms: 15 passos, sobra 0.30
I q5    tempo     16.7 ms: 1 passos, sobra 0.30
I q5    memoria  pico de 8132 bytes, 0 pedidos fora
avisos contados: 1
```

O quadro de 900 ms, um travamento, virou 15 passos, e não 54. A sobra passou para o quadro seguinte. E cada `naTela` cresceu dentro do mesmo bloco, sem incomodar o sistema.

O primeiro destino do registro escreve na tela. O segundo só conta. Em um teste automático, "nenhum aviso em mil quadros" é uma conferência barata e boa.

## O que mais mora aqui

| Cabe no núcleo | Não cabe |
| --- | --- |
| Vetores e matrizes, ou a [GLM](/conceitos/glm-a-biblioteca-de-matematica-pronta) | Câmera |
| `verificar(condição)`, os [asserts](/conceitos/asserts-e-static-assert-em-cpp) | Caixa de mensagem na tela |
| [Hash de nome](/conceitos/identificadores-handles-guid-e-hash-de-nome) | Tabela de fases |
| [Fila de tarefas](/conceitos/job-system-para-jogos) | A tarefa de carregar texturas |

A régua: se a peça faz sentido em um programa **sem janela nenhuma**, é candidata ao núcleo.

> [!atencao] Guardar um ponteiro da arena
>
> Depois de `recolher()`, a memória continua lá, com os dados velhos, até alguém escrever por cima. Um `pmr::vector` guardado como membro parece funcionar por um quadro e depois mostra lixo. Regra de uso: nada que saia da arena sobrevive à função que o criou.
