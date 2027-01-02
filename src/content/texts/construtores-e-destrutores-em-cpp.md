> [!definicao]
>
> O **construtor** é a função que roda sozinha quando um objeto **nasce**: ela garante que ele comece a vida em ordem. O **destrutor** roda sozinho quando o objeto **morre**: ele guarda as ferramentas e apaga a luz.

> [!analogia] A barraca de camping
>
> Ninguém entra em uma barraca pela metade. Primeiro se armam as varetas, depois se estica a lona, e **aí** a barraca existe. Na hora de ir embora, desmonta-se na **ordem contrária**: lona, depois varetas. Se alguém esquecer de desmontar, a barraca fica no terreno para sempre.

```animacao
barraca-de-camping-cpp
```

## Nascer e morrer, na tela

```cpp vida.cpp
#include <print>
#include <string>

class Robo {
public:
  Robo(std::string nome) : nome_(nome) {
    std::println("{} ligou", nome_);
  }

  ~Robo() {
    std::println("{} desligou", nome_);
  }

private:
  std::string nome_;
};

int main() {
  Robo faisca("Faísca");
  {
    Robo visita("Visita");
    std::println("dentro do bloco");
  }
  Robo pingo("Pingo");
  std::println("fim da main");
}
```

```bash
g++ -std=c++23 -Wall -Wextra vida.cpp -o vida && ./vida
```

```text saída
Faísca ligou
Visita ligou
dentro do bloco
Visita desligou
Pingo ligou
fim da main
Pingo desligou
Faísca desligou
```

- `Robo(std::string nome)` é o construtor. Ele tem o **nome da classe** e não tem tipo de retorno, nem `void`.
- `: nome_(nome)` preenche o campo antes de o corpo rodar. Ela se chama lista de inicialização e tem [artigo próprio](/conceitos/lista-de-inicializacao-e-ordem-dos-membros-em-cpp).
- `~Robo()` é o destrutor. O til lembra "o contrário de". Ele nunca recebe parâmetros, e você quase nunca o chama: a chave que fecha o bloco faz isso.

Olhe as últimas linhas. Pingo nasceu depois de Faísca e morreu **antes**. Como as varetas e a lona, desmonta-se do último para o primeiro.

## Vários jeitos de nascer

Uma classe pode ter mais de um construtor, e um pode chamar o outro:

```cpp jeitos.cpp
#include <print>
#include <string>

class Bateria {
public:
  Bateria() : Bateria(100) {}
  explicit Bateria(int carga) : carga_(carga) {}

  void mostrar() { std::println("carga {}", carga_); }

private:
  int carga_;
};

int main() {
  Bateria nova;
  Bateria usada(35);
  nova.mostrar();
  usada.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra jeitos.cpp -o jeitos && ./jeitos
```

```text saída
carga 100
carga 35
```

`Bateria()` sem nada é o **construtor padrão**: o que roda em `Bateria nova;`. Ele repassa o trabalho para o outro, com 100. Assim a regra de montagem fica escrita uma vez.

## Para que serve o explicit

Um construtor de um parâmetro funciona também como **conversor escondido**. Sem `explicit`, este programa compila:

```cpp escondido.cpp
#include <print>

struct Bateria {
  Bateria(int c) : carga(c) {}
  int carga;
};

void instalar(Bateria b) { std::println("bateria de carga {}", b.carga); }

int main() {
  int slot = 2;
  instalar(slot);
}
```

```bash
g++ -std=c++23 -Wall -Wextra escondido.cpp -o escondido && ./escondido
```

```text saída
bateria de carga 2
```

A intenção era passar uma bateria, e foi passado o número da vaga. O compilador fabricou uma bateria de carga 2 sem avisar. Com `explicit`, o mesmo código para na compilação:

```cpp barrado.cpp
struct Bateria {
  explicit Bateria(int c) : carga(c) {}
  int carga;
};

void instalar(Bateria) {}

int main() {
  int slot = 2;
  instalar(slot);
}
```

```bash
g++ -std=c++23 barrado.cpp -o barrado
```

```text saída
barrado.cpp:10:12: error: could not convert ‘slot’ from ‘int’ to ‘Bateria’
```

## Quando não escrever nenhum

```cpp padrao.cpp
#include <print>
#include <string>

struct Fase {
  std::string nome = "Porão";
  int baterias = 5;
};

int main() {
  Fase primeira;
  std::println("{} com {} baterias", primeira.nome, primeira.baterias);
}
```

```bash
g++ -std=c++23 -Wall -Wextra padrao.cpp -o padrao && ./padrao
```

```text saída
Porão com 5 baterias
```

Os valores iniciais já dizem como uma fase nasce. E o texto `nome` sabe devolver a própria memória. O destrutor só é necessário quando a classe segura algo que **precisa ser devolvido**: um arquivo, uma janela, uma conexão. Essa técnica se chama [RAII](/conceitos/raii-em-cpp), e escrever um destrutor puxa outras obrigações, listadas na [regra dos zero, três e cinco](/conceitos/regra-dos-zero-tres-e-cinco-em-cpp).

> [!nao] Escreveu um construtor, perdeu o de graça
>
> A linguagem só dá o construtor sem parâmetros enquanto você não escreve nenhum. Depois do primeiro, `Robo r;` deixa de compilar. Para ter os dois, acrescente `Robo() = default;`.

> [!atencao] Parênteses vazios não criam objeto
>
> `Bateria nova();` parece criar uma bateria, mas declara uma **função** chamada `nova` que devolve uma bateria. Use `Bateria nova;` ou `Bateria nova{};`.
