> [!definicao]
>
> **`std::bitset<N>`** é um conjunto de **N** chaves de sim ou não, guardadas em **um bit** cada. Ele faz o trabalho dos [operadores de bits](/conceitos/operadores-de-bits-e-flags-em-cpp) com métodos que têm nome: ligar, desligar, perguntar, contar.

> [!analogia] O cartão de furinhos
>
> O cartão da sorveteria tem dez casas. A cada sorvete, a moça **fura** uma. Quer saber se a terceira já foi? Olhe se há furo. Quantas faltam? Conte. E para ver o que dois cartões têm em comum, ponha um **em cima do outro** contra a luz: só passa luz onde os **dois** estão furados.

```animacao
cartao-de-furinhos-cpp
```

## As conquistas do jogador

```cpp conquistas.cpp
#include <bitset>
#include <print>
#include <utility>

enum class Conquista { primeira_bateria, sem_dano, cem_baterias, achou_segredo, total };

class Conquistas {
public:
  void ganhar(Conquista c) { feitas_.set(std::to_underlying(c)); }
  bool tem(Conquista c) const { return feitas_.test(std::to_underlying(c)); }
  int quantas() const { return static_cast<int>(feitas_.count()); }
  bool todas() const { return feitas_.all(); }
  auto texto() const { return feitas_.to_string(); }

private:
  std::bitset<std::to_underlying(Conquista::total)> feitas_;
};

int main() {
  Conquistas c;
  c.ganhar(Conquista::primeira_bateria);
  c.ganhar(Conquista::achou_segredo);
  c.ganhar(Conquista::achou_segredo);

  std::println("segredo? {}", c.tem(Conquista::achou_segredo));
  std::println("sem dano? {}", c.tem(Conquista::sem_dano));
  std::println("{} de {}", c.quantas(), std::to_underlying(Conquista::total));
  std::println("todas? {}, em bits {}", c.todas(), c.texto());
}
```

```bash
g++ -std=c++23 -Wall -Wextra conquistas.cpp -o conquistas && ./conquistas
```

```text saída
segredo? true
sem dano? false
2 de 4
todas? false, em bits 1001
```

- O `enum class` dá nome a cada casa. O último, `total`, conta quantas há: acrescentar uma conquista antes dele aumenta o cartão sozinho.
- `std::to_underlying` transforma o nome no número dele.
- Ganhar duas vezes não muda nada: a casa já estava furada.
- Nos bits, a posição zero fica **à direita**, como as unidades em um número.

## Comparar cartões inteiros

```cpp portas.cpp
#include <bitset>
#include <print>

int main() {
  using Chaves = std::bitset<4>;
  Chaves tenho("0110");
  Chaves porta("0010");
  Chaves cofre("1010");

  std::println("abre a porta? {}", (tenho & porta) == porta);
  std::println("abre o cofre? {}", (tenho & cofre) == cofre);
  std::println("falta: {}", (cofre & ~tenho).to_string());
  std::println("juntos: {}", (tenho | cofre).to_string());
  std::println("bits diferentes: {}", (tenho ^ cofre).count());
}
```

```bash
g++ -std=c++23 -Wall -Wextra portas.cpp -o portas && ./portas
```

```text saída
abre a porta? true
abre o cofre? false
falta: 1000
juntos: 1110
bits diferentes: 2
```

`&` é a sobreposição contra a luz. "Tenho todas as que a porta pede?" vira uma comparação só, com quatro chaves ou com mil.

## Conjuntos grandes

Quais casas de um mapa de 64 por 64 já foram visitadas?

```cpp visitadas.cpp
#include <bitset>
#include <print>

int main() {
  constexpr int lado = 64;
  static std::bitset<lado * lado> visitadas;

  for (int passo = 0; passo < 100; ++passo) visitadas.set((passo % 10) * lado + passo % 7);

  std::println("casas diferentes: {}", visitadas.count());
  std::println("memória: {} bytes", sizeof(visitadas));
  std::println("com um bool por casa: {} bytes", lado * lado * sizeof(bool));
}
```

```bash
g++ -std=c++23 -Wall -Wextra visitadas.cpp -o visitadas && ./visitadas
```

```text saída
casas diferentes: 70
memória: 512 bytes
com um bool por casa: 4096 bytes
```

Oito vezes menos memória. Cabe mais no cache, e a contagem olha 64 casas por vez.

## Flags em um enum

Outra forma comum, em bibliotecas e engines: cada nome já é um bit, e os nomes se juntam com `|`. Um `enum class` não aceita `|` sozinho, mas aprende:

```cpp camadas.cpp
#include <print>
#include <utility>

enum class Camada : unsigned {
  nada = 0,
  jogador = 1u << 0,
  inimigo = 1u << 1,
  parede = 1u << 2,
  bateria = 1u << 3,
};

constexpr Camada operator|(Camada a, Camada b) {
  return static_cast<Camada>(std::to_underlying(a) | std::to_underlying(b));
}
constexpr bool tem(Camada conjunto, Camada c) {
  return (std::to_underlying(conjunto) & std::to_underlying(c)) != 0;
}

int main() {
  constexpr Camada faisca_bate_em = Camada::inimigo | Camada::parede;
  std::println("parede?  {}", tem(faisca_bate_em, Camada::parede));
  std::println("bateria? {}", tem(faisca_bate_em, Camada::bateria));
}
```

```bash
g++ -std=c++23 -Wall -Wextra camadas.cpp -o camadas && ./camadas
```

```text saída
parede?  true
bateria? false
```

Assim funcionam as [camadas de colisão](/conceitos/camadas-de-colisao-e-gatilhos): cada objeto diz em que camadas bate.

## Qual escolher

| | `bitset<N>` | `enum` com `\|` | `vector<bool>` | Vários `bool` |
| --- | --- | --- | --- | --- |
| Tamanho | Fixo | Até 64 | Muda rodando | Fixo |
| Conta e mostra sozinho | Sim | Não | Não | Não |
| Conversa com bibliotecas em C | `to_ullong()` | Sim | Não | Não |
| Leitura do código | Boa | Boa | Média | A melhor |

Três ou quatro opções soltas em uma struct, como `bool pausado`, não precisam de nada disso. O nome do campo já diz tudo.

> [!nao] Quais estão ligados
>
> O `bitset` não tem como percorrer só os ligados. Para isso, trabalhe com um inteiro e `std::countr_zero`, de `<bit>`, que diz a posição do primeiro bit ligado. Motores de [ECS](/conceitos/entity-component-system-ecs) usam essa técnica para pular entidades vazias.

> [!atencao] Mudar a ordem do enum
>
> Se as conquistas vão para o arquivo salvo, a posição virou parte do formato. Pôr um nome novo no meio faz quem tinha "sem dano" acordar com "cem baterias". Acrescente sempre no fim, antes do `total`.
