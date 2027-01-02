> [!definicao]
>
> **`std::unique_ptr`** é um ponteiro que também é **dono**. Só existe um por objeto. Quando ele morre, o objeto morre junto, sem ninguém escrever `delete`. A ideia geral está em [RAII e ponteiros inteligentes](/conceitos/raii-em-cpp); aqui está o uso no dia a dia.

> [!analogia] A chave única do armário
>
> O armário de ferramentas tem **uma chave só**, e o chaveiro se recusa a fazer cópia. Quem está com ela é o responsável. Pode **entregar** a chave a outra pessoa, e a partir daí o responsável é o outro. Pode abrir o armário para um colega **usar** a serra, sem entregar a chave. E, quando o responsável vai embora de vez, o armário é esvaziado.

```animacao
chave-unica-do-armario-cpp
```

## Criar, usar, largar

```cpp chave.cpp
#include <memory>
#include <print>
#include <string>

struct Arma {
  std::string nome;
  ~Arma() { std::println("  ({} foi descartada)", nome); }
};

int main() {
  auto arma = std::make_unique<Arma>("raio");
  std::println("{}", arma->nome);

  arma = std::make_unique<Arma>("bumerangue");
  std::println("{}", arma->nome);

  arma.reset();
  std::println("tenho arma? {}", arma != nullptr);
}
```

```bash
g++ -std=c++23 -Wall -Wextra chave.cpp -o chave && ./chave
```

```text saída
raio
  (raio foi descartada)
bumerangue
  (bumerangue foi descartada)
tenho arma? false
```

Ao receber uma arma nova, ele descartou a antiga sozinho. O `reset()` larga sem pegar outra. A seta e o `*` funcionam como em um ponteiro comum.

## Não há cópia da chave

```cpp copia.cpp
#include <memory>

int main() {
  auto a = std::make_unique<int>(5);
  auto b = a;
}
```

```bash
g++ -std=c++23 copia.cpp -o copia 2>&1 | grep -o "error: use of deleted function"
```

```text saída
error: use of deleted function
```

Ainda bem: com duas chaves, os dois donos tentariam esvaziar o armário. Para **entregar**, diga que é de propósito:

```cpp entrega.cpp
#include <memory>
#include <print>

int main() {
  auto a = std::make_unique<int>(5);
  auto b = std::move(a);

  std::println("a tem algo? {}", a != nullptr);
  std::println("b tem {}", *b);
}
```

```bash
g++ -std=c++23 -Wall -Wextra entrega.cpp -o entrega && ./entrega
```

```text saída
a tem algo? false
b tem 5
```

Depois da entrega, `a` ficou com `nullptr`. O `std::move` tem [artigo próprio](/conceitos/lvalue-rvalue-e-move-em-cpp).

## Conversar com funções

O tipo do parâmetro conta o que a função pretende:

| A função recebe | Está dizendo |
| --- | --- |
| `const Arma&` | "Só quero olhar" |
| `Arma&` | "Vou mexer, e a arma continua sua" |
| `Arma*` | "Vou usar, se houver uma" |
| `std::unique_ptr<Arma>` | "**Passe a chave.** Agora é minha" |

E uma função que **fabrica** devolve um `unique_ptr`:

```cpp fabrica.cpp
#include <memory>
#include <print>
#include <string>
#include <vector>

struct Inimigo {
  std::string nome;
  int vida;
};

std::unique_ptr<Inimigo> criar(const std::string& nome, int vida) {
  return std::make_unique<Inimigo>(nome, vida);
}

void machucar(Inimigo& alvo, int dano) { alvo.vida -= dano; }

int main() {
  std::vector<std::unique_ptr<Inimigo>> sala;
  sala.push_back(criar("aspirador", 30));
  sala.push_back(criar("gato", 5));

  for (auto& e : sala) machucar(*e, 10);
  std::erase_if(sala, [](const auto& e) { return e->vida <= 0; });

  for (const auto& e : sala) std::println("{} com {}", e->nome, e->vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra fabrica.cpp -o fabrica && ./fabrica
```

```text saída
aspirador com 20
```

O gato saiu da lista e a memória dele foi devolvida no mesmo instante. No `return`, não precisa de `std::move`: o compilador já entrega.

Uma vantagem dessa lista: quando ela cresce, mudam de lugar **as chaves**, e não os inimigos. O endereço de cada inimigo continua valendo enquanto ele viver.

## Não custa a mais

Um `unique_ptr` ocupa os mesmos 8 bytes de um ponteiro comum e, com otimização, o acesso também é igual. Você vê a medida, ao lado da do `shared_ptr`, no [artigo seguinte](/conceitos/shared-ptr-e-weak-ptr-em-cpp).

## Coisas que não são memória

Bibliotecas em C entregam um ponteiro e uma função para fechar. Dá para ensinar o `unique_ptr` a chamá-la:

```cpp arquivo.cpp
#include <cstdio>
#include <memory>
#include <print>

struct Fechar {
  void operator()(std::FILE* f) const {
    std::fclose(f);
    std::println("arquivo fechado");
  }
};

using Arquivo = std::unique_ptr<std::FILE, Fechar>;

int main() {
  Arquivo f(std::fopen("recorde.txt", "w"));
  if (!f) return 1;
  std::println(f.get(), "300");
  std::println("gravei");
}
```

```bash
g++ -std=c++23 -Wall -Wextra arquivo.cpp -o arquivo && ./arquivo
```

```text saída
gravei
arquivo fechado
```

O `f.get()` empresta o ponteiro comum a quem só conhece o jeito antigo. A mesma receita serve para janelas, texturas e sons.

> [!nao] get e release não são iguais
>
> `get()` mostra o endereço e continua dono. `release()` **larga a posse** e devolve o ponteiro comum: a partir dali, a devolução é problema seu. Quase sempre você quer o primeiro.

> [!atencao] Nunca dois donos para o mesmo endereço
>
> `std::unique_ptr<Arma> b(a.get());` compila e cria dois donos. O segundo a morrer devolve o que já foi devolvido. Só crie um `unique_ptr` a partir de `make_unique` ou de um ponteiro que acabou de ser entregue a você.
