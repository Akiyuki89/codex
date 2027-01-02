> [!definicao]
>
> **Camadas** são etiquetas que dizem quais formas podem bater em quais. Um **gatilho** (*trigger*, ou *sensor*) é uma forma que percebe quem entra nela e **não empurra**: serve para portas automáticas, baterias no chão e linhas de chegada.

> [!analogia] A vitrine e o sininho
>
> Na loja de doces, a **vitrine** barra as mãos e deixa passar a luz. Não é que o vidro seja forte ou fraco: ele foi feito para uma coisa e não para a outra. Já na porta há um **sininho**. Ele não barra ninguém. Só avisa, uma vez, que alguém entrou.

```animacao
vitrine-e-sininho-cpp
```

## O que sou e em que bato

Cada forma leva dois números, usados [bit a bit](/conceitos/operadores-de-bits-e-flags-em-cpp). A **categoria** diz o que ela é. A **máscara** diz em que ela bate. Só há colisão se **cada um aparecer na máscara do outro**.

```cpp camadas.cpp
#include <array>
#include <cstdint>
#include <print>

enum Camada : std::uint32_t {
  CENARIO = 1u << 0,
  HEROI = 1u << 1,
  INIMIGO = 1u << 2,
  TIRO_HEROI = 1u << 3,
  ITEM = 1u << 4,
};

struct Filtro { const char* nome; std::uint32_t souEu, batoEm; };

bool batem(const Filtro& a, const Filtro& b) {
  return (a.batoEm & b.souEu) != 0 && (b.batoEm & a.souEu) != 0;
}

int main() {
  const std::array<Filtro, 5> f{{
      {"cenário", CENARIO, ~0u},                               // bate em tudo
      {"herói", HEROI, CENARIO | INIMIGO | ITEM},
      {"inimigo", INIMIGO, CENARIO | HEROI | TIRO_HEROI},      // inimigos não se esbarram
      {"tiro", TIRO_HEROI, CENARIO | INIMIGO},                 // não acerta quem atirou
      {"item", ITEM, CENARIO | HEROI},
  }};
  std::print("{:<9}", "");
  for (const auto& b : f) std::print("{:<9}", b.nome);
  std::println("");
  for (const auto& a : f) {
    std::print("{:<9}", a.nome);
    for (const auto& b : f) std::print("{:<9}", batem(a, b) ? "bate" : "-");
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra camadas.cpp -o camadas && ./camadas
```

```text saída
         cenário  herói    inimigo  tiro     item     
cenário  bate     bate     bate     bate     bate     
herói    bate     -        bate     -        bate     
inimigo  bate     bate     -        bate     -        
tiro     bate     -        bate     -        -        
item     bate     bate     -        -        -        
```

A tabela impressa é simétrica: se o tiro bate no inimigo, o inimigo bate no tiro. Desenhe essa tabela **antes** de programar. É nela que se descobre que os inimigos ficariam presos uns nos outros em um corredor.

O filtro roda logo depois da [broad phase](/conceitos/broad-phase-e-narrow-phase), e por isso também é um ganho de desempenho: o par descartado não chega à conta cara.

## Gatilhos: entrou, está, saiu

A física responde a cada quadro "está dentro". O jogo quer saber quando **entrou**. A diferença entre a lista de agora e a do quadro anterior dá a resposta:

```cpp gatilho.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Gatilho {
  std::string nome;
  float esq, dir;
  std::vector<int> dentro;                       // quem estava aqui no último passo

  void conferir(const std::vector<float>& corpos, int quadro) {
    std::vector<int> agora;
    for (int i = 0; i < int(corpos.size()); ++i)
      if (corpos[size_t(i)] >= esq && corpos[size_t(i)] <= dir) agora.push_back(i);
    for (int i : agora)
      if (!std::ranges::contains(dentro, i)) std::println("quadro {:>2}: {} entrou em {}", quadro, i, nome);
    for (int i : dentro)
      if (!std::ranges::contains(agora, i)) std::println("quadro {:>2}: {} saiu de {}", quadro, i, nome);
    dentro = agora;
  }
};

int main() {
  Gatilho porta{"porta automática", 4, 6, {}};
  std::vector<float> corpos{0, 9};               // Faísca vem da esquerda, o aspirador da direita
  for (int q = 1; q <= 12; ++q) {
    corpos[0] += 0.7f;
    corpos[1] -= 0.5f;
    porta.conferir(corpos, q);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra gatilho.cpp -o gatilho && ./gatilho
```

```text saída
quadro  6: 0 entrou em porta automática
quadro  6: 1 entrou em porta automática
quadro  9: 0 saiu de porta automática
quadro 11: 1 saiu de porta automática
```

Repare que a porta só deve **fechar** quando a lista ficar vazia, e não quando o primeiro sair. Com uma variável `bool` no lugar da lista, a porta fecharia na cara de quem ainda está passando.

## Tratar depois, não durante

O aviso chega no meio do passo de física, enquanto ela percorre as próprias listas. Apagar um corpo ali é tirar a cadeira de quem está sentando. Duas regras evitam o problema:

1. Durante o passo, só **anote** o que aconteceu em uma fila.
2. Terminado o passo, percorra a fila e mude o mundo.

As bibliotecas novas já trabalham assim. A Box2D 3 devolve listas de acontecimentos depois do passo, em vez de chamar uma função sua no meio dele.

## Três nomes para a mesma ideia

| | Categoria | Gatilho |
| --- | --- | --- |
| Box2D | `categoryBits` e `maskBits` | `isSensor` |
| Unity | *Layer* e matriz de colisão | *Is Trigger* |
| Unreal | *Object Type* e *Channel* | *Overlap* |
| Godot | *Layer* e *Mask* | `Area2D` / `Area3D` |

> [!nao] Gatilho de bateria precisa de trava
>
> Duas formas do mesmo herói, o corpo e os pés, podem entrar no gatilho no mesmo quadro e contar a bateria duas vezes. Marque a bateria como `pega` no primeiro aviso e ignore o resto.

> [!atencao] Passar depressa demais
>
> Um herói em disparada pode estar antes do gatilho em um quadro e depois dele no seguinte. A linha de chegada não percebe. Faça o gatilho **largo**, ou use um [raio](/conceitos/raycast-e-consultas-em-jogos) da posição anterior à atual.
