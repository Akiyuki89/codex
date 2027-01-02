> [!definicao]
>
> Um número inteiro é guardado como uma fileira de **bits**, casas que valem 0 ou 1. Os **operadores de bits** mexem nessas casas uma por uma. Quando cada casa responde a uma pergunta de sim ou não, ela é chamada de **flag**, "bandeira" em inglês.

> [!analogia] O quadro de luz
>
> No corredor da oficina há um **quadro com oito disjuntores**: bancada, serra, lâmpada, ventilador… Cada um está para cima ou para baixo, sem atrapalhar o vizinho. Um olhar no quadro e você sabe o estado da oficina inteira. Um byte é esse quadro.

```animacao
quadro-de-luz-cpp
```

## Ver os bits

O `{:08b}` mostra um número em base 2, com oito casas:

```cpp casas.cpp
#include <print>

int main() {
  for (unsigned n : {0u, 1u, 2u, 3u, 4u, 8u}) {
    std::println("{} = {:08b}", n, n);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra casas.cpp -o casas && ./casas
```

```text saída
0 = 00000000
1 = 00000001
2 = 00000010
3 = 00000011
4 = 00000100
8 = 00001000
```

Da direita para a esquerda, as casas valem 1, 2, 4, 8, 16… O 3 é 2 + 1, por isso liga duas.

O `u` depois do número quer dizer *unsigned*, sem sinal. Para mexer com bits, prefira sempre esses tipos.

## As seis operações

| Sinal | Nome | O que faz com cada par de casas |
| --- | --- | --- |
| `a & b` | E | Liga se as **duas** estão ligadas |
| `a \| b` | OU | Liga se **alguma** está ligada |
| `a ^ b` | OU exclusivo | Liga se são **diferentes** |
| `~a` | Inverte | Troca tudo: 0 vira 1, 1 vira 0 |
| `a << n` | Desloca | Empurra as casas `n` posições para a esquerda |
| `a >> n` | Desloca | Empurra para a direita |

## Os disjuntores da Faísca

O robô pode estar no chão, com escudo, com pressa e com fome, em qualquer combinação. Em vez de quatro `bool`, um número:

```cpp estados.cpp
#include <cstdint>
#include <print>

constexpr std::uint8_t noChao = 1 << 0;
constexpr std::uint8_t escudo = 1 << 1;
constexpr std::uint8_t correndo = 1 << 2;

int main() {
  std::uint8_t estado = 0;

  estado |= noChao;
  estado |= escudo;
  std::println("ligou dois:     {:08b}", estado);

  bool protegida = (estado & escudo) != 0;
  std::println("tem escudo?     {}", protegida);

  estado &= ~escudo;
  std::println("perdeu escudo:  {:08b}", estado);

  estado ^= correndo;
  std::println("inverteu corre: {:08b}", estado);
}
```

```bash
g++ -std=c++23 -Wall -Wextra estados.cpp -o estados && ./estados
```

```text saída
ligou dois:     00000011
tem escudo?     true
perdeu escudo:  00000001
inverteu corre: 00000101
```

Vale guardar as quatro frases:

| Quero | Escrevo |
| --- | --- |
| Ligar | `estado \|= escudo;` |
| Conferir | `(estado & escudo) != 0` |
| Desligar | `estado &= ~escudo;` |
| Inverter | `estado ^= escudo;` |

O `1 << 2` é "pegue o 1 e empurre duas casas": vira `100`, ou seja, 4. Escrito assim, ninguém precisa decorar 1, 2, 4, 8, 16.

## Onde os jogos usam

- **Camadas de colisão:** "esta bala bate em inimigos e paredes, mas não em outras balas" vira uma [máscara de bits](/conceitos/camadas-de-colisao-e-gatilhos). A conferência é um `&`.
- **Rede:** mandar oito botões apertados em um byte, e não em oito.
- **Cores:** vermelho, verde, azul e transparência juntos em um inteiro de 32 bits.

```cpp cor.cpp
#include <bit>
#include <cstdint>
#include <print>

int main() {
  std::uint32_t cor = 0xFF8800;
  std::uint32_t vermelho = (cor >> 16) & 0xFF;
  std::uint32_t verde = (cor >> 8) & 0xFF;
  std::println("vermelho {}, verde {}", vermelho, verde);

  std::uint8_t botoes = 0b0110'0001;
  std::println("{} botões apertados", std::popcount(botoes));
}
```

```bash
g++ -std=c++23 -Wall -Wextra cor.cpp -o cor && ./cor
```

```text saída
vermelho 255, verde 136
3 botões apertados
```

Para tirar o vermelho, empurra-se ele para o canto direito e apaga-se o resto com `& 0xFF`. O `std::popcount` conta quantas casas estão ligadas.

## Vale a pena sempre?

```ramos
Quantas vezes isso existe no jogo?
Uma vez, para o jogador -> Use bool. É mais claro, e três bytes não fazem diferença
Milhares de vezes, ou viaja pela rede -> Flags economizam memória e tempo
Muitas casas, mais de 64 -> bitset, que aceita qualquer tamanho
```

> [!atencao] Parênteses obrigatórios
>
> `estado & escudo == 0` é lido como `estado & (escudo == 0)`, que não é o que você quer. Nas contas com bits, a comparação vem **antes** do `&`. Escreva sempre `(estado & escudo) == 0`.
