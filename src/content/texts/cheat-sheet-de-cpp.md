> [!definicao]
>
> Esta página é para **consultar**. Os blocos formam um programa só, que compila do jeito que está.

> [!analogia] O gabarito na parede
>
> O seu Tião sabe fazer a roda. Mesmo assim, há um **gabarito** pendurado: diâmetro, furo, espessura. Ele olha por meio segundo e continua serrando.

## Variáveis e textos

```cpp a.cpp
#include <algorithm>
#include <cmath>
#include <format>
#include <functional>
#include <print>
#include <string>
#include <vector>

int vidas = 3;
double peso{4.5};                       // chaves não deixam perder parte do valor
const int limite = 20;                  // não muda
constexpr double volta = 6.283185;      // calculado ao compilar
bool ligado = true;  char letra = 'F';
auto nome = std::string{"Faísca"};      // auto: o tipo vem do valor
unsigned mascara = 0b0000'0101;         // binário, com separador
```

| Tipo | Guarda |
| --- | --- |
| `int` | Inteiro. Quase sempre 32 bits |
| `std::int64_t`, `std::uint8_t` | Inteiro de tamanho certo |
| `float`, `double` | Com vírgula, 4 e 8 bytes |
| `std::size_t` | Tamanho e posição. **Não tem negativo** |
| `std::string` | Texto que é dono de si |
| `std::string_view` | Espiada em um texto de outro |

## Decidir e repetir

```cpp b.cpp
enum class Estado { Parado, Andando, Caido };

std::string frase(Estado e) {
    switch (e) {
        case Estado::Parado:  return "parado";
        case Estado::Andando: return "andando";
        case Estado::Caido:   return "caído";
    }
    return "?";
}

void repetir() {
    if (int n = vidas * 2; n > 5) std::print("{} ", n);           // variável que só vive no if
    std::print("{} ", ligado ? "sim" : "não");
    for (int i = 0; i < 3; ++i) { if (i == 1) continue; std::print("{} ", i); }
    std::vector<int> v{3, 1, 2};
    for (const auto& x : v) std::print("{} ", x);                 // ler
    for (auto& x : v) x *= 10;                                    // mudar
    while (!v.empty()) v.pop_back();
    std::println("{}", v.size());
}
```

## Funções

```cpp c.cpp
int dobro(int x) { return x * 2; }                       // recebe uma cópia
void gastar(int& bateria) { bateria -= 1; }              // muda o original
double soma(const std::vector<double>& v);               // só lê, sem copiar
int dano(int base, int bonus = 0) { return base + bonus; }
[[nodiscard]] bool salvar() { return true; }             // avisa se ignorarem a resposta

double soma(const std::vector<double>& v) { double t = 0; for (double x : v) t += x; return t; }

auto maior = [](auto a, auto b) { return a > b ? a : b; };           // lambda
std::function<void()> ao_clicar = [] { std::print("clique "); };     // guarda qualquer uma

template <typename T> T limitar(T x, T menor, T maximo) { return x < menor ? menor : x > maximo ? maximo : x; }
```

## Classes

```cpp d.cpp
class Peca {
public:
    explicit Peca(std::string n, int q = 1) : nome_{std::move(n)}, quantas_{q} {}
    virtual ~Peca() = default;                           // vai ter filhas? destrutor virtual
    virtual std::string dizer() const { return std::format("{}x {}", quantas_, nome_); }
    int quantas() const { return quantas_; }             // const: não muda o objeto
    static int total;
protected:
    std::string nome_;
private:
    int quantas_ = 0;
};
int Peca::total = 0;

class Roda final : public Peca {
public:
    Roda(int q) : Peca{"roda", q} {}
    std::string dizer() const override { return "gira: " + Peca::dizer(); }
};

struct Vec2 {                                            // struct: tudo público por padrão
    float x{}, y{};
    Vec2 operator+(Vec2 o) const { return {x + o.x, y + o.y}; }
    bool operator==(const Vec2&) const = default;        // compara campo a campo
};
```

## Juntando

```cpp e.cpp
int main() {
    repetir();
    int bateria = 10; gastar(bateria);
    auto [x, y] = Vec2{1, 2} + Vec2{3, 4};               // desmontar
    Roda r{4}; const Peca& p = r;                        // pela base, chama o da filha
    ao_clicar();
    std::println("{} {} {} {} {}", bateria, x + y, p.dizer(), frase(Estado::Caido), limitar(99, 0, 20));
    std::println("{:5.2f}|{:>6}|{:<6}|{:^6}|{:03}|{:x}", 3.14159, "dir", "esq", "meio", 7, 255);
}
```

O resultado:

```text saída
6 sim 0 2 3 1 2 0
clique 9 10 gira: 4x roda caído 20
 3.14|   dir|esq   | meio |007|ff
```

## Arquivos

| | Vai em |
| --- | --- |
| `#pragma once`, declarações, templates | `peca.hpp` |
| O corpo das funções | `peca.cpp` |
| `#include "peca.hpp"` | Quem usa. Aspas para os seus, `<>` para os de fora |
| `namespace jogo { … }` | Os dois |

> [!atencao] O que costuma morder
>
> `7 / 2` dá 3. Comparar `int` com `v.size()` mistura negativo com quem não tem. E uma variável local sem valor inicial guarda o que estava na memória: escreva `int x{};`.
