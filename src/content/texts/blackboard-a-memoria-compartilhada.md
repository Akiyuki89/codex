> [!definicao]
>
> O **blackboard** (quadro-negro, em inglês) é o lugar onde a IA anota **o que sabe**: "o Faísca foi visto em (12, 4)", "bateria em 30%". Visão e audição escrevem. A árvore de comportamento, a máquina de estados ou qualquer outra decisão lê.

> [!analogia] Os bilhetes na geladeira
>
> Na porta da geladeira a família prende bilhetes: "acabou o leite", "a chave está com a Bia". Quem percebe, escreve. Quem vai ao mercado, lê. Um não precisa encontrar o outro. E todo mundo olha **a data**: "volto em dez minutos", escrito na semana passada, vai para o lixo.

```animacao
bilhetes-na-geladeira-cpp
```

## O problema dos fios cruzados

Sem o quadro, a visão chama a perseguição, a audição chama a busca, e a perseguição pergunta à visão onde o Faísca estava. Cada parte nova se liga a todas as antigas. Com o quadro no meio, cada uma se liga **só a ele**:

| Quem escreve | O que escreve | Quem lê |
| --- | --- | --- |
| Visão | Última posição vista | Perseguir, procurar |
| Audição | De onde veio o barulho | Investigar |
| Bateria | Carga atual | Recarregar |
| O colega | "Estou cercando pela esquerda" | Os outros do grupo |

## Chaves com tipo

Cada anotação pode ter um tipo diferente: posição, número, texto. O `std::any`, parente do que vimos em [type erasure](/conceitos/type-erasure-em-cpp), guarda qualquer um. Para ninguém pedir uma posição e receber um número, a **chave** carrega o tipo junto com o nome:

```cpp quadro.h
#pragma once
#include <any>
#include <limits>
#include <optional>
#include <string>
#include <string_view>
#include <unordered_map>

template <class T>
struct Chave { std::string_view nome; };          // o nome do bilhete e o tipo do que está nele

class Quadro {
 public:
  explicit Quadro(const Quadro* grupo = nullptr) : grupo_(grupo) {}

  template <class T>
  void escrever(Chave<T> c, T valor, float agora) {
    dados_[std::string(c.nome)] = {std::move(valor), agora};
  }

  // Só devolve se existir e não for mais velho que a validade.
  template <class T>
  std::optional<T> ler(Chave<T> c, float agora, float validade = std::numeric_limits<float>::infinity()) const {
    if (auto it = dados_.find(std::string(c.nome)); it != dados_.end() && agora - it->second.quando <= validade)
      return std::any_cast<T>(it->second.valor);
    return grupo_ ? grupo_->ler(c, agora, validade) : std::nullopt;   // pergunta ao quadro do grupo
  }
  void apagar(std::string_view nome) { dados_.erase(std::string(nome)); }

 private:
  struct Bilhete { std::any valor; float quando; };
  std::unordered_map<std::string, Bilhete> dados_;
  const Quadro* grupo_;
};
```

O `optional` obriga quem lê a tratar o caso "ninguém anotou nada". A validade cuida do bilhete velho.

## Dois aspiradores, um aviso

```cpp main.cpp
#include <print>
#include "quadro.h"

struct V2 { float x, y; };

namespace chave {                                 // todas as chaves em um lugar só
constexpr Chave<V2> faiscaVisto{"faisca_visto"};
constexpr Chave<int> bateria{"bateria"};
}

void decidir(std::string_view quem, const Quadro& q, float agora) {
  auto visto = q.ler(chave::faiscaVisto, agora, 5);          // vale por 5 segundos
  int bateria = q.ler(chave::bateria, agora).value_or(100);
  std::print("{:>4.1f} s  {:<5} ", agora, quem);
  if (bateria < 20) std::println("recarrega ({}%)", bateria);
  else if (visto) std::println("vai até ({}, {})", visto->x, visto->y);
  else std::println("patrulha");
}

int main() {
  Quadro grupo;
  Quadro ana(&grupo), beto(&grupo);               // cada um tem o seu, e os dois enxergam o do grupo
  beto.escrever(chave::bateria, 15, 0);

  decidir("Ana", ana, 0);
  grupo.escrever(chave::faiscaVisto, V2{12, 4}, 1);          // um terceiro viu e avisou
  decidir("Ana", ana, 2);
  decidir("Beto", beto, 2);
  beto.escrever(chave::bateria, 90, 4);
  decidir("Beto", beto, 4);
  decidir("Ana", ana, 9);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
 0.0 s  Ana   patrulha
 2.0 s  Ana   vai até (12, 4)
 2.0 s  Beto  recarrega (15%)
 4.0 s  Beto  vai até (12, 4)
 9.0 s  Ana   patrulha
```

Aos 2 segundos, Ana foi atrás de algo que **não viu**: leu no quadro do grupo. Beto também sabia, mas a bateria falou mais alto. Aos 9, o aviso tinha 8 segundos de idade e deixou de valer.

Se alguém escrever `chave::bateria` com um `V2`, o programa nem compila. O erro aparece na mesa de quem errou, e não na fase 7.

## O que guardar, e o que não

| Guarde | Não guarde |
| --- | --- |
| O que foi **percebido**, mesmo que esteja errado | A verdade do mundo que o inimigo não poderia saber |
| Última posição vista e a hora | Ponteiro direto para o jogador |
| O alvo escolhido | Contas que saem de outras já anotadas |

A primeira linha é o coração da ideia. Se o inimigo lê a posição real do Faísca, ele trapaceia, e a pessoa percebe: "ele me achou atrás da parede". Lendo a anotação, ele corre até onde **acha** que o herói está.

## Avisar quando muda

Em vez de reler o quadro em toda decisão, a árvore pode pedir para ser avisada quando uma chave mudar. É o padrão [Observer](/conceitos/observer-e-sistema-de-eventos-em-cpp). A Unreal trabalha assim: a árvore fica parada no galho atual até uma chave observada mudar.

> [!nao] Mais depressa
>
> Procurar por texto em todo quadro pesa com centenas de inimigos. A troca é dar um número a cada chave e usar um vetor no lugar do mapa. A forma de usar não muda.

> [!atencao] O quadro que virou depósito
>
> Depois de um ano, há 200 chaves e ninguém sabe quem escreve cada uma. Mantenha todas declaradas em um arquivo só, com uma linha dizendo quem escreve e quem lê.
