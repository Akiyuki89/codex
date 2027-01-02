> [!definicao]
>
> **Alinhamento** é a regra que diz em quais endereços um tipo pode começar: um `double`, só em múltiplos de 8; um `int`, em múltiplos de 4. Para obedecer, o compilador deixa **bytes vazios** entre os campos de uma `struct`. Esses buracos são o **padding**.

> [!analogia] A estante de nichos
>
> A estante da oficina tem nichos de **oito palmos**, com marcas fixas. Uma caixa grande só entra **começando em uma marca**. Se você põe primeiro um potinho e depois a caixa grande, ela não cabe no que sobrou: vai para a próxima marca, e fica **um vão** ao lado do potinho. Pondo as grandes primeiro, os potinhos se juntam no fim e quase não sobra vão.

```animacao
estante-de-nichos-cpp
```

## Dez bytes que viram 24

```cpp nichos.cpp
#include <cstddef>
#include <print>

struct Desarrumada {
  bool vivo;
  double x;
  bool voa;
};

struct Arrumada {
  double x;
  bool vivo;
  bool voa;
};

int main() {
  std::println("soma dos campos: {}", sizeof(double) + 2 * sizeof(bool));
  std::println("desarrumada: {}", sizeof(Desarrumada));
  std::println("arrumada: {}", sizeof(Arrumada));
  std::println("vivo em {}, x em {}, voa em {}", offsetof(Desarrumada, vivo), offsetof(Desarrumada, x), offsetof(Desarrumada, voa));
}
```

```bash
g++ -std=c++23 -Wall -Wextra nichos.cpp -o nichos && ./nichos
```

```text saída
soma dos campos: 10
desarrumada: 24
arrumada: 16
vivo em 0, x em 8, voa em 16
```

O `offsetof` diz a que distância do começo cada campo está. Desenhando:

```text os 24 bytes da desarrumada
byte  0        vivo
byte  1 a 7    vazio, para x começar em 8
byte  8 a 15   x
byte 16        voa
byte 17 a 23   vazio, para a próxima struct começar em 24
```

O vazio do **fim** surpreende. Ele existe porque, em uma lista, a struct seguinte começa logo depois, e o `x` dela também precisa cair em um múltiplo de 8.

## Por que essa exigência

O processador lê a memória em blocos. Um `double` bem colocado vem em uma leitura. Um que cruza a divisa entre dois blocos pode precisar de duas, e alguns processadores nem aceitam. O compilador prefere gastar espaço a gastar tempo.

Pergunte a exigência de cada tipo:

```cpp exige.cpp
#include <print>

int main() {
  std::println("bool {}, int {}, float {}, double {}, ponteiro {}", alignof(bool), alignof(int), alignof(float), alignof(double), alignof(void*));
}
```

```bash
g++ -std=c++23 -Wall -Wextra exige.cpp -o exige && ./exige
```

```text saída
bool 1, int 4, float 4, double 8, ponteiro 8
```

Uma `struct` herda a maior exigência entre os seus campos.

## Arrumar é de graça

O C++ **não pode** mudar a ordem dos campos por você. A regra de bolso: **do maior para o menor**.

```text a ordem que desperdiça menos
double, ponteiros, std::string, std::vector
int, float
short
bool, char
```

Vale a pena? Depende de quantos existem:

| Quantos | Desarrumada | Arrumada |
| --- | --- | --- |
| 1 jogador | 24 bytes | 16 bytes |
| 100 mil partículas | 2,4 MB | 1,6 MB |

Para o jogador, ordene do jeito que fica mais claro de ler. Para as partículas, um terço a menos de memória é um terço a menos para o [cache](/conceitos/cache-da-cpu-e-localidade-em-cpp) carregar.

O GCC conta onde estão os buracos, se você pedir:

```bash
g++ -std=c++23 -Wpadded -c nichos.cpp 2>&1 | grep -E "nichos.cpp.*warning"
```

```text saída
nichos.cpp:6:10: warning: padding struct to align ‘Desarrumada::x’ [-Wpadded]
nichos.cpp:4:8: warning: padding struct size to alignment boundary with 7 bytes [-Wpadded]
nichos.cpp:10:8: warning: padding struct size to alignment boundary with 6 bytes [-Wpadded]
```

Não deixe essa opção ligada sempre: ela fala demais.

## Pedir um alinhamento maior

```cpp maior.cpp
#include <print>

struct alignas(16) Vetor4 {
  float x, y, z, w;
};

struct alignas(64) Contador {
  int valor = 0;
};

int main() {
  std::println("Vetor4: tamanho {}, alinhamento {}", sizeof(Vetor4), alignof(Vetor4));
  std::println("Contador: tamanho {}, alinhamento {}", sizeof(Contador), alignof(Contador));
}
```

```bash
g++ -std=c++23 -Wall -Wextra maior.cpp -o maior && ./maior
```

```text saída
Vetor4: tamanho 16, alinhamento 16
Contador: tamanho 64, alinhamento 64
```

- **16 bytes** é o que pedem várias instruções que somam quatro números de uma vez, no [SIMD](/conceitos/simd-em-cpp).
- **64 bytes** é o tamanho comum de uma linha de cache. Separar assim os contadores de duas threads evita o [falso compartilhamento](/conceitos/falso-compartilhamento-em-cpp).

O `Contador` tem 4 bytes de dado e ocupa 64. É um desperdício **de propósito**.

> [!nao] Muitos bool
>
> Três `bool` ocupam três bytes e nenhum buraco, se ficarem juntos. Se houver muitos objetos e cada byte contar, veja [flags em bits](/conceitos/operadores-de-bits-e-flags-em-cpp).

> [!atencao] Não grave a struct crua em um arquivo
>
> Os buracos têm lixo, e o tamanho muda entre compiladores e sistemas. Um arquivo salvo assim no Windows pode não abrir em um console. Grave **campo por campo**, com tipos de tamanho fixo.
