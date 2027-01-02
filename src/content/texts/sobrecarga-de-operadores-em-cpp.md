> [!definicao]
>
> **Sobrecarregar um operador** é escrever o que um sinal, como `+` ou `==`, faz com um tipo **seu**. Por baixo, `a + b` é a chamada de uma função chamada `operator+`.

> [!analogia] Somar tintas
>
> Todo aprendiz sabe o que é 2 + 3. Um dia seu Tião diz: "some azul com amarelo". Ninguém pensa em número: pensa em **verde**. O sinal é o mesmo, e a oficina combinou o que ele quer dizer quando os dois lados são tintas. Agora, se alguém combinar que somar tintas é **jogar as duas fora**, a confusão está armada.

```animacao
somar-tintas-cpp
```

## Sem e com

Uma posição no mapa tem x e y. Somar duas, sem operadores, fica assim:

```text sem operador
Ponto novo = somar(pos, multiplicar(vel, tempo));
```

Com operadores, lê-se como no caderno:

```cpp ponto.cpp
#include <print>

struct Ponto {
  double x = 0, y = 0;

  Ponto& operator+=(const Ponto& o) {
    x += o.x;
    y += o.y;
    return *this;
  }

  friend Ponto operator+(Ponto a, const Ponto& b) { return a += b; }
  friend Ponto operator*(const Ponto& p, double k) { return {p.x * k, p.y * k}; }
  friend bool operator==(const Ponto&, const Ponto&) = default;
};

int main() {
  Ponto pos{2, 3}, vel{10, -4};
  Ponto novo = pos + vel * 0.5;
  std::println("({}, {})", novo.x, novo.y);
  std::println("saiu do lugar? {}", novo != pos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ponto.cpp -o ponto && ./ponto
```

```text saída
(7, 1)
saiu do lugar? true
```

Uma função por vez:

- `operator+=` **muda** o objeto da esquerda e devolve ele mesmo. Por isso é um método e termina com `return *this`.
- `operator+` cria um **novo**. Ele recebe `a` por cópia, soma em cima da cópia e a devolve. Assim a conta fica escrita uma vez só.
- `operator*` recebe um ponto e um número. Os dois lados podem ser de tipos diferentes.
- `operator==` com `= default` compara campo por campo. E o `!=` vem de brinde.

Quem faz a multiplicação antes da soma é a própria linguagem, com a ordem de sempre.

## Método ou função de fora?

| Operador | Onde escrever | Por quê |
| --- | --- | --- |
| `+=`, `-=`, `*=` | Método | Muda o objeto da esquerda |
| `+`, `-`, `*`, `==` | [friend](/conceitos/friend-quando-abrir-a-porta-em-cpp) | Trata os dois lados igual |
| `[]`, `()`, `=` | Método | A linguagem exige, com raras exceções |
| `<<` para imprimir | De fora | O lado esquerdo é o `std::cout`, que não é seu |

O "trata os dois lados igual" aparece aqui: com o `operator*` acima, `vel * 0.5` funciona, mas `0.5 * vel` não compila. Para aceitar os dois, escreva a segunda versão, que chama a primeira:

```text a versão com o número na frente
friend Ponto operator*(double k, const Ponto& p) { return p * k; }
```

## Colchetes: um mapa que se acessa por linha e coluna

```cpp mapa.cpp
#include <print>
#include <vector>

class Mapa {
public:
  Mapa(int linhas, int colunas) : colunas_(colunas), casas_(linhas * colunas, '.') {}

  char& operator[](int l, int c) { return casas_[l * colunas_ + c]; }
  char operator[](int l, int c) const { return casas_[l * colunas_ + c]; }

private:
  int colunas_;
  std::vector<char> casas_;
};

int main() {
  Mapa porao(3, 5);
  porao[1, 2] = 'F';
  porao[0, 4] = 'B';

  for (int l = 0; l < 3; ++l) {
    for (int c = 0; c < 5; ++c) std::print("{}", porao[l, c]);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra mapa.cpp -o mapa && ./mapa
```

```text saída
....B
..F..
.....
```

Há **dois** `operator[]`. O primeiro devolve `char&`, a própria casa, e por isso aceita `= 'F'`. O segundo serve a um mapa `const`, que só se lê. Mais de um índice entre colchetes é novidade do C++23; antes, cada classe inventava o seu `mapa(l, c)`.

## Imprimir o próprio tipo

O `std::cout` aprende com um `operator<<`:

```cpp imprime.cpp
#include <iostream>

struct Ponto {
  double x, y;
  friend std::ostream& operator<<(std::ostream& saida, const Ponto& p) {
    return saida << '(' << p.x << ", " << p.y << ')';
  }
};

int main() {
  Ponto a{1, 2}, b{3.5, 4};
  std::cout << a << " até " << b << '\n';
}
```

```bash
g++ -std=c++23 -Wall -Wextra imprime.cpp -o imprime && ./imprime
```

```text saída
(1, 2) até (3.5, 4)
```

Devolver `saida` é o que permite emendar vários `<<`. Já o `std::println` não usa essa função: ele precisa de um **formatador**, mostrado em [std::format](/conceitos/format-e-a-formatacao-de-texto-em-cpp).

## O que não dá

- Inventar um sinal, como `**` ou `<>`.
- Mudar a conta de tipos prontos: `1 + 1` será sempre 2.
- Mudar a ordem: `*` vem antes de `+`, com tintas ou com números.
- Trocar `.`, `::` e `?:`.

> [!atencao] O susto de quem lê
>
> `mochila + espada` guarda a espada ou compara os pesos? `a && b` com operador próprio avalia os dois lados, o que o `&&` normal não faz. Se for preciso abrir a classe para descobrir o que o sinal faz, escreva um método com nome: `mochila.guardar(espada)`.
