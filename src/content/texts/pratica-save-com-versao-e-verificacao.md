> [!definicao]
>
> Nesta prática você junta o módulo em um **sistema de save** de verdade: [campo por campo](/conceitos/o-que-e-serializacao), com [versão](/conceitos/versoes-do-arquivo-de-save), [verificação](/conceitos/detectar-save-alterado-em-jogos) e [gravação segura](/conceitos/salvar-sem-corromper-em-jogos). São um cabeçalho e um teste exigente.

> [!analogia] A cápsula do tempo
>
> A escola vai enterrar uma caixa para abrir em trinta anos. Na tampa vai escrito **o que é**, **em que ano** e **quantas coisas há dentro**. Um lacre mostra se alguém mexeu. E fica outra caixa igual na secretaria. Quem abrir não conhece ninguém daqui, e mesmo assim vai entender tudo.

```animacao
capsula-do-tempo-cpp
```

## O formato

São quatro campos de 4 bytes e, depois, os dados:

| Marca | Versão | Tamanho | CRC32 | Dados |
| --- | --- | --- | --- | --- |
| `FSAV` | Com que formato foi escrito | Quantos bytes de dados | Da versão e dos dados | Nome, vida, posição, baterias |

O CRC cobre também a versão. Se só ela mudasse, os dados seriam lidos com o formato errado.

## O save em um cabeçalho

```cpp save.h
#pragma once
#include <bit>
#include <cmath>
#include <cstdint>
#include <expected>
#include <filesystem>
#include <fstream>
#include <iterator>
#include <string>
#include <string_view>
namespace fs = std::filesystem;

constexpr std::uint32_t crc32(std::string_view d, std::uint32_t c = 0) {
  c = ~c;
  for (char x : d) { c ^= std::uint8_t(x); for (int i = 0; i < 8; ++i) c = (c >> 1) ^ (c & 1 ? 0xEDB88320 : 0); }
  return ~c;
}
static_assert(crc32("123456789") == 0xCBF43926);
struct Escritor {
  std::string b;
  void u32(std::uint32_t n) { for (int i = 0; i < 4; ++i) b += char(n >> (8 * i)); }
  void real(float f) { u32(std::bit_cast<std::uint32_t>(f)); }
  void texto(std::string_view s) { u32(std::uint32_t(s.size())); b += s; }
};
struct Leitor {
  std::string_view b;
  bool ok = true;                                     // uma falha e tudo depois vira zero
  std::string_view pedaco(std::size_t n) {
    if (!ok || b.size() < n) { ok = false; return {}; }
    auto p = b.substr(0, n);
    b.remove_prefix(n);
    return p;
  }
  std::uint32_t u32() {
    std::uint32_t n = 0, casa = 0;
    for (char x : pedaco(4)) n |= std::uint32_t(std::uint8_t(x)) << (8 * casa++);
    return n;
  }
  float real() { return std::bit_cast<float>(u32()); }
  std::string texto() { return std::string(pedaco(u32())); }
};

struct Partida {
  std::string nome;
  std::uint32_t vida = 100;                           // de 0 a 100
  float x = 0, y = 0;
  std::uint32_t verdes = 0, azuis = 0;
  bool operator==(const Partida&) const = default;
};
enum class Falha { naoExiste, naoESave, cortado, alterado, versaoNova, absurdo };
inline constexpr std::string_view nomes[] = {"não existe", "não é um save", "cortado", "alterado", "de um jogo mais novo", "com valores impossíveis"};
constexpr std::string_view nomeDe(Falha f) { return nomes[int(f)]; }
inline constexpr std::uint32_t versaoAtual = 2;

inline std::string embrulhar(std::uint32_t versao, const std::string& dados) {
  Escritor v, e;
  v.u32(versao);
  e.b = "FSAV" + v.b;
  e.u32(std::uint32_t(dados.size())); e.u32(crc32(dados, crc32(v.b)));
  return e.b + dados;
}

inline std::string emBytes(const Partida& p) {
  Escritor e;
  e.texto(p.nome); e.u32(p.vida); e.real(p.x); e.real(p.y); e.u32(p.verdes); e.u32(p.azuis);
  return embrulhar(versaoAtual, e.b);
}
inline std::expected<Partida, Falha> deBytes(std::string_view arquivo) {
  Leitor c{arquivo};
  if (c.pedaco(4) != "FSAV") return std::unexpected(Falha::naoESave);
  auto versaoCrua = c.pedaco(4);
  std::uint32_t versao = Leitor{versaoCrua}.u32(), tamanho = c.u32(), crc = c.u32();
  if (!c.ok || c.b.size() != tamanho) return std::unexpected(Falha::cortado);
  if (crc32(c.b, crc32(versaoCrua)) != crc) return std::unexpected(Falha::alterado);
  if (versao > versaoAtual) return std::unexpected(Falha::versaoNova);

  Partida p;
  p.nome = c.texto(); p.vida = c.u32(); p.x = c.real(); p.y = c.real(); p.verdes = c.u32();
  if (versao == 1) p.vida = p.vida * 100 / 3;         // na versão 1 a vida ia de 0 a 3
  else p.azuis = c.u32();                             // as azuis nasceram na 2

  if (!c.ok || !c.b.empty() || p.vida > 100 || !std::isfinite(p.x) || !std::isfinite(p.y)) return std::unexpected(Falha::absurdo);
  return p;
}

inline std::expected<Partida, Falha> lerArquivo(const fs::path& p) {
  std::ifstream e(p, std::ios::binary);
  if (!e) return std::unexpected(Falha::naoExiste);
  return deBytes(std::string{std::istreambuf_iterator<char>(e), {}});
}

inline fs::path com(fs::path p, const char* fim) { return p += fim; }
inline bool salvar(const fs::path& destino, const Partida& p) {
  fs::path novo = com(destino, ".tmp");
  std::ofstream s(novo, std::ios::binary);
  s << emBytes(p);
  s.close();
  if (!s || lerArquivo(novo) != p) return false;      // relê e compara antes de trocar
  std::error_code e;
  if (lerArquivo(destino)) fs::rename(destino, com(destino, ".bak"), e);   // só guarda se estiver bom
  if (!e) fs::rename(novo, destino, e);
  return !e;
}
```

Quatro decisões merecem uma parada:

- **O `Leitor` não lança exceção.** Ele anota que falhou, devolve zeros dali em diante, e quem lê confere `ok` no fim.
- **A ordem da conferência.** Marca, tamanho, CRC, versão, dados. Cada passo protege o seguinte.
- **`lerArquivo(novo) != p`.** O save só assume depois de ser relido e comparado.
- **`if (lerArquivo(destino))`.** Um arquivo estragado nunca toma o lugar de um `.bak` bom.

Para resistir também à queda de luz, acrescente o `fsync` de [Salvar sem corromper](/conceitos/salvar-sem-corromper-em-jogos) antes da troca.

## O teste que estraga tudo

```cpp teste.cpp
#include <map>
#include <print>
#include "save.h"

void mostrar(const char* titulo, const std::expected<Partida, Falha>& r) {
  if (r) std::println("{:<18}{}, vida {}, {} verdes, {} azuis", titulo, r->nome, r->vida, r->verdes, r->azuis);
  else std::println("{:<18}{}", titulo, nomeDe(r.error()));
}

int main() {
  for (const char* f : {"p.sav", "p.sav.bak", "p.sav.tmp"}) fs::remove(f);
  mostrar("primeira vez:", lerArquivo("p.sav"));
  Partida nina{"Nina", 80, 12.5f, 4, 14, 3};
  salvar("p.sav", nina);
  nina.azuis = 5; salvar("p.sav", nina);
  mostrar("salvo:", lerArquivo("p.sav"));
  mostrar("anterior:", lerArquivo("p.sav.bak"));

  Escritor velho;                                     // como o jogo 1 gravava
  velho.texto("Beto"); velho.u32(2); velho.real(1); velho.real(1); velho.u32(7);
  mostrar("da versão 1:", deBytes(embrulhar(1, velho.b)));
  mostrar("da versão 9:", deBytes(embrulhar(9, "???")));

  const std::string bom = emBytes(nina);
  std::map<std::string_view, int> conta;
  auto provar = [&](const std::string& b) { auto r = deBytes(b); ++conta[r ? "PASSOU" : nomeDe(r.error())]; };
  for (std::size_t i = 0; i < bom.size() * 255; ++i) {
    std::string ruim = bom;
    ruim[i / 255] = char(ruim[i / 255] ^ (i % 255 + 1));
    provar(ruim);
  }
  for (std::size_t n = 0; n < bom.size(); ++n) provar(bom.substr(0, n));
  std::println("\n{} bytes, todas as trocas de um byte e todos os cortes:", bom.size());
  for (auto [nome, n] : conta) std::println("  {:>6} {}", n, nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra -fsanitize=address,undefined teste.cpp -o teste && ./teste
```

```text saída
primeira vez:     não existe
salvo:            Nina, vida 80, 14 verdes, 5 azuis
anterior:         Nina, vida 80, 14 verdes, 3 azuis
da versão 1:      Beto, vida 66, 7 verdes, 0 azuis
da versão 9:      de um jogo mais novo

44 bytes, todas as trocas de um byte e todos os cortes:
    9180 alterado
    1060 cortado
    1024 não é um save
```

Mais de dez mil arquivos estragados, e nenhum "PASSOU". Os [sanitizers](/conceitos/sanitizers-endereco-thread-e-comportamento-indefinido) ligados garantem que nenhum deles fez o leitor sair do lugar na memória. Guarde esse teste: ele vale para qualquer formato que você criar.

## Agora você

1. Acrescente a mochila, uma lista de textos. Suba para a versão 3 e mantenha a 1 e a 2 abrindo.
2. Escreva `abrirPartida`, que tenta `p.sav`, depois `p.sav.bak`, e diz à pessoa qual usou.

> [!atencao] Não economize na conferência
>
> "Ninguém vai ter esse problema" não resiste a cem mil jogadores. Disco ruim, cabo solto e programa de limpeza existem. Quem perde o save escreve a avaliação do jogo naquela mesma noite.
