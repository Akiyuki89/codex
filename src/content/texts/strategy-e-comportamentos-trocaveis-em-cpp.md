> [!definicao]
>
> **[Strategy](/conceitos/strategy)** é guardar um **jeito de fazer** em uma variável, para poder trocá-lo sem mexer em quem o usa. O inimigo sabe que precisa "escolher para onde ir". Perseguir, patrulhar ou fugir são três respostas encaixáveis.

> [!analogia] O GPS pergunta como você quer ir
>
> O destino é o mesmo: a casa da avó. O GPS oferece **mais rápido**, **sem pedágio** ou **com paisagem**. Trocando a opção, o carro, o volante e a voz continuam iguais. No meio do caminho, começou a chover: você troca para "evitar terra", e ninguém precisou comprar outro carro.

```animacao
gps-com-opcoes-cpp
```

## Com funções

Todo jeito de andar tem a mesma forma: olha a situação e devolve um passo. Isso é uma função, e [`std::function`](/conceitos/function-e-callbacks-em-cpp) guarda uma:

```cpp andar.cpp
#include <cstdlib>
#include <functional>
#include <print>
#include <string>

struct Casa { int x, y; };
struct Situacao { Casa eu, faisca; int turno; };
using Jeito = std::function<Casa(const Situacao&)>;          // devolve o passo

int lado(int v) { return (v > 0) - (v < 0); }

Casa perseguir(const Situacao& s) { return {lado(s.faisca.x - s.eu.x), lado(s.faisca.y - s.eu.y)}; }
Casa fugir(const Situacao& s) { Casa p = perseguir(s); return {-p.x, -p.y}; }

Jeito patrulhar(int alcance) {                               // este leva um ajuste junto
  return [alcance](const Situacao& s) { return Casa{s.turno / alcance % 2 == 0 ? 1 : -1, 0}; };
}

struct Aspirador {
  Casa pos{5, 5};
  Jeito jeito = patrulhar(3);

  void turno(Casa faisca, int t) {
    Casa p = jeito({pos, faisca, t});
    pos.x += p.x; pos.y += p.y;
  }
};

int main() {
  Aspirador a;
  Casa faisca{1, 2};
  auto rodar = [&](const std::string& nome, int de, int ate) {
    std::print("{:<10}", nome);
    for (int t = de; t < ate; ++t) { a.turno(faisca, t); std::print(" ({},{})", a.pos.x, a.pos.y); }
    std::println("");
  };
  rodar("patrulha", 0, 6);
  a.jeito = perseguir;                                       // viu o Faísca
  rodar("persegue", 6, 9);
  a.jeito = fugir;                                           // levou um choque
  rodar("foge", 9, 11);
}
```

```bash
g++ -std=c++23 -Wall -Wextra andar.cpp -o andar && ./andar
```

```text saída
patrulha   (6,5) (7,5) (8,5) (7,5) (6,5) (5,5)
persegue   (4,4) (3,3) (2,2)
foge       (3,2) (4,2)
```

`Aspirador::turno` não tem um único `if` sobre o tipo de movimento. Um quarto jeito, "rodear", seria uma função nova e mais nada.

`patrulhar(3)` devolve uma [lambda](/conceitos/lambdas-em-cpp) que lembra o alcance. É assim que uma estratégia ganha configuração sem precisar de classe.

## As três formas em C++

| Forma | Quando | Custo |
| --- | --- | --- |
| `std::function` | A estratégia é **uma** função, trocada com o jogo rodando | Uma chamada indireta; capturas grandes vão para o heap |
| Classe com métodos virtuais | Vários métodos, ou estado próprio que muda | Uma chamada virtual e, em geral, uma alocação |
| Parâmetro de template | Escolhida ao compilar | Nenhum |

A terceira está em toda a biblioteca padrão. O "como comparar" do `std::sort` é uma estratégia:

```cpp ordem.cpp
#include <algorithm>
#include <print>
#include <vector>

struct Alvo { int distancia, vida; };

template <class Criterio>
Alvo escolher(const std::vector<Alvo>& v, Criterio melhor) { return *std::ranges::min_element(v, melhor); }

int main() {
  std::vector<Alvo> v{{30, 5}, {10, 50}, {20, 20}};
  auto perto = [](const Alvo& a, const Alvo& b) { return a.distancia < b.distancia; };
  auto fraco = [](const Alvo& a, const Alvo& b) { return a.vida < b.vida; };
  std::println("mais perto: {} de vida; mais fraco: a {} passos", escolher(v, perto).vida, escolher(v, fraco).distancia);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ordem.cpp -o ordem && ./ordem
```

```text saída
mais perto: 50 de vida; mais fraco: a 30 passos
```

O compilador conhece a função e a [embute](/conceitos/inlining-e-otimizacoes-do-compilador-em-cpp). Não sobra chamada nenhuma.

## Strategy ou State?

Os dois trocam o comportamento, e o desenho é parecido. A diferença está em **quem decide**:

| | Strategy | [State](/conceitos/state-e-command-em-cpp) |
| --- | --- | --- |
| Quem troca | Alguém de fora, por escolha | O próprio objeto, pelo que aconteceu |
| As peças se conhecem? | Não | Sim: "pulando" sabe que vira "no chão" |
| Exemplo | Dificuldade fácil ou difícil | Dormindo, alerta, atacando |

No exemplo do aspirador, a troca veio do `main`. Quando for ele mesmo a decidir "se vi o Faísca, persigo", já é uma máquina de estados cujos estados usam estratégias.

## Dados entram pela porta

Uma estratégia deve receber **tudo** de que precisa nos parâmetros, como a `Situacao` acima. Se ela vai buscar o herói em uma variável global, deixa de ser encaixável: só funciona neste jogo, nesta fase.

> [!atencao] Uma função vazia explode
>
> Chamar uma `std::function` em que nada foi posto lança `std::bad_function_call`. Dê sempre um valor inicial, como o `patrulhar(3)` acima, nem que seja uma função que não anda.
