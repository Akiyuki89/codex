> [!definicao]
>
> **Injetar uma dependência** é entregar a um objeto as ferramentas de que ele precisa, em geral pelo construtor, em vez de deixá-lo criá-las ou buscá-las em uma variável global. A ideia geral está em [Dependency Injection](/conceitos/dependency-injection). Aqui vemos como ela fica em C++, sem framework nenhum.

> [!analogia] A lâmpada e o soquete
>
> Na bancada há uma luminária com a **lâmpada soldada** no fio. Queimou, joga-se a luminária fora. Outra tem um **soquete**: você escolhe a lâmpada, troca por uma mais fraca, ou põe um testador para ver se chega energia. A luminária não sabe de onde a lâmpada veio. Ela só tem o lugar de encaixar.

```animacao
lampada-e-soquete-cpp
```

## O fio soldado

```cpp antes.cpp trecho
class Recarga {
 public:
  bool pronta() {
    auto agora = std::chrono::steady_clock::now();   // busca a hora sozinha
    return agora - ultima_ > std::chrono::seconds(3);
  }
 // ...
};
```

Para testar, é preciso **esperar três segundos**. Para a câmera lenta, não há o que fazer: a classe só conhece o relógio da parede.

## O soquete

```cpp recarga.h
#pragma once

class Relogio {
 public:
  virtual ~Relogio() = default;
  virtual double segundos() const = 0;
};

class Recarga {
 public:
  Recarga(const Relogio& relogio, double espera) : relogio_(relogio), espera_(espera) {}

  bool usar() {
    if (relogio_.segundos() < liberada_) return false;
    liberada_ = relogio_.segundos() + espera_;
    return true;
  }

 private:
  const Relogio& relogio_;                 // emprestado: quem criou é o dono
  double espera_, liberada_ = 0;
};
```

```cpp teste.cpp
#include <print>
#include "recarga.h"

struct RelogioDeMentira : Relogio {
  double agora = 0;
  double segundos() const override { return agora; }
};

int main() {
  RelogioDeMentira r;
  Recarga raio(r, 3);
  std::println("em 0 s: {}", raio.usar());
  r.agora = 2.9;
  std::println("em 2,9 s: {}", raio.usar());
  r.agora = 3.0;
  std::println("em 3 s: {}", raio.usar());
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
em 0 s: true
em 2,9 s: false
em 3 s: true
```

Três segundos de jogo testados em um piscar de olhos, e o resultado é igual em toda execução. No jogo, entra um relógio que soma o tempo de cada quadro; na câmera lenta, ele soma menos.

## Quem é o dono?

Em C++ há uma pergunta que outras linguagens não fazem: a ferramenta é **emprestada** ou **entregue**?

| No construtor | Quer dizer |
| --- | --- |
| `Som& som` | Emprestada. Precisa viver mais que eu, e sempre existe |
| `Som* som` | Emprestada, e pode não haver |
| `std::unique_ptr<Som> som` | Entregue. Agora é minha, e morre comigo |
| `std::shared_ptr<Som> som` | Dividida. Use pouco |
| `std::function<void(int)> aoPegar` | Uma ação só. Dispensa criar uma interface |

O último caso poupa muito código. Se a interface teria **um** método, passe uma função.

Guardar uma referência impede que o objeto seja copiado por atribuição. Para sistemas, que existem um de cada, isso é até bom.

## A montagem

Alguém precisa criar tudo e ligar os fios. Faça isso em **um lugar só**, o mais perto possível do `main`:

```cpp main.cpp
#include <print>
#include "recarga.h"

class TempoDoJogo : public Relogio {
 public:
  void passar(double dt, double ritmo) { total_ += dt * ritmo; }
  double segundos() const override { return total_; }
 private:
  double total_ = 0;
};

class Partida {
 public:
  explicit Partida(const Relogio& r) : raio_(r, 1.0) {}
  void quadro(bool apertou) { if (apertou && raio_.usar()) ++raios_; }
  int raios() const { return raios_; }
 private:
  Recarga raio_;
  int raios_ = 0;
};

int main() {
  TempoDoJogo tempo;                          // 1. as ferramentas
  Partida partida(tempo);                     // 2. quem as usa

  for (int q = 0; q < 240; ++q) {             // 3. o laço: 2 s normais, 2 s em câmera lenta
    tempo.passar(1 / 60.0, q < 120 ? 1.0 : 0.25);
    partida.quadro(true);
  }
  std::println("raios: {}", partida.raios());
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
raios: 3
```

Lendo o `main`, você vê o mapa do jogo. E a **ordem** das linhas resolve o tempo de vida: o que foi criado primeiro morre por último, então o relógio sempre sobrevive à partida.

## Sinais de que passou do ponto

- Um construtor com **nove** parâmetros não pede um framework de injeção. Ele avisa que a classe faz coisas demais.
- Passar uma ferramenta por cinco funções que não a usam, só para chegar à sexta, pede uma reorganização.
- Um `struct Ferramentas { Som& som; Arquivo& arquivo; ... }` com tudo dentro esconde de novo quem precisa de quê.

> [!atencao] Não injete uma conta
>
> `std::sqrt`, um `Vetor`, uma lista: nada disso precisa de soquete. Injete o que **toca o mundo de fora** ou muda de uma execução para outra: relógio, sorteio, arquivo, rede, som, tela.
