> [!definicao]
>
> Um **namespace** ("espaço de nomes") é um grupo com nome para funções, tipos e variáveis. Para chegar a algo lá dentro, escreve-se o grupo, dois sinais de dois-pontos e o nome: `fisica::gravidade`.

> [!analogia] Os dois Pedros
>
> Na sala há **dois Pedros**. Quando a professora chama "Pedro!", os dois levantam a mão. Ela passa a chamar "Pedro **Souza**" e "Pedro **Lima**", e a confusão acaba. Dentro da casa dos Souza ninguém precisa do sobrenome: lá só há um Pedro.

```animacao
os-dois-pedros-cpp
```

## Dois mundos, o mesmo nome

```cpp familias.cpp
#include <print>

namespace audio {
int volume = 80;
void iniciar() { std::println("som ligado em {}", volume); }
}

namespace fisica {
double volume = 2.5;
void iniciar() { std::println("caixa de {} litros", volume); }
}

int main() {
  audio::iniciar();
  fisica::iniciar();
  std::println("{} {}", audio::volume, fisica::volume);
}
```

```bash
g++ -std=c++23 -Wall -Wextra familias.cpp -o familias && ./familias
```

```text saída
som ligado em 80
caixa de 2.5 litros
80 2.5
```

Dentro de `audio`, a função usa `volume` sem sobrenome: está em casa.

## O std:: que você já conhece

Tudo o que vem com a linguagem mora no namespace `std`, de *standard*, "padrão". Por isso `std::string`, `std::println`, `std::vector`.

## Encurtar o nome

| Escrita | O que traz | Uso |
| --- | --- | --- |
| `using std::string;` | Um nome só | Aceitável dentro de um `.cpp` ou de uma função |
| `namespace fs = std::filesystem;` | Um apelido para o grupo | Muito bom para nomes compridos |
| `using namespace std;` | **Tudo** | Evite |

## Por que não "using namespace std"

Ele abre a porta para milhares de nomes de uma vez. Um deles pode ser igual ao seu:

```cpp briga.cpp
#include <algorithm>
#include <iostream>
using namespace std;

int count = 0;

int main() {
  ++count;
  cout << count << '\n';
}
```

```bash
g++ -std=c++23 briga.cpp -o briga 2>&1 | grep error
```

```text saída
briga.cpp:8:5: error: reference to ‘count’ is ambiguous
briga.cpp:9:11: error: reference to ‘count’ is ambiguous
```

*Ambiguous* quer dizer "serve mais de um". O programa pode funcionar hoje e parar de compilar no ano que vem, quando a linguagem ganhar um nome novo igual a um dos seus.

Em um `.h` é pior: o arquivo é colado nos outros, e **todo mundo** que o incluir leva a porta aberta junto, sem saber.

## Grupos dentro de grupos

```cpp dentro.cpp
#include <print>

namespace faisca::regras {
constexpr int vidas = 3;
}

namespace faisca {
int vidasExtras() { return regras::vidas + 1; }
}

int main() {
  namespace regras = faisca::regras;
  std::println("{} {}", regras::vidas, faisca::vidasExtras());
}
```

```bash
g++ -std=c++23 -Wall -Wextra dentro.cpp -o dentro && ./dentro
```

```text saída
3 4
```

O mesmo namespace pode ser aberto várias vezes, em arquivos diferentes: os nomes vão se somando. Um costume que funciona em jogos é um nome para o projeto e, dentro, um por área: `faisca::audio`, `faisca::ia`. Mais de dois níveis cansa quem lê.

## O namespace sem nome

Coisas que só interessam a um `.cpp` podem ficar em um grupo **anônimo**. Ninguém de fora alcança, e dois arquivos podem ter ajudantes com o mesmo nome:

```cpp som.cpp
#include <print>

namespace {
int limitar(int v) { return v > 100 ? 100 : v; }
}

void tocar(int volume) { std::println("tocando em {}", limitar(volume)); }
```

```cpp main.cpp
#include <print>

void tocar(int volume);

namespace {
int limitar(int v) { return v < 0 ? 0 : v; }
}

int main() {
  tocar(250);
  std::println("vida {}", limitar(-8));
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp som.cpp -o jogo && ./jogo
```

```text saída
tocando em 100
vida 0
```

Sem o namespace sem nome, o linker veria duas funções `limitar` e reclamaria, pela [regra de uma definição](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp).

> [!nao] :: sozinho na frente
>
> `::volume` significa "o `volume` que está fora de todos os namespaces". Aparece quando um nome de dentro está escondendo o de fora.

> [!atencao] Não abra o std
>
> Escrever `namespace std { ... }` para pôr algo seu lá dentro é proibido, salvo exceções que a documentação lista. Compila, e o resultado é comportamento indefinido.
