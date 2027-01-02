> [!definicao]
>
> **Sobrecarga** é ter várias funções com o **mesmo nome** e parâmetros diferentes. **Valor padrão** é um valor que o parâmetro assume quando você não passa nada. Os dois servem para quem chama escrever menos.

> [!analogia] O verbo abrir
>
> "Abrir" a porta é girar a maçaneta. "Abrir" a lata é usar o abridor. "Abrir" o livro é virar a capa. Um verbo só, e **ninguém se confunde**, porque o que vem depois deixa claro. E, na padaria, quem pede "um café" recebe o pequeno, sem açúcar: é o **padrão da casa**. Quem quer diferente, avisa.

```animacao
o-verbo-abrir-cpp
```

## Um nome, várias formas

```cpp ganhar.cpp
#include <print>
#include <string>

void ganhar(int pontos) {
  std::println("+{} pontos", pontos);
}

void ganhar(const std::string& item) {
  std::println("ganhou o item {}", item);
}

void ganhar(const std::string& item, int quantos) {
  std::println("ganhou {}x {}", quantos, item);
}

int main() {
  ganhar(50);
  ganhar("mola");
  ganhar("bateria", 3);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ganhar.cpp -o ganhar && ./ganhar
```

```text saída
+50 pontos
ganhou o item mola
ganhou 3x bateria
```

Sem sobrecarga, seriam `ganharPontos`, `ganharItem` e `ganharVariosItens`. Às vezes isso é até melhor: junte sob o mesmo nome só o que é **a mesma ideia**.

## O que diferencia

| Diferença | Vale? |
| --- | --- |
| Quantidade de parâmetros | Sim |
| Tipo dos parâmetros | Sim |
| Ordem dos tipos | Sim, mas confunde quem lê |
| Nome do parâmetro | Não |
| Só o tipo do retorno | Não |

O último caso em código:

```cpp retorno.cpp
int vida() { return 100; }
double vida() { return 100.0; }

int main() {}
```

```bash
g++ -std=c++23 retorno.cpp -o retorno 2>&1 | grep error
```

```text saída
retorno.cpp:2:8: error: ambiguating new declaration of ‘double vida()’
```

Faz sentido: em uma linha com só `vida();`, não haveria como saber qual das duas.

## Como ele escolhe

**A fila de preferências**

```fluxo
Tipo igual | ganhar(50) com um int
Promoção | char vira int, float vira double
Conversão | int vira double, double vira int
Ninguém serve, ou há empate | Erro
```

O empate aparece quando duas opções estão no mesmo degrau:

```cpp empate.cpp
void pular(float) {}
void pular(long) {}

int main() {
  pular(3);
}
```

```bash
g++ -std=c++23 empate.cpp -o empate 2>&1 | grep error
```

```text saída
empate.cpp:5:8: error: call of overloaded ‘pular(int)’ is ambiguous
```

Um `int` vira `float` ou `long` com o mesmo esforço, e ele se recusa a adivinhar. Resolva dizendo o tipo: `pular(3.0f)` ou `pular(3L)`.

## Valores padrão

```cpp padrao.cpp
#include <print>
#include <string>

void criarInimigo(const std::string& nome, int vida = 10, double velocidade = 1.0) {
  std::println("{}: vida {}, velocidade {}", nome, vida, velocidade);
}

int main() {
  criarInimigo("aspirador");
  criarInimigo("aspirador gigante", 50);
  criarInimigo("gato", 5, 3.5);
}
```

```bash
g++ -std=c++23 -Wall -Wextra padrao.cpp -o padrao && ./padrao
```

```text saída
aspirador: vida 10, velocidade 1
aspirador gigante: vida 50, velocidade 1
gato: vida 5, velocidade 3.5
```

Duas regras:

1. Os padrões ficam **no fim** da lista. Depois do primeiro parâmetro com padrão, todos os outros precisam ter.
2. Não dá para pular um do meio. Para mudar só a velocidade, você tem de repetir a vida: `criarInimigo("gato", 10, 3.5)`.

## Dar nome aos parâmetros

O C++ não tem "chamar pelo nome do parâmetro". Quando os padrões são muitos, uma `struct` resolve melhor:

```cpp nomeado.cpp
#include <print>
#include <string>

struct ConfigInimigo {
  std::string nome;
  int vida = 10;
  double velocidade = 1.0;
};

void criar(const ConfigInimigo& c) {
  std::println("{}: vida {}, velocidade {}", c.nome, c.vida, c.velocidade);
}

int main() {
  criar({.nome = "gato", .velocidade = 3.5});
}
```

```bash
g++ -std=c++23 -Wall nomeado.cpp -o nomeado && ./nomeado
```

```text saída
gato: vida 10, velocidade 3.5
```

Agora o do meio pode ficar de fora, e a chamada se explica sozinha. Essa escrita com ponto se chama **inicialização designada** e chegou no C++20. Os campos precisam vir na ordem em que foram declarados.

> [!atencao] Sobrecarga com bool pega textos
>
> Com `void log(bool)` e `void log(std::string)`, a chamada `log("oi")` escolhe a do **bool**. Um texto entre aspas é, por dentro, um ponteiro, e ponteiro vira `bool` com menos esforço do que vira `std::string`.
