> [!definicao]
>
> **Copiar** um objeto é criar outro com o mesmo conteúdo. **Mover** é passar o conteúdo de um para o outro, sem duplicar. A movimentação chegou no C++11 e mudou a velocidade da linguagem sem que ninguém precisasse reescrever os programas.

> [!analogia] O álbum de fotos
>
> Sua prima quer o álbum de fotos da família, com mil fotos. Você pode **mandar reproduzir** foto por foto: demora, custa caro, e no fim há dois álbuns. Ou pode **entregar o álbum**: um segundo, nenhum gasto. A sua estante fica com um espaço vazio, mas a estante continua lá, pronta para outro álbum.

```animacao
album-de-fotos-cpp
```

## Ver acontecer

```cpp album.cpp
#include <print>
#include <utility>
#include <vector>

int main() {
  std::vector<int> minha{1, 2, 3};

  std::vector<int> copia = minha;
  std::println("copiei:  minha {}, copia {}", minha, copia);

  std::vector<int> dela = std::move(minha);
  std::println("entreguei: minha {}, dela {}", minha, dela);

  minha = {9};
  std::println("estante reutilizada: {}", minha);
}
```

```bash
g++ -std=c++23 -Wall -Wextra album.cpp -o album && ./album
```

```text saída
copiei:  minha [1, 2, 3], copia [1, 2, 3]
entreguei: minha [], dela [1, 2, 3]
estante reutilizada: [9]
```

O `std::move` é o aviso "**pode levar**". O que ele faz por dentro está em [lvalue, rvalue e std::move](/conceitos/lvalue-rvalue-e-move-em-cpp).

## Por que mover é rápido

Um `std::vector` é uma ficha pequena que aponta para o conteúdo, no heap. Copiar duplica o conteúdo. Mover copia **só a ficha** e apaga a antiga:

**Copiar mil fotos**

```fluxo
Pedir espaço | Um bloco novo no heap
Copiar item por item | Mil vezes
Resultado | Dois blocos, duas fichas
```

**Entregar o álbum**

```fluxo
Copiar a ficha | Três números
Esvaziar a ficha antiga | Três números
Resultado | Um bloco, outro dono
```

Meça na sua máquina:

```cpp tempo.cpp
#include <chrono>
#include <print>
#include <vector>

double microssegundos(auto acao) {
  auto inicio = std::chrono::steady_clock::now();
  acao();
  return std::chrono::duration<double, std::micro>(std::chrono::steady_clock::now() - inicio).count();
}

int main() {
  std::vector<int> mapa(10'000'000, 1);
  std::vector<int> a, b;

  double copiar = microssegundos([&] { a = mapa; });
  double mover = microssegundos([&] { b = std::move(mapa); });

  std::println("copiar demorou mais de mil vezes o tempo de mover? {}", copiar > 1000 * mover);
  std::println("{} itens chegaram", b.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra -O2 tempo.cpp -o tempo && ./tempo
```

```text saída
copiar demorou mais de mil vezes o tempo de mover? true
10000000 itens chegaram
```

Com dez milhões de números, a cópia leva milissegundos. A entrega leva menos de um microssegundo, e levaria o mesmo com um bilhão.

## Quem ganha e quem não ganha

| Tipo | Mover ajuda? | Por quê |
| --- | --- | --- |
| `std::vector`, `std::map` | Muito | O conteúdo está no heap |
| `std::string` comprida | Muito | Idem |
| `std::string` curtinha | Nada | O texto cabe dentro da própria ficha |
| `int`, `double`, `bool` | Nada | Mover é copiar |
| `struct` com três números | Nada | Não há o que entregar |
| `std::unique_ptr` | **Só** dá para mover | Copiar é proibido |

## Quando o C++ move sozinho

Você não precisa pedir nestes casos:

- Ao **devolver** uma variável local de uma função.
- Ao passar um valor **temporário**, como em `lista.push_back(criarInimigo())`.
- Quando um `std::vector` cresce e muda os itens de lugar.

E precisa pedir, com `std::move`, quando entrega uma **variável com nome** que não vai mais usar:

```cpp entrega.cpp
#include <print>
#include <string>
#include <vector>

struct Registro {
  std::vector<std::string> linhas;
  void guardar(std::string linha) { linhas.push_back(std::move(linha)); }
};

int main() {
  Registro r;
  std::string fala = "Faísca achou a bateria atrás do armário velho";

  r.guardar(fala);
  r.guardar(std::move(fala));

  std::println("{} linhas guardadas", r.linhas.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra entrega.cpp -o entrega && ./entrega
```

```text saída
2 linhas guardadas
```

Essa `guardar` é uma receita muito usada: receber **por valor** e mover para o lugar final. Quem quer ficar com o original manda uma cópia; quem não precisa mais, entrega.

## E o objeto que ficou

Depois de movido, ele está **válido, mas sem conteúdo garantido**. Pode ser destruído e pode receber outro valor. Não leia o que havia nele: no `std::vector` costuma sobrar uma lista vazia, mas a regra geral não promete isso.

> [!atencao] Cópia escondida
>
> `for (auto inimigo : lista)` copia cada inimigo, com nome e tudo. `auto x = objeto.nome();` copia se o método devolve referência. Cada uma parece inocente, e juntas comem o tempo do quadro. Na dúvida, `const auto&`.
