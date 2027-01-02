> [!definicao]
>
> Nesta prática você faz o **placar de recordes** do jogo do Faísca: os cinco melhores, guardados em um arquivo de texto. Ele junta [structs comparáveis](/conceitos/comparar-com-o-operador-nave-espacial-em-cpp), [ordenação](/conceitos/ordenar-e-buscar-com-algoritmos-em-cpp), [arquivos](/conceitos/ler-e-gravar-arquivos-com-fstream-em-cpp) e [conversão de texto](/conceitos/converter-entre-texto-e-numero-em-cpp).

> [!analogia] O quadro dos campeões
>
> No clube há um quadro com os cinco melhores tempos da natação. Quando alguém bate um, a secretária **não apaga** o quadro na frente de todos. Ela escreve um quadro **novo**, na sala dela, confere, e troca um pelo outro. Se a caneta falhar no meio, o da parede continua lá, inteiro.

```animacao
quadro-de-campeoes-cpp
```

## O formato

Uma linha por recorde, com os campos separados por `;`:

```text recordes.txt
Nina;1250;73
Beto;980;64
```

Nome, pontos, segundos. Dá para abrir em qualquer editor e consertar à mão.

## As regras, em um cabeçalho

```cpp placar.h
#pragma once
#include <algorithm>
#include <charconv>
#include <compare>
#include <filesystem>
#include <fstream>
#include <optional>
#include <print>
#include <string>
#include <string_view>
#include <vector>

struct Recorde {
  std::string nome;
  int pontos = 0;
  int segundos = 0;

  std::strong_ordering operator<=>(const Recorde& o) const {
    if (auto c = o.pontos <=> pontos; c != 0) return c;
    if (auto c = segundos <=> o.segundos; c != 0) return c;
    return nome <=> o.nome;
  }
  bool operator==(const Recorde&) const = default;
};

inline std::optional<int> numero(std::string_view t) {
  int n = 0;
  auto [parou, erro] = std::from_chars(t.data(), t.data() + t.size(), n);
  if (erro != std::errc{} || parou != t.data() + t.size()) return std::nullopt;
  return n;
}

inline std::optional<Recorde> ler_linha(std::string_view linha) {
  auto a = linha.find(';');
  auto b = linha.rfind(';');
  if (a == std::string_view::npos || a == b) return std::nullopt;
  auto pontos = numero(linha.substr(a + 1, b - a - 1));
  auto segundos = numero(linha.substr(b + 1));
  if (a == 0 || !pontos || !segundos) return std::nullopt;
  return Recorde{std::string(linha.substr(0, a)), *pontos, *segundos};
}

class Placar {
public:
  static constexpr std::size_t limite = 5;

  explicit Placar(std::filesystem::path arquivo) : arquivo_(std::move(arquivo)) {
    std::ifstream entrada(arquivo_);
    std::string linha;
    for (int n = 1; std::getline(entrada, linha); ++n) {
      if (auto r = ler_linha(linha)) melhores_.push_back(*r);
      else std::println("linha {} ignorada: {}", n, linha);
    }
    arrumar();
  }

  bool acrescentar(const Recorde& novo) {
    melhores_.push_back(novo);
    arrumar();
    return std::ranges::contains(melhores_, novo);
  }

  bool gravar() const {
    auto rascunho = arquivo_;
    rascunho += ".tmp";
    std::ofstream saida(rascunho);
    for (const auto& r : melhores_) std::println(saida, "{};{};{}", r.nome, r.pontos, r.segundos);
    saida.close();
    if (!saida) return false;
    std::error_code erro;
    std::filesystem::rename(rascunho, arquivo_, erro);
    return !erro;
  }

  const std::vector<Recorde>& melhores() const { return melhores_; }

private:
  void arrumar() {
    std::ranges::sort(melhores_);
    if (melhores_.size() > limite) melhores_.resize(limite);
  }

  std::filesystem::path arquivo_;
  std::vector<Recorde> melhores_;
};
```

Os pontos que merecem uma segunda leitura:

- O `<=>` põe **mais pontos** primeiro e, no empate, **menos tempo**. A regra mora no tipo, e o `sort` não precisa saber dela.
- `ler_linha` devolve um [optional](/conceitos/optional-variant-e-expected-em-cpp). Uma linha estragada vira "nada", e a leitura continua.
- Se o arquivo não existe, o laço não roda e o placar começa vazio. É o certo na primeira partida.
- `gravar` escreve no rascunho, **confere**, e só então renomeia. É a ponte nova ao lado da velha, das [garantias de segurança](/conceitos/garantias-de-seguranca-em-excecoes-em-cpp).

## A conversa com a pessoa

```cpp main.cpp
#include "placar.h"

int main(int argc, char** argv) {
  Placar placar("recordes.txt");
  if (argc == 4) {
    std::string nome = argv[1];
    auto pontos = numero(argv[2]);
    auto segundos = numero(argv[3]);
    if (nome.empty() || nome.contains(';') || !pontos || !segundos) {
      std::println("uso: placar NOME PONTOS SEGUNDOS, sem ponto e vírgula no nome");
      return 1;
    }
    bool entrou = placar.acrescentar({nome, *pontos, *segundos});
    std::println("{}", entrou ? "entrou no placar!" : "desta vez não deu");
    if (!placar.gravar()) std::println("não consegui gravar");
  }
  int lugar = 1;
  for (const auto& r : placar.melhores()) {
    std::println("{}º {:<8}{:>6} pontos {:>4}s", lugar++, r.nome, r.pontos, r.segundos);
  }
}
```

`argc` diz quantas palavras vieram na linha de comando, contando o nome do programa. `argv` são as palavras.

## Usar

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o placar
./placar Nina 1250 73 | head -1
./placar Beto 980 64 | head -1
./placar José 1250 60
```

```text saída
entrou no placar!
entrou no placar!
entrou no placar!
1º José      1250 pontos   60s
2º Nina      1250 pontos   73s
3º Beto       980 pontos   64s
```

O `head -1` mostra apenas a primeira linha de cada resposta, para encurtar. José empatou com Nina em pontos e foi mais rápido. Agora com o arquivo estragado de propósito e mais gente:

```bash
echo "Caio;muitos;10" >> recordes.txt
./placar Duda 400 30 | head -2
./placar Edu 300 30 > /dev/null
./placar Lia 100 20
```

```text saída
linha 4 ignorada: Caio;muitos;10
entrou no placar!
desta vez não deu
1º José      1250 pontos   60s
2º Nina      1250 pontos   73s
3º Beto       980 pontos   64s
4º Duda       400 pontos   30s
5º Edu        300 pontos   30s
```

A linha do Caio foi apontada uma vez e sumiu na gravação seguinte. Lia ficou em sexto e não entrou. O acento do José também voltou inteiro do arquivo. (`> /dev/null` joga a resposta fora.)

Um nome com `;`, que estragaria o formato, é recusado antes de chegar ao arquivo.

## Se a luz cair

No meio do rascunho, sobra o arquivo antigo, inteiro, e um `.tmp` pela metade que ninguém lê. Depois do `rename`, sobra o novo, inteiro. Uma ressalva honesta: o sistema pode demorar a mandar os dados ao disco. Para garantia total existe uma chamada própria de cada sistema, `fsync` no Linux. Para um placar, a receita acima já resolve quase todos os acidentes.

## Agora você

1. Guarde a **data** do recorde com [std::chrono](/conceitos/chrono-em-cpp). Como ler os arquivos antigos, sem esse campo?
2. Separe por fase: um `std::map<std::string, std::vector<Recorde>>`.
3. Escreva testes para `ler_linha` com `static_assert` ou `assert`: linha vazia, sem nome, com número negativo.

> [!nao] E a trapaça?
>
> Qualquer um abre o arquivo e escreve um milhão de pontos. Em um jogo de uma pessoa só, tudo bem. Em um placar pela internet, quem decide a pontuação precisa ser o [servidor](/conceitos/servidor-com-autoridade-em-jogos).

> [!atencao] Dois programas ao mesmo tempo
>
> Se duas cópias do jogo gravarem juntas, a última apaga o recorde da outra. Para um placar caseiro, deixe só uma cópia aberta. Para vários jogadores, é hora de um banco de dados.
