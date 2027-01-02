> [!definicao]
>
> Em um jogo, um **vetor** é um grupo de números que só faz sentido junto: **(x, y)** na tela, **(x, y, z)** no espaço. Com ele se diz onde algo está, para onde vai e com que força.

> [!analogia] O bilhete do tesouro
>
> O bilhete diz: "ande **4 passos para a frente e 3 para a direita**". São dois números, e nenhum serve sem o outro. Repare que o bilhete não diz onde você está. Ele descreve o **caminho**. Lido no quintal, leva a um lugar; lido na praça, leva a outro.

```animacao
bilhete-do-tesouro-cpp
```

## Um lugar ou um caminho

Faísca está em (2, 3). A bateria está em (6, 6). Os dois pares são **lugares**. O caminho de um ao outro também é um par:

- no x: de 2 até 6, são **4**;
- no y: de 3 até 6, são **3**.

O caminho é (4, 3). Os números têm a mesma cara, mas o sentido muda:

| O par é | Exemplo no jogo | Pergunta que responde |
| --- | --- | --- |
| Um lugar | Posição do Faísca | Onde está? |
| Um caminho | Do Faísca até a bateria | Quanto andar e para que lado? |
| Uma velocidade | 90 pontos por segundo para a direita | Para onde vai e com que pressa? |
| Uma direção | "Para cima", com tamanho 1 | Só para que lado? |

A matemática pura chama de vetor só os três últimos. Em código, todo mundo usa o mesmo tipo para os quatro. A definição completa está em [O que é um vetor](/conceitos/o-que-e-um-vetor).

## Em C++

A `struct` é pequena. No módulo 3 você fez uma com todas as contas em [Vetor de três dimensões com operadores](/conceitos/pratica-vetor-de-tres-dimensoes-com-operadores-em-cpp). Aqui começamos com o mínimo:

```cpp vetor.cpp
#include <print>

struct V2 { float x = 0, y = 0; };
struct V3 { float x = 0, y = 0, z = 0; };

V2 caminho(V2 de, V2 ate) { return {ate.x - de.x, ate.y - de.y}; }

int main() {
  V2 faisca{2, 3}, bateria{6, 6};
  V2 c = caminho(faisca, bateria);
  std::println("caminho: ({}, {})", c.x, c.y);

  V2 outro{10, 1};                                  // o mesmo caminho, lido em outro lugar
  std::println("partindo de (10, 1): ({}, {})", outro.x + c.x, outro.y + c.y);

  V3 drone{2, 5, 3};                                // 5 de altura
  std::println("drone: ({}, {}, {}), {} bytes", drone.x, drone.y, drone.z, sizeof(V3));
}
```

```bash
g++ -std=c++23 vetor.cpp -o vetor && ./vetor
```

```text saída
caminho: (4, 3)
partindo de (10, 1): (14, 4)
drone: (2, 5, 3), 12 bytes
```

O mesmo caminho, lido a partir de outro ponto, leva a outro lugar. Três `float` ocupam 12 bytes: mil inimigos guardam suas posições em 12 mil bytes, o que é quase nada.

A raylib já traz `Vector2` e `Vector3`, a GLM traz `glm::vec2` e `glm::vec3`, a Unreal traz `FVector`. Os nomes mudam, a ideia não.

## E a terceira dimensão?

O z acrescenta uma direção. O problema é que ninguém combinou **qual** eixo é qual:

| Ferramenta | Para cima | Lado dos eixos |
| --- | --- | --- |
| Tela 2D | y **diminui** | |
| raylib, OpenGL e Godot | y | Mão direita |
| Unity | y | Mão esquerda |
| Unreal | z | Mão esquerda |

"Mão direita" e "mão esquerda" dizem para que lado o terceiro eixo aponta quando você já escolheu dois. Faça com a mão: polegar no x, indicador no y, dedo médio no z. As duas mãos não coincidem, por mais que você gire.

Na prática, isso aparece quando um modelo feito em um programa chega **deitado** ou **espelhado** na engine. Não é defeito do modelo: são dois combinados diferentes, e o importador precisa converter.

## Vetor não é vector

A palavra confunde quem programa em C++. O `std::vector` é uma **lista** que cresce. O vetor deste artigo tem sempre dois ou três números. O nome da lista veio da matemática, e o próprio criador da STL, Alexander Stepanov, disse depois que a escolha foi um erro.

Por isso os jogos usam nomes como `Vec3`, `V3` ou `Vector3` para o de três números.

> [!atencao] Números soltos
>
> Passar `float x, float y` separados por dez funções é um convite para trocar um pelo outro, e o compilador não avisa. Use a `struct` desde o primeiro dia: `mover(heroi.pos, destino)` não deixa dúvida.
