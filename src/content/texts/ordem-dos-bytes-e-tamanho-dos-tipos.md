> [!definicao]
>
> A **ordem dos bytes** (em inglês, *endianness*) é por qual ponta um aparelho guarda um número que ocupa vários bytes. **Little endian** começa pela parte menor; **big endian**, pela maior. Dentro de um aparelho isso não se nota. Aparece quando um arquivo ou uma mensagem passa de um para outro.

> [!analogia] A data no formulário
>
> Você lê **03/04** em um papel. No Brasil é 3 de abril. Nos Estados Unidos é 4 de março. Os algarismos são os mesmos, a tinta é a mesma. O que falta é saber **a ordem combinada**. Quem escreve "3 de abril" não deixa dúvida em país nenhum.

```animacao
data-no-formulario-cpp
```

## Ver os bytes

O número `0x01020304`, em hexadecimal, deixa os quatro bytes visíveis: 01, 02, 03 e 04. Vamos olhar como ele fica na memória:

```cpp bytes.cpp
#include <bit>
#include <cstdint>
#include <cstring>
#include <print>

int main() {
  const std::uint32_t n = 0x01020304;
  unsigned char b[4];
  std::memcpy(b, &n, 4);
  std::println("na memória: {:02x} {:02x} {:02x} {:02x}", b[0], b[1], b[2], b[3]);
  std::println("little endian? {}", std::endian::native == std::endian::little);
  std::println("lido na ordem errada: {}", std::byteswap(n));
  std::println("lido na ordem certa:  {}", n);
}
```

```bash
g++ -std=c++23 -Wall -Wextra bytes.cpp -o bytes && ./bytes
```

```text saída
na memória: 04 03 02 01
little endian? true
lido na ordem errada: 67305985
lido na ordem certa:  16909060
```

Está ao contrário de como escrevemos: o 04, a parte menor, vem primeiro. Isso é little endian. Assim são os processadores x86 dos computadores e, na prática, os ARM dos celulares, do Switch e dos Macs novos. Consoles antigos, como o PlayStation 3, eram big endian. Os protocolos da internet também escrevem na ordem big endian, que por isso ganhou o apelido de **ordem da rede**.

O `std::byteswap`, do C++23, inverte os bytes de um inteiro.

## O tamanho também muda

O padrão do C++ dá só o mínimo de cada tipo. O resto é escolha do sistema:

| Tipo | Windows 64 bits | Linux e macOS 64 bits | Um aparelho de 32 bits |
| --- | --- | --- | --- |
| `int` | 4 | 4 | 4 |
| `long` | **4** | **8** | 4 |
| `long long` | 8 | 8 | 8 |
| Ponteiro, `std::size_t` | 8 | 8 | **4** |
| `wchar_t` | **2** | **4** | depende |
| `std::int32_t` | 4 | 4 | 4 |

Há uma diferença ainda mais escondida: `char` tem sinal no x86 e, em muitos ARM com Linux ou Android, **não tem**. Um `char c = -1; if (c < 0)` muda de resultado. Para bytes, use `std::uint8_t` ou `std::byte`.

Se o seu código depende de um tamanho, escreva isso e deixe o compilador vigiar:

```cpp
static_assert(sizeof(int) == 4);
static_assert(sizeof(float) == 4);
```

## Gravar sem dúvida

O jeito tentador de salvar é despejar a struct inteira no arquivo. Ele grava, junto, a ordem dos bytes, o tamanho dos tipos e até os [buracos de alinhamento](/conceitos/alinhamento-e-padding-em-cpp). Outro aparelho pode ler tudo torto.

O jeito seguro combina a ordem e escreve um byte por vez:

```cpp gravar.cpp
#include <cstdint>
#include <print>
#include <vector>

using Bytes = std::vector<std::uint8_t>;

void escrever32(Bytes& b, std::uint32_t n) {             // combinado: a parte menor primeiro
  for (int i = 0; i < 4; ++i) b.push_back(std::uint8_t(n >> (8 * i)));
}

std::uint32_t ler32(const Bytes& b, std::size_t pos) {
  std::uint32_t n = 0;
  for (std::size_t i = 0; i < 4; ++i) n |= std::uint32_t(b.at(pos + i)) << (8 * i);
  return n;
}

struct Save { std::uint8_t fase; std::uint32_t baterias; };

int main() {
  Save s{3, 1000};
  Bytes b;
  b.push_back(s.fase);
  escrever32(b, s.baterias);

  for (auto x : b) std::print("{:02x} ", x);
  std::println("-> {} bytes (a struct tem {})", b.size(), sizeof(Save));
  std::println("de volta: fase {}, {} baterias", b[0], ler32(b, 1));
}
```

```bash
g++ -std=c++23 -Wall -Wextra gravar.cpp -o gravar && ./gravar
```

```text saída
03 e8 03 00 00 -> 5 bytes (a struct tem 8)
de volta: fase 3, 1000 baterias
```

As contas com `>>` e `<<` trabalham com o **valor** do número, e não com a memória. Por isso dão o mesmo resultado em qualquer aparelho, sem perguntar qual é a ordem dele.

A struct ocupa 8 bytes por causa de três de folga. No arquivo foram 5.

## E o float?

Nos aparelhos de hoje, o `float` segue o mesmo padrão, o IEEE 754, em 4 bytes. Converta para inteiro com `std::bit_cast<std::uint32_t>(f)` e use a mesma função.

Gravar o valor é seguro. Esperar que duas máquinas façam as **mesmas contas** com `float` e cheguem ao mesmo último dígito é outro assunto, tratado em [Ponto fixo e contas repetíveis](/conceitos/ponto-fixo-e-contas-repetiveis).

> [!atencao] Funciona em todos os meus testes
>
> Entre dois computadores little endian, o save despejado de uma vez funciona sempre. Ele quebra no dia do primeiro aparelho diferente, ou quando alguém acrescenta um campo. Aí já existem jogadores com saves antigos.
