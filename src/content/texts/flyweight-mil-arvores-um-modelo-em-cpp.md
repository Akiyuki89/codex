> [!definicao]
>
> **Flyweight** ("peso-mosca") é dividir o objeto em duas partes: o que é **igual em muitos** fica guardado uma vez só e é compartilhado; o que é **de cada um** fica no próprio objeto. Uma floresta de dez mil árvores tem dez mil posições e **um** modelo.

> [!analogia] A partitura do coral
>
> Trinta crianças vão cantar a mesma música. Dá para imprimir trinta livros inteiros. Ou **projetar a letra na parede** e entregar a cada uma um papelzinho: "fila 2, lugar 5, voz grave". Mudou uma palavra da música? Muda-se na parede, e todas cantam certo.

```animacao
partitura-do-coral-cpp
```

## A floresta pesada

```cpp peso.cpp
#include <print>
#include <vector>

struct ArvoreCheia {                       // cada uma com o seu modelo inteiro
  std::vector<float> vertices;             // 3.000 números
  float x, y, tamanho;
};

struct Modelo { std::vector<float> vertices; };
struct Arvore {                            // só o que é dela
  const Modelo* modelo;
  float x, y, tamanho;
};

int main() {
  const std::size_t n = 10'000, v = 3000;
  std::size_t cheia = n * (sizeof(ArvoreCheia) + v * sizeof(float));
  std::size_t leve = sizeof(Modelo) + v * sizeof(float) + n * sizeof(Arvore);
  std::println("um modelo para cada: {:.1f} MB", cheia / 1e6);
  std::println("um para todas:       {:.2f} MB", leve / 1e6);
}
```

```bash
g++ -std=c++23 -Wall -Wextra peso.cpp -o peso && ./peso
```

```text saída
um modelo para cada: 120.4 MB
um para todas:       0.25 MB
```

O modelo sozinho tem 12 mil bytes; cada árvore leve, 24. É a diferença entre não caber no celular e nem ser notada.

## O que vai para cada lado

| Igual em todas (a parede) | De cada uma (o papelzinho) |
| --- | --- |
| Modelo, textura, som do vento | Posição, giro, tamanho |
| Vida máxima, velocidade do tipo | Vida atual |
| Nome, descrição | Dono, estado |

A parte comum tem de ser **imutável**. Guarde-a como `const`: se alguém pintar "esta" árvore de vermelho mexendo no modelo, a floresta inteira fica vermelha.

## O catálogo

Falta garantir que o modelo seja carregado uma vez, mesmo que cem lugares o peçam. O catálogo anota o que já tem. Com [`std::weak_ptr`](/conceitos/shared-ptr-e-weak-ptr-em-cpp), ele não segura o que ninguém mais usa:

```cpp catalogo.cpp
#include <memory>
#include <print>
#include <string>
#include <unordered_map>
#include <vector>

struct Modelo {
  std::string nome;
  explicit Modelo(std::string n) : nome(std::move(n)) { std::println("  lendo {} do disco", nome); }
  ~Modelo() { std::println("  soltando {}", nome); }
};

class Catalogo {
 public:
  std::shared_ptr<const Modelo> pedir(const std::string& nome) {
    if (auto ja = guardados_[nome].lock()) return ja;          // alguém ainda usa: o mesmo
    auto novo = std::make_shared<const Modelo>(nome);
    guardados_[nome] = novo;
    return novo;
  }

 private:
  std::unordered_map<std::string, std::weak_ptr<const Modelo>> guardados_;
};

struct Arvore { std::shared_ptr<const Modelo> modelo; float x; };

int main() {
  Catalogo catalogo;
  {
    std::vector<Arvore> floresta;
    for (int i = 0; i < 1000; ++i) floresta.push_back({catalogo.pedir(i % 4 ? "pinheiro" : "ipê"), float(i)});
    std::println("{} árvores, {} usam o ipê", floresta.size(), floresta[0].modelo.use_count());
  }
  std::println("a fase acabou");
}
```

```bash
g++ -std=c++23 -Wall -Wextra catalogo.cpp -o catalogo && ./catalogo
```

```text saída
  lendo ipê do disco
  lendo pinheiro do disco
1000 árvores, 250 usam o ipê
  soltando ipê
  soltando pinheiro
a fase acabou
```

Mil árvores, duas leituras. Ao sair da fase, os modelos foram soltos sozinhos.

Em um jogo grande, mil `shared_ptr` têm um custo: cada cópia mexe em um contador dividido. O passo seguinte é trocar o ponteiro por um **número**, com um [gerenciador de recursos](/conceitos/gerenciador-de-recursos-em-jogos) que é o único dono.

## Nos mapas, sem perceber

Um [mapa de ladrilhos](/conceitos/mapas-de-ladrilhos-tilemaps) é Flyweight puro. A grade guarda **um número pequeno** por casa, e o desenho do ladrilho 7 existe uma vez. Um mapa de 1.000 por 1.000, com um byte por casa, ocupa 1 MB.

## A placa de vídeo agradece

A mesma separação vale no desenho. Em vez de mandar "desenhe uma árvore" dez mil vezes, manda-se o modelo uma vez e a lista de posições: "desenhe **este**, nestes dez mil lugares". É o *instancing*, em [Draw calls, lotes e instancing](/conceitos/draw-calls-lotes-e-instancing).

> [!atencao] Meça o que é comum
>
> Flyweight compensa quando a parte comum é **grande** e os objetos são **muitos**. Para dividir um `int` entre vinte moedas, o ponteiro de 8 bytes ocupa mais que o número que economizou.
