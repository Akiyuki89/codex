> [!definicao]
>
> Uma **exceção** é um aviso de que algo impediu a função de cumprir o que prometeu. **`throw`** lança o aviso. Ele sobe pelas funções que estavam esperando até achar um **`catch`**, que sabe o que fazer. **`noexcept`** é a promessa de que aquela função nunca lança.

> [!analogia] O alarme que sobe a escada
>
> Alguém sente cheiro de fumaça no porão e aciona o alarme. Ninguém do porão resolve o problema ali. Andar por andar, cada um **larga o que fazia, desliga as máquinas e fecha a porta**. O aviso só para na portaria, onde há alguém treinado para chamar os bombeiros.

```animacao
alarme-que-sobe-cpp
```

## Lançar e pegar

```cpp carga.cpp
#include <print>
#include <stdexcept>
#include <string>

int ler_fase(const std::string& texto) {
  int fase = std::stoi(texto);
  if (fase < 1 || fase > 9) throw std::out_of_range("fase " + texto + " não existe");
  return fase;
}

int main() {
  for (const char* texto : {"3", "42", "abc"}) {
    try {
      int fase = ler_fase(texto);
      std::println("fase {}", fase);
    } catch (const std::out_of_range& e) {
      std::println("fora do limite: {}", e.what());
    } catch (const std::exception& e) {
      std::println("outro problema: {}", e.what());
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra carga.cpp -o carga && ./carga
```

```text saída
fase 3
fora do limite: fase 42 não existe
outro problema: stoi
```

- O `try` marca o trecho vigiado. Se algo dentro dele lançar, o resto do trecho é **pulado**.
- Os `catch` são testados **na ordem**. O mais específico vem antes.
- `e.what()` traz a mensagem. Em `"abc"`, quem lançou foi o `std::stoi` da biblioteca, e a mensagem dele é só o nome da função. Uma mensagem sua ajuda mais.
- Capture com `const ...&`. Por valor, a exceção seria [cortada](/conceitos/heranca-em-cpp) para o tipo da base.

## O que acontece no caminho

```cpp subida.cpp
#include <print>
#include <stdexcept>
#include <string>

struct Maquina {
  std::string nome;
  explicit Maquina(std::string n) : nome(n) { std::println("liga {}", nome); }
  ~Maquina() { std::println("desliga {}", nome); }
};

void porao() {
  Maquina serra("serra");
  throw std::runtime_error("fumaça no porão");
}

void terreo() {
  Maquina torno("torno");
  porao();
  std::println("esta linha nunca aparece");
}

int main() {
  try {
    terreo();
  } catch (const std::exception& e) {
    std::println("portaria recebeu: {}", e.what());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra subida.cpp -o subida && ./subida
```

```text saída
liga torno
liga serra
desliga serra
desliga torno
portaria recebeu: fumaça no porão
```

A função `terreo` não tem uma linha sobre erros, e mesmo assim o torno foi desligado. Os [destrutores](/conceitos/construtores-e-destrutores-em-cpp) rodam na subida, um por um. Por isso a dupla exceção e [RAII](/conceitos/raii-em-cpp) funciona tão bem: quem segura algo devolve sozinho.

## Ninguém pegou

```cpp solta.cpp
#include <stdexcept>

int main() {
  throw std::runtime_error("sem ninguém na portaria");
}
```

```bash
g++ -std=c++23 solta.cpp -o solta && ./solta
```

```text saída
terminate called after throwing an instance of 'std::runtime_error'
  what():  sem ninguém na portaria
```

Sem um `catch`, o programa termina na hora. Ponha ao menos um na `main`, para gravar a mensagem em um arquivo antes de fechar.

## noexcept: a promessa

```cpp promessa.cpp
#include <print>
#include <vector>

struct Com {
  Com() = default;
  Com(const Com&) { std::print("copia "); }
  Com(Com&&) noexcept { std::print("leva "); }
};

struct Sem {
  Sem() = default;
  Sem(const Sem&) { std::print("copia "); }
  Sem(Sem&&) { std::print("leva "); }
};

int main() {
  std::vector<Com> a(2);
  a.reserve(10);
  std::println("<- com noexcept");

  std::vector<Sem> b(2);
  b.reserve(10);
  std::println("<- sem noexcept");
}
```

```bash
g++ -std=c++23 -Wall -Wextra promessa.cpp -o promessa && ./promessa
```

```text saída
leva leva <- com noexcept
copia copia <- sem noexcept
```

As duas classes sabem ser movidas. Quando o `vector` precisa mudar os itens de lugar, ele só usa a movimentação **se ela prometer que não falha**. Sem a promessa, ele copia, por segurança: se algo falhar no meio, os originais ainda estão inteiros.

| Marque `noexcept` | Não marque |
| --- | --- |
| Movimentação e troca (`swap`) | Funções que alocam memória |
| Leituras como `vida() const` | Funções que leem arquivo |
| Destrutores já são, sem escrever | Funções que talvez um dia possam falhar |

Quebrar a promessa não gera erro de compilação. O programa termina no ato, com `std::terminate`.

## E nos jogos?

Lançar uma exceção custa caro. Em uma medição feita aqui, lançar e pegar levou umas mil vezes o tempo de devolver um `bool`; na sua máquina o número muda. Quando nada é lançado, o custo é quase zero. Por isso elas não servem para o que acontece toda hora.

```ramos
Que tipo de falha é esta?
Acontece no jogo normal: bateu na parede, não achou a chave -> Um if, um bool ou um optional
Pode falhar e quem chamou decide: abrir um jogo salvo -> expected
Não dá para continuar: faltou o arquivo principal -> Exceção, com catch na main
É erro de quem programou: índice impossível -> assert
```

Muitos estúdios compilam com as exceções **desligadas** (`-fno-exceptions`), e a Unreal vem assim de fábrica. Aí `throw` nem compila, e o erro volta como valor, com [std::expected](/conceitos/optional-variant-e-expected-em-cpp).

> [!nao] Criar a sua
>
> Herde de `std::runtime_error` e ganhe o `what()` pronto: `struct ErroDeFase : std::runtime_error { using std::runtime_error::runtime_error; };`. Vale a pena quando alguém vai capturar **só** esse tipo.

> [!atencao] catch vazio
>
> `catch (...) {}` pega tudo e não conta a ninguém. O jogo segue com dados pela metade e quebra dez minutos depois, longe da causa. Se não sabe o que fazer com o erro, deixe ele subir.
