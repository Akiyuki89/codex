> [!definicao]
>
> Uma **lambda** é uma função **sem nome**, escrita bem no lugar em que vai ser usada. Ela pode **capturar** variáveis que estão em volta, coisa que uma função comum não faz.

> [!analogia] O bilhete preso na peça
>
> Para uma tarefa de uma vez só, seu Tião não abre o livro de instruções da oficina. Ele prende um **bilhete** na própria peça: "lixe as que tiverem mais de **12 cm**". O "12" foi anotado ali, na hora, com o que ele estava vendo. Quem pega a peça já tem tudo de que precisa.

```animacao
bilhete-na-peca-cpp
```

## A primeira

```cpp primeira.cpp
#include <algorithm>
#include <print>
#include <vector>

int main() {
  auto dobro = [](int x) { return x * 2; };
  std::println("{}", dobro(21));

  std::vector<int> vidas{30, 0, 12, 0, 7};
  auto quantos = std::ranges::count_if(vidas, [](int v) { return v > 0; });
  std::println("{} inimigos de pé", quantos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra primeira.cpp -o primeira && ./primeira
```

```text saída
42
3 inimigos de pé
```

| Pedaço | O que é |
| --- | --- |
| `[ ]` | A captura: o que ela leva de fora. Aqui, nada |
| `(int v)` | Os parâmetros, como em qualquer função |
| `{ return v > 0; }` | O corpo |

O tipo de retorno é descoberto sozinho. Se precisar dizer, vai depois dos parênteses: `[](int x) -> double { ... }`.

## Levar coisas de fora

```cpp captura.cpp
#include <algorithm>
#include <print>
#include <vector>

int main() {
  std::vector<double> inimigos{1.0, 4.5, 5.5, 9.0};
  double faisca = 5.0;
  double alcance = 1.0;
  int conferidos = 0;

  auto perto = std::ranges::count_if(inimigos, [faisca, alcance, &conferidos](double x) {
    ++conferidos;
    return x > faisca - alcance && x < faisca + alcance;
  });
  std::println("{} perto, {} conferidos", perto, conferidos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra captura.cpp -o captura && ./captura
```

```text saída
2 perto, 4 conferidos
```

`faisca` e `alcance` entraram como **cópia**. `&conferidos` entrou como **referência**, e por isso a contagem aparece do lado de fora.

## Cópia é uma fotografia

```cpp foto.cpp
#include <print>

int main() {
  int fase = 1;
  auto copia = [fase] { return fase; };
  auto original = [&fase] { return fase; };

  fase = 7;
  std::println("cópia {}, referência {}", copia(), original());
}
```

```bash
g++ -std=c++23 -Wall -Wextra foto.cpp -o foto && ./foto
```

```text saída
cópia 1, referência 7
```

A cópia guardou o valor do momento em que a lambda **nasceu**. A referência olha para a variável na hora da **chamada**. Repare também que, sem parâmetros, os parênteses podem sumir.

| Captura | Leva |
| --- | --- |
| `[x]` | Cópia de x |
| `[&x]` | O próprio x |
| `[=]` | Cópia de tudo o que usar |
| `[&]` | O próprio, de tudo o que usar |
| `[this]` | O objeto atual, para usar os campos |
| `[n = mochila.size()]` | Um valor novo, calculado na hora |
| `[p = std::move(ponteiro)]` | O dono muda para dentro da lambda |

## A armadilha

Uma lambda que vive mais do que as variáveis que ela **olha**:

```cpp pendurada.cpp
#include <functional>
#include <print>

std::function<int()> criar(int dano) {
  return [&dano] { return dano; };
}

int main() {
  auto golpe = criar(10);
  std::println("{}", golpe());
}
```

```bash
g++ -std=c++23 -g -fsanitize=address pendurada.cpp -o pendurada && ./pendurada
```

```text saída
ERROR: AddressSanitizer: stack-use-after-return
```

`dano` morreu quando `criar` terminou. A lambda ficou com o endereço de uma casa demolida. O [AddressSanitizer](/conceitos/addresssanitizer-e-valgrind-em-cpp) pegou; sem ele, o número poderia até sair certo, e falhar no dia seguinte. O conserto é `[dano]`.

```ramos
A lambda vai ser usada quando?
Agora, antes de a função terminar -> [&] é seguro
Depois: um botão, um aviso, outra thread -> Cópia, com cada nome escrito
Depois, e precisa de algo que não se copia -> Captura com move, como na última linha da tabela
Depois, usando campos do objeto -> [this], se o objeto viver mais que ela
```

## Lambda com memória

O que foi capturado por cópia não pode mudar, a menos que se escreva `mutable`:

```cpp memoria.cpp
#include <print>

int main() {
  auto proximo = [n = 0]() mutable { return ++n; };
  std::print("{} ", proximo());
  std::print("{} ", proximo());
  std::println("{}", proximo());

  auto ordem = [](auto a, auto b) { return a < b; };
  std::println("{} {}", ordem(1, 2), ordem('z', 'a'));
}
```

```bash
g++ -std=c++23 -Wall -Wextra memoria.cpp -o memoria && ./memoria
```

```text saída
1 2 3
true false
```

O `n` nasceu dentro dos colchetes e mora na lambda. E `auto` nos parâmetros faz dela um [template](/conceitos/templates-de-funcao-e-de-classe-em-cpp): a mesma `ordem` comparou números e letras.

## O que ela é por dentro

O compilador transforma cada lambda em um [objeto-função](/conceitos/objetos-funcao-e-operator-em-cpp): as capturas viram campos, e o corpo vira o `operator()`. Cada uma tem um tipo só dela, sem nome. Por isso se guarda em `auto`. Para guardar lambdas diferentes na mesma variável, existe a [std::function](/conceitos/function-e-callbacks-em-cpp).

> [!nao] Executar na hora
>
> Dois parênteses no fim chamam a lambda assim que ela nasce: `const int nivel = [&] { ... }();`. Serve para dar valor a uma constante que precisa de um `if` ou de um laço para ser calculada.

> [!atencao] [=] parece seguro e nem sempre é
>
> Dentro de um método, `[=]` leva uma cópia do `this`, que é um **endereço**. Os campos continuam no objeto original. Se ele morrer antes da lambda, o resultado é um ponteiro pendurado com cara de cópia. Escreva os nomes que você leva.
