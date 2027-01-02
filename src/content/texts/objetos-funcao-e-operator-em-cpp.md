> [!definicao]
>
> Um **objeto-função** (em inglês, *functor*) é um objeto cuja classe define **`operator()`**. Ele se usa com parênteses, como função: `mirar(alvo)`. A diferença é que ele carrega dados: cada um pode ter os próprios ajustes.

> [!analogia] A furadeira regulada
>
> Furar é sempre o mesmo gesto: encostar e apertar. Mas antes seu Tião **regula a profundidade**. Ele deixa duas furadeiras na bancada, uma regulada para 5 mm e outra para 20. O aprendiz não precisa saber o número. Pega a certa, aperta, e o furo sai como foi combinado.

```animacao
furadeira-regulada-cpp
```

## Função que lembra

```cpp dano.cpp
#include <print>

class Dano {
public:
  Dano(int base, double critico) : base_(base), critico_(critico) {}

  int operator()(bool acertou_em_cheio) {
    ++golpes_;
    return acertou_em_cheio ? static_cast<int>(base_ * critico_) : base_;
  }
  int golpes() const { return golpes_; }

private:
  int base_;
  double critico_;
  int golpes_ = 0;
};

int main() {
  Dano laser(8, 1.5);
  Dano martelo(30, 2.0);

  std::println("laser   {} {}", laser(false), laser(true));
  std::println("martelo {} {}", martelo(false), martelo(true));
  std::println("o laser foi usado {} vezes", laser.golpes());
}
```

```bash
g++ -std=c++23 -Wall -Wextra dano.cpp -o dano && ./dano
```

```text saída
laser   8 12
martelo 30 60
o laser foi usado 2 vezes
```

`laser(false)` parece chamada de função, e é: o compilador a troca por `laser.operator()(false)`. Cada objeto tem a sua regulagem e a sua contagem.

Os dois pares de parênteses na declaração assustam. O primeiro faz parte do **nome**, `operator()`; o segundo traz os parâmetros.

## Entregar a um algoritmo

A biblioteca padrão tem funções prontas para percorrer listas. Muitas perguntam: "e o que eu faço com cada item?". A resposta é um objeto-função:

```cpp perto.cpp
#include <algorithm>
#include <print>
#include <vector>

struct Perto {
  double x;
  double alcance;
  bool operator()(double outro) const {
    return outro > x - alcance && outro < x + alcance;
  }
};

int main() {
  std::vector<double> inimigos{1.0, 4.5, 5.5, 9.0, 30.0};

  std::println("{}", std::ranges::count_if(inimigos, Perto{5.0, 1.0}));
  std::println("{}", std::ranges::count_if(inimigos, Perto{5.0, 5.0}));
}
```

```bash
g++ -std=c++23 -Wall -Wextra perto.cpp -o perto && ./perto
```

```text saída
2
4
```

`count_if` conta quantos itens respondem `true`. Uma função comum não daria conta: ela recebe um inimigo por vez e não teria de onde tirar a posição do Faísca e o alcance. O objeto traz os dois no bolso.

## Os prontos

O cabeçalho `<functional>` tem objetos para os sinais mais usados:

```cpp prontos.cpp
#include <algorithm>
#include <functional>
#include <print>
#include <vector>

int main() {
  std::vector<int> pontos{40, 90, 10, 70};

  std::ranges::sort(pontos, std::greater{});
  std::println("{}", pontos);

  std::println("{}", std::plus{}(2, 3));
}
```

```bash
g++ -std=c++23 -Wall -Wextra prontos.cpp -o prontos && ./prontos
```

```text saída
[90, 70, 40, 10]
5
```

`std::greater{}` cria um objeto que responde "o primeiro é maior?". Com ele, a ordenação sai do maior para o menor.

## Ou uma lambda

Hoje, quando o objeto é pequeno e usado em um lugar só, escreve-se uma [lambda](/conceitos/lambdas-em-cpp):

```cpp mesma.cpp
#include <algorithm>
#include <print>
#include <vector>

int main() {
  std::vector<double> inimigos{1.0, 4.5, 5.5, 9.0, 30.0};
  double x = 5.0, alcance = 1.0;

  auto perto = [x, alcance](double outro) {
    return outro > x - alcance && outro < x + alcance;
  };
  std::println("{}", std::ranges::count_if(inimigos, perto));
}
```

```bash
g++ -std=c++23 -Wall -Wextra mesma.cpp -o mesma && ./mesma
```

```text saída
2
```

O compilador transforma esse trecho em uma classe muito parecida com a `Perto`, com `x` e `alcance` como campos.

| | Lambda | Classe com `operator()` |
| --- | --- | --- |
| Tamanho | Uma a cinco linhas | O que precisar |
| Usada em | Um lugar | Vários arquivos |
| Tem nome e outros métodos | Não | Sim, como o `golpes()` |
| Dá para testar sozinha | Com esforço | Sim |

> [!nao] Mais leve que ponteiro para função
>
> Com um objeto-função, o compilador sabe exatamente qual código será chamado e costuma copiá-lo para dentro do laço. Com um [ponteiro para função](/conceitos/ponteiros-const-e-ponteiro-para-funcao-em-cpp), ele só tem um endereço e precisa saltar a cada item.

> [!atencao] O algoritmo usa uma cópia
>
> Passar o `laser` para um algoritmo entrega uma **cópia** dele. A contagem sobe na cópia, e o original continua em zero. Se a memória importa, use `std::ref(laser)` ou conte com uma variável de fora.
