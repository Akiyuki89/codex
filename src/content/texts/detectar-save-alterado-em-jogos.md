> [!definicao]
>
> **Detectar alteração** é guardar, junto do save, um **resumo numérico** dos bytes. Na leitura, o jogo refaz a conta e compara. Se não bate, algo mudou. Um resumo **sem segredo** pega defeito de disco e cópia incompleta. Um resumo **com chave** dificulta também a edição de propósito.

> [!analogia] O lacre do medidor de luz
>
> O medidor da casa tem um lacre de plástico com um número. O lacre não impede ninguém de abrir a tampa. Ele **conta que alguém abriu**. Se fosse um barbante comum, a pessoa abriria, mexeria e amarraria outro igual. O número, que só a companhia sabe emitir, é o que faz diferença.

```animacao
lacre-do-medidor-cpp
```

## Contra o acidente: CRC32

O **CRC32** percorre os bytes e devolve um número de 32 bits. É rápido, curto de escrever e muito bom para achar erro de cópia:

```cpp crc.h
#pragma once
#include <cstdint>
#include <string_view>

constexpr std::uint32_t crc32(std::string_view dados) {
  std::uint32_t c = 0xFFFFFFFF;
  for (char letra : dados) {
    c ^= std::uint8_t(letra);
    for (int i = 0; i < 8; ++i) c = (c >> 1) ^ (c & 1 ? 0xEDB88320 : 0);
  }
  return ~c;
}
static_assert(crc32("123456789") == 0xCBF43926);   // o exemplo que acompanha a definição
```

O [`static_assert`](/conceitos/asserts-e-static-assert-em-cpp) confere a conta na compilação, com um resultado público conhecido. Se você errar um número da fórmula, o programa nem compila.

```cpp acidente.cpp
#include <print>
#include <string>
#include "crc.h"

int main() {
  std::string save = "nome Nina\nvida 2\nbaterias 14\n";
  std::uint32_t guardado = crc32(save);
  std::println("guardado: {:08x}", guardado);

  save[15] ^= 1;                                   // um bit virou no disco
  std::println("lido:     {:08x}   \"{}\"", crc32(save), save.substr(10, 6));
  std::println("{}", crc32(save) == guardado ? "inteiro" : "não bate: usar o save anterior");

  std::size_t pegos = 0;
  std::string bom = "nome Nina\nvida 2\nbaterias 14\n";
  for (std::size_t i = 0; i < bom.size() * 8; ++i) {
    std::string ruim = bom;
    ruim[i / 8] ^= char(1 << (i % 8));
    pegos += crc32(ruim) != crc32(bom);
  }
  std::println("virei cada um dos {} bits, um por vez: {} pegos", bom.size() * 8, pegos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra acidente.cpp -o acidente && ./acidente
```

```text saída
guardado: a3432623
lido:     3e4cc755   "vida 3"
não bate: usar o save anterior
virei cada um dos 232 bits, um por vez: 232 pegos
```

Um único bit trocado muda a conta inteira. Sem ela, o jogo abriria com a vida errada e ninguém saberia por quê.

## Por que não segura um curioso

A conta do CRC é pública. Quem muda `baterias 14` para `baterias 999` roda a mesma função e grava o número novo. O lacre de barbante foi refeito.

Para isso existem contas **com chave** (em inglês, *MAC*, código de autenticação). O resultado depende dos dados **e de um segredo**. Sem o segredo, não dá para calcular o número certo. A ideia está em [HMAC: provar quem escreveu](/conceitos/hmac-provar-quem-escreveu). Aqui usamos a **SipHash**, uma conta com chave pequena o bastante para caber no artigo:

```cpp lacre.h
#pragma once
#include <bit>
#include <cstdint>
#include <string_view>

struct Chave { std::uint64_t a, b; };

constexpr std::uint64_t siphash(Chave k, std::string_view d) {
  std::uint64_t v0 = k.a ^ 0x736f6d6570736575, v1 = k.b ^ 0x646f72616e646f6d,
                v2 = k.a ^ 0x6c7967656e657261, v3 = k.b ^ 0x7465646279746573;
  auto mexer = [&](int vezes) {
    while (vezes--) {
      v0 += v1; v1 = std::rotl(v1, 13); v1 ^= v0; v0 = std::rotl(v0, 32);
      v2 += v3; v3 = std::rotl(v3, 16); v3 ^= v2;
      v0 += v3; v3 = std::rotl(v3, 21); v3 ^= v0;
      v2 += v1; v1 = std::rotl(v1, 17); v1 ^= v2; v2 = std::rotl(v2, 32);
    }
  };
  std::size_t i = 0;
  std::uint64_t bloco = 0;
  for (; i < d.size(); ++i) {
    bloco |= std::uint64_t(std::uint8_t(d[i])) << (8 * (i % 8));
    if (i % 8 == 7) { v3 ^= bloco; mexer(2); v0 ^= bloco; bloco = 0; }
  }
  bloco |= std::uint64_t(d.size() & 0xff) << 56;
  v3 ^= bloco; mexer(2); v0 ^= bloco;
  v2 ^= 0xff; mexer(4);
  return v0 ^ v1 ^ v2 ^ v3;
}
// exemplo publicado pelos autores: chave 00..0f, mensagem 00..0e
static_assert(siphash({0x0706050403020100, 0x0f0e0d0c0b0a0908},
                      std::string_view("\0\1\2\3\4\5\6\7\10\11\12\13\14\15\16", 15)) == 0xa129ca6149be45e5);
```

```cpp curioso.cpp
#include <print>
#include <string>
#include "crc.h"
#include "lacre.h"

constexpr Chave chave{0x5fa1c27e90b3d864, 0x1122aa55c3d4e5f6};   // exemplo: gere a sua ao acaso

int main() {
  std::string save = "nome Nina\nvida 2\nbaterias 14\n";
  auto lacre = siphash(chave, save);

  std::string mexido = "nome Nina\nvida 2\nbaterias 999\n";
  auto crcRefeito = crc32(mexido);                        // o curioso refaz a conta pública
  auto chute = siphash({1, 2}, mexido);                   // e tenta a outra sem saber a chave

  std::println("CRC aceita o save mexido?   {}", crc32(mexido) == crcRefeito);
  std::println("lacre aceita o save mexido? {}", siphash(chave, mexido) == chute);
  std::println("lacre aceita o original?    {}", siphash(chave, save) == lacre);
}
```

```bash
g++ -std=c++23 -Wall -Wextra curioso.cpp -o curioso && ./curioso
```

```text saída
CRC aceita o save mexido?   true
lacre aceita o save mexido? false
lacre aceita o original?    true
```

## A verdade sobre o segredo

A chave vai **dentro do jogo**, e o jogo está no computador da pessoa. Alguém com tempo e ferramentas acha a chave. O lacre afasta o curioso com um editor de texto, e para por aí. Nenhum truque muda isso enquanto o aparelho for de quem joga.

| Jogo | O que faz sentido |
| --- | --- |
| Uma pessoa, sem placar público | CRC32; quem edita o próprio save só afeta a si |
| Placar entre amigos | Lacre com chave, sabendo do limite |
| Competição, economia, itens vendidos | O estado mora no [servidor](/conceitos/protecao-contra-trapaca-no-servidor), e o save local é só cópia |

## O que fazer quando não bate

Antes de pensar em trapaça, pense em defeito: disco ruim, cópia pela metade, jogo que fechou na hora errada. A maioria das pessoas com save que não bate **é vítima**.

1. Tente o save anterior, o `.bak` de [Salvar sem corromper](/conceitos/salvar-sem-corromper-em-jogos).
2. Se nenhum servir, avise com clareza e deixe o arquivo onde está.
3. Nunca apague sozinho. Alguém do suporte pode recuperar.
4. Se quiser, desligue conquistas naquela partida, sem bloquear o jogo.

> [!nao] Conferir não é confiar
>
> Um save com lacre certo ainda pode ter um número absurdo, por causa de um erro do seu próprio jogo. Depois do lacre, confira os limites: vida entre 0 e 100, item que existe, fase conhecida.

> [!atencao] Criptografar não resolve
>
> Embaralhar o save esconde os números, e a chave continua dentro do jogo. Você perde a facilidade de abrir o arquivo para investigar um defeito. Para quase todo jogo de uma pessoa, um save legível com CRC ajuda mais do que atrapalha.
