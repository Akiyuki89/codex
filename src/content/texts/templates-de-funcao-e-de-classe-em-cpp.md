> [!definicao]
>
> Um **template** ("molde") é uma função ou classe escrita **sem dizer o tipo**. No lugar dele vai um nome, em geral `T`. Quando você usa o molde com `int`, o compilador fabrica a versão de `int`. Usou com `double`, fabrica outra.

> [!analogia] O molde de gesso
>
> Seu Tião fez um molde de gesso em forma de estrela. Despejou chumbo, saiu uma estrela de chumbo. Despejou cera, saiu uma de cera. Com chocolate, sumiu antes do lanche. A **forma** foi desenhada uma vez. O **material** se escolhe na hora. E o molde, sozinho, não é estrela nenhuma.

```animacao
molde-de-gesso-cpp
```

## Três funções iguais

```text sem template
int    maior(int a, int b)       { return a > b ? a : b; }
double maior(double a, double b) { return a > b ? a : b; }
char   maior(char a, char b)     { return a > b ? a : b; }
```

Muda o tipo e mais nada. Com um molde:

```cpp maior.cpp
#include <print>
#include <string>

template <typename T>
T maior(T a, T b) {
  return a > b ? a : b;
}

int main() {
  std::println("{}", maior(3, 9));
  std::println("{}", maior(2.5, 1.5));
  std::println("{}", maior<std::string>("drone", "aspirador"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra maior.cpp -o maior && ./maior
```

```text saída
9
2.5
drone
```

- `template <typename T>` avisa: o que vem abaixo é um molde, e `T` é o tipo que falta.
- Em `maior(3, 9)` o compilador olha os argumentos e **deduz** que `T` é `int`.
- Em `maior<std::string>(...)` o tipo foi dito entre `< >`, porque texto entre aspas não é `std::string`.

## Quando a dedução se confunde

```cpp duvida.cpp
template <typename T>
T maior(T a, T b) { return a > b ? a : b; }

int main() { return maior(3, 2.5); }
```

```bash
g++ -std=c++23 duvida.cpp -o duvida
```

```text saída
duvida.cpp:4:26: error: no matching function for call to ‘maior(int, double)’
duvida.cpp:4:26: note:   deduced conflicting types for parameter ‘T’ (‘int’ and ‘double’)
```

Há um `T` só, e chegaram um `int` e um `double`. O compilador não escolhe por você. Diga o tipo, `maior<double>(3, 2.5)`, ou passe dois valores iguais em tipo.

## Uma classe que guarda qualquer coisa

`std::vector<int>` é um template de classe. Você pode escrever os seus. Este é um bolso com tamanho fixo, sem usar o heap:

```cpp bolso.cpp
#include <array>
#include <print>
#include <string>

template <typename T, int Limite>
class Bolso {
public:
  bool guardar(T item) {
    if (n_ == Limite) return false;
    itens_[n_++] = item;
    return true;
  }
  int quantos() const { return n_; }
  const T& operator[](int i) const { return itens_[i]; }

private:
  std::array<T, Limite> itens_{};
  int n_ = 0;
};

int main() {
  Bolso<std::string, 2> itens;
  itens.guardar("chave");
  itens.guardar("bateria");
  std::println("coube a lanterna? {}", itens.guardar("lanterna"));
  std::println("{} itens, o primeiro é {}", itens.quantos(), itens[0]);

  Bolso<double, 100> tempos;
  tempos.guardar(16.7);
  std::println("{}", tempos[0]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra bolso.cpp -o bolso && ./bolso
```

```text saída
coube a lanterna? false
2 itens, o primeiro é chave
16.7
```

O segundo parâmetro do molde é um **número**, e não um tipo. `Bolso<std::string, 2>` e `Bolso<double, 100>` são duas classes diferentes, sem parentesco. Uma não pode ser copiada para a outra.

## O compilador fabrica mesmo

Dá para ver as peças prontas. `nm -C` lista as funções dentro de um programa:

```cpp fabrica.cpp
template <typename T>
T dobro(T x) { return x + x; }

int main() { return dobro(1) + static_cast<int>(dobro(1.5)) + static_cast<int>(dobro(2.5f)); }
```

```bash
g++ -std=c++23 fabrica.cpp -o fabrica
nm -C fabrica | grep dobro
```

```text saída
W double dobro<double>(double)
W float dobro<float>(float)
W int dobro<int>(int)
```

Três tipos usados, três funções. Os números da esquerda, com o endereço de cada uma, foram cortados. O `W` diz que a peça pode aparecer repetida em vários arquivos, e que o linker guarda uma só. Isso explica as duas faces dos templates:

| Ganho | Preço |
| --- | --- |
| Nenhuma decisão durante o jogo | O programa fica maior |
| Erros de tipo aparecem ao compilar | As mensagens de erro são compridas |
| Um código serve a tipos que ainda não existem | Compilar demora mais |

## Por que o corpo vai no .h

Para fabricar a peça, o compilador precisa **ver o molde inteiro**. Se o `.h` tiver só a primeira linha e o corpo ficar em um `.cpp`, quem usa não consegue fabricar, e o erro "undefined reference" aparece no final. A regra prática: template inteiro no cabeçalho. O caso normal está em [Arquivos .h e .cpp](/conceitos/arquivos-h-e-cpp).

> [!nao] auto nos parâmetros
>
> `auto maior(auto a, auto b)` também é um template, escrito curto. Cada `auto` é um tipo separado, então `maior(3, 2.5)` compila. Use para funções pequenas; com regras entre os tipos, prefira a forma longa.

> [!atencao] O molde aceita tudo, até quebrar
>
> `maior` com uma struct que não tem `>` falha **dentro** do molde, com uma mensagem que fala de linhas que você não escreveu. Os [concepts](/conceitos/concepts-em-cpp) põem a exigência na porta e trazem o erro de volta para a sua linha.
