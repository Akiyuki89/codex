> [!definicao]
>
> **Fuzzing** é testar um código com **entradas estragadas**, geradas aos milhares por um programa. Ninguém diz o resultado certo. A única exigência é: não pode cair, travar nem mexer em memória que não é sua.

> [!analogia] A criança de dois anos
>
> O brinquedo passou por todos os testes de adultos, que apertam o botão certo com cuidado. Aí seu Tião entrega a um menino de **dois anos**. Ele morde, joga no chão, aperta três botões juntos e tenta encaixar a colher no alto-falante. Em dez minutos, acha o que a equipe não pensou em um mês.

```animacao
crianca-de-dois-anos-cpp
```

## Onde usar em um jogo

Em tudo o que lê **dados de fora**: save, mod, fase feita por jogador, pacote de rede, imagem baixada, texto de configuração. Um arquivo estragado por acidente não pode fechar o jogo. Um estragado de propósito não pode abrir uma porta.

Este leitor de fases parece cuidadoso:

```cpp fase.h
#pragma once
#include <cstddef>
#include <cstdint>
#include <cstring>
#include <vector>

struct Fase { int largura = 0, altura = 0; std::vector<std::uint8_t> blocos; };

// formato: 'F' 'A' largura altura, e depois largura × altura blocos
inline bool lerFase(const std::uint8_t* dados, std::size_t tamanho, Fase& f) {
  if (tamanho < 4) return false;
  if (dados[0] != 'F' || dados[1] != 'A') return false;
  f.largura = dados[2];
  f.altura = dados[3];
  f.blocos.resize(std::size_t(f.largura) * std::size_t(f.altura));
  if (!f.blocos.empty()) std::memcpy(f.blocos.data(), dados + 4, f.blocos.size());
  return true;
}
```

Ele confere o tamanho mínimo e as letras do começo. E passa no teste com um arquivo certo.

## Um fuzzer em trinta linhas

Parta de um arquivo **bom** e estrague um pouco a cada vez. Sortear tudo do zero quase nunca acertaria o `FA` inicial, e pararia na porta:

```cpp mini_fuzzer.cpp
#include <cstdio>
#include <fstream>
#include <memory>
#include <random>
#include "fase.h"

int main() {
  const std::vector<std::uint8_t> bom{'F', 'A', 3, 2, 0, 1, 0, 1, 1, 0};
  std::mt19937 sorte(7);
  for (int n = 1; n <= 100'000; ++n) {
    auto caso = bom;
    for (unsigned vez = 0, total = 1 + sorte() % 3; vez < total; ++vez) {
      if (caso.empty()) break;
      switch (sorte() % 3) {
        case 0: caso[sorte() % caso.size()] = std::uint8_t(sorte()); break;      // troca um byte
        case 1: caso.resize(sorte() % (caso.size() + 1)); break;                 // corta o fim
        case 2: caso.push_back(std::uint8_t(sorte())); break;                    // acrescenta
      }
    }
    std::ofstream("caso.bin", std::ios::binary).write(reinterpret_cast<const char*>(caso.data()), std::streamsize(caso.size()));
    std::printf("caso %d: %zu bytes\n", n, caso.size());
    std::fflush(stdout);

    auto exato = std::make_unique<std::uint8_t[]>(caso.size());                   // no tamanho justo
    std::copy(caso.begin(), caso.end(), exato.get());
    Fase f;
    lerFase(exato.get(), caso.size(), f);
  }
}
```

O arquivo é gravado **antes** de cada tentativa. Se o programa cair, o culpado está no disco. O [AddressSanitizer](/conceitos/addresssanitizer-e-valgrind-em-cpp) derruba no primeiro byte fora do lugar:

```bash
g++ -std=c++23 -g -fsanitize=address,undefined mini_fuzzer.cpp -o mini_fuzzer
./mini_fuzzer
od -An -tx1 caso.bin
```

```text saída
caso 2: 5 bytes
ERROR: AddressSanitizer: heap-buffer-overflow
READ of size 6 at 0x…
    #1 0x… in lerFase(unsigned char const*, unsigned long, Fase&) fase.h:16
SUMMARY: AddressSanitizer: heap-buffer-overflow fase.h:16 in lerFase(unsigned char const*, unsigned long, Fase&)
 46 41 03 02 00
```

A última linha é o arquivo, byte a byte: `F`, `A`, 3, 2 e um bloco. Ele **diz** ter 3 × 2 blocos e **traz** um só. A função acreditou no cabeçalho e leu a memória do vizinho. Sem o sanitizer, ela devolveria `true` e uma fase cheia de lixo.

O conserto é uma linha, antes do `resize`:

```cpp
if (tamanho - 4 < std::size_t(f.largura) * std::size_t(f.altura)) return false;
```

Com ela, o mesmo programa chega ao fim:

```text saída
caso 100000: 10 bytes
```

## Os fuzzers de verdade

O nosso estraga às cegas. O **libFuzzer**, que vem com o Clang, e o **AFL++** observam **quais linhas** cada entrada alcança. Quando uma variação abre um caminho novo, ela vira ponto de partida para as próximas. Assim chegam fundo em código complicado.

Você escreve uma função só:

```cpp fuzz_fase.cpp
#include "fase.h"

extern "C" int LLVMFuzzerTestOneInput(const std::uint8_t* dados, std::size_t tamanho) {
  Fase f;
  lerFase(dados, tamanho, f);
  return 0;
}
```

```bash
clang++ -std=c++23 -g -fsanitize=fuzzer,address,undefined fuzz_fase.cpp -o fuzz_fase
./fuzz_fase exemplos/ -max_total_time=60
```

A pasta `exemplos` guarda alguns arquivos bons, para ele começar. Quando acha uma queda, grava o arquivo com nome `crash-…`. Estes comandos precisam do Clang e não foram executados aqui.

O Visual Studio tem o mesmo, com a opção `/fsanitize=fuzzer`. Quem usa GoogleTest pode olhar o **FuzzTest**, do Google, que mistura os dois estilos.

## Quanto tempo deixar

| Quando | Quanto |
| --- | --- |
| Ao escrever um leitor novo | Uma hora, no seu computador |
| A cada envio de código | Um ou dois minutos, repetindo os casos antigos |
| À noite, no servidor | Horas, com a coleção crescendo |

Guarde os arquivos que derrubaram em uma pasta do projeto e rode todos como teste comum. É o seguro contra o defeito voltar.

O lado da defesa, com outros exemplos, está em [Fuzzing: jogar lixo até quebrar](/conceitos/fuzzing-jogar-lixo-ate-quebrar).

> [!atencao] Fuzzing sem vigia
>
> Ler quatro bytes além do fim quase nunca derruba o programa. O fuzzer acha a entrada perfeita, nada acontece, e ele segue em frente. Rode sempre com `address` e `undefined` ligados. E limite a memória: uma entrada que pede 4 GB também é um defeito.
