> [!definicao]
>
> Um **identificador** é um valor pequeno que diz **qual** objeto, sem ser o objeto. O **handle** junta uma posição e uma geração, e vale durante a partida. O **GUID** é um número de 128 bits sorteado, que vale para sempre. O **hash de nome** troca um texto por um número calculado.

> [!analogia] O gato na clínica
>
> Na clínica veterinária, o gato recebe a **senha 12** de hoje. Amanhã, a 12 será de um cachorro. Ele tem também um **microchip**, com um número que nenhum outro bicho no mundo tem. E tem um **nome**, Bolota, que todos usam para chamar, embora existam outros Bolotas. Cada identificação serve para uma pergunta.

```animacao
gato-na-clinica-cpp
```

## Handle: a senha do dia

Os inimigos moram em um `vector`, e os lugares são reaproveitados. Um míssil que guardou "o inimigo da posição 1" pode perseguir o morador seguinte. A **geração** resolve: cada vez que o lugar troca de dono, ela sobe.

```cpp lugares.h
#pragma once
#include <cstdint>
#include <optional>
#include <vector>

struct Handle {
  std::uint32_t lugar = 0, geracao = 0;              // geração 0 quer dizer "nenhum"
  bool operator==(const Handle&) const = default;
};

template <class T>
class Lugares {
  struct Vaga { std::optional<T> dono; std::uint32_t geracao = 0; };
  std::vector<Vaga> vagas;
  std::vector<std::uint32_t> livres;
public:
  Handle criar(T coisa) {
    if (livres.empty()) { livres.push_back(std::uint32_t(vagas.size())); vagas.emplace_back(); }
    std::uint32_t i = livres.back();
    livres.pop_back();
    vagas[i].dono = std::move(coisa);
    return {i, ++vagas[i].geracao};                  // cada dono novo, uma geração nova
  }
  T* achar(Handle h) {                               // nulo se já não é ele
    if (h.lugar >= vagas.size()) return nullptr;
    Vaga& v = vagas[h.lugar];
    return v.dono && v.geracao == h.geracao ? &*v.dono : nullptr;
  }
  void soltar(Handle h) {
    if (!achar(h)) return;
    vagas[h.lugar].dono.reset();
    livres.push_back(h.lugar);
  }
};
```

```cpp missil.cpp
#include <print>
#include <string>
#include "lugares.h"

int main() {
  Lugares<std::string> inimigos;
  Handle aspirador = inimigos.criar("aspirador");
  Handle alvo = aspirador;                           // o míssil guarda o handle
  std::println("alvo: lugar {}, geração {}", alvo.lugar, alvo.geracao);

  inimigos.soltar(aspirador);
  Handle novo = inimigos.criar("gatinho");
  std::println("novo: lugar {}, geração {}", novo.lugar, novo.geracao);

  auto* ainda = inimigos.achar(alvo);
  std::println("o míssil acha: {}", ainda ? *ainda : "ninguém, pode explodir em paz");
  std::println("tamanho do handle: {} bytes", sizeof(Handle));
}
```

```bash
g++ -std=c++23 -Wall -Wextra missil.cpp -o missil && ./missil
```

```text saída
alvo: lugar 0, geração 1
novo: lugar 0, geração 2
o míssil acha: ninguém, pode explodir em paz
tamanho do handle: 8 bytes
```

O lugar é o mesmo, a geração não. O gatinho está salvo. Com um ponteiro, o míssil teria acertado o bicho errado sem nenhum aviso.

O EnTT faz o mesmo com a entidade: um número só, com alguns bits para o lugar e outros para a geração.

## GUID: o microchip

O handle morre quando o jogo fecha. Para a fase dizer "esta porta usa a textura tal", é preciso um nome que aguente **mudar o arquivo de pasta**. O GUID é sorteado quando o arquivo entra no projeto e nunca mais muda:

```cpp guid.cpp
#include <array>
#include <cstdint>
#include <print>
#include <random>
#include <string>

std::string guid(std::random_device& acaso) {
  std::array<std::uint8_t, 16> b;
  for (auto& x : b) x = std::uint8_t(acaso());
  b[6] = (b[6] & 0x0f) | 0x40;                       // marca: versão 4, sorteado
  b[8] = (b[8] & 0x3f) | 0x80;
  std::string t;
  for (std::size_t i = 0; i < 16; ++i) {
    if (i == 4 || i == 6 || i == 8 || i == 10) t += '-';
    t += std::format("{:02x}", b[i]);
  }
  return t;
}

int main() {
  std::random_device acaso;
  for (const char* arquivo : {"porta.png", "faisca.glb", "salto.wav"})
    std::println("{}  {}", guid(acaso), arquivo);
}
```

```bash
g++ -std=c++23 -Wall -Wextra guid.cpp -o guid && ./guid
```

```text saída
e6bc6e38-56d0-4ba0-889f-4d6c0050aba0  porta.png
436a7c74-f689-4f96-9a31-7f1e479b8f5a  faisca.glb
b234e53c-61fa-4939-9894-983ddb69ec4a  salto.wav
```

Duas pessoas criam arquivos ao mesmo tempo, sem conversar, e os números não se repetem na prática. Onde guardar? Em um arquivo ao lado, com o mesmo nome e outra terminação. A Unity usa `.meta`. **Ele vai para o Git junto.** Sem ele, cada computador sorteia outro número e as ligações se perdem.

## Hash de nome: chamar por Bolota, rápido

Comparar textos letra por letra a cada quadro custa. Um **hash** transforma o nome em um número, e a conta pode ser feita na compilação. A **FNV-1a** cabe em três linhas:

```cpp nomes.cpp
#include <cstdint>
#include <map>
#include <print>
#include <string>
#include <string_view>

constexpr std::uint32_t fnv(std::string_view s) {
  std::uint32_t h = 2166136261u;
  for (char c : s) h = (h ^ std::uint8_t(c)) * 16777619u;
  return h;
}
consteval std::uint32_t operator""_id(const char* s, std::size_t n) { return fnv({s, n}); }

class Nomes {
  std::map<std::uint32_t, std::string> visto;
public:
  bool cadastrar(const std::string& nome) {
    auto [it, novo] = visto.try_emplace(fnv(nome), nome);
    if (novo || it->second == nome) return true;
    std::println("COLISÃO: \"{}\" e \"{}\" dão {:08x}", nome, it->second, it->first);
    return false;
  }
};

int main() {
  std::println("img/porta = {:08x}", "img/porta"_id);          // já vem pronto no executável

  std::string doArquivo = "som/salto";
  switch (fnv(doArquivo)) {
    case "img/porta"_id: std::println("é a porta"); break;
    case "som/salto"_id: std::println("é o salto"); break;
  }

  Nomes n;
  for (const char* nome : {"img/porta", "som/salto", "liquid", "costarring"}) n.cadastrar(nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra nomes.cpp -o nomes && ./nomes
```

```text saída
img/porta = bc443169
é o salto
COLISÃO: "costarring" e "liquid" dão 5e4daa9d
```

`consteval` obriga o compilador a fazer a conta. Até o `switch`, que só aceita números, passou a funcionar com nomes.

A última linha é real: duas palavras diferentes com o mesmo número. Com 32 bits e uns poucos milhares de nomes isso é raro, mas acontece. Por isso o cadastro confere ao carregar e avisa a equipe, que troca um dos nomes. Com 64 bits, a chance fica desprezível.

## Qual usar

| Preciso de | Use |
| --- | --- |
| "Este inimigo ainda está vivo?" | Handle |
| Ligar fase, modelo e textura em arquivos | GUID |
| Chamar um som ou uma ação pelo nome no código | Hash de nome |
| Salvar qual porta foi aberta | GUID ou nome, nunca handle |

Na carga, um vira o outro: o arquivo cita o GUID, o [gerenciador de recursos](/conceitos/gerenciador-de-recursos-em-jogos) carrega e devolve um handle, e o quadro só usa o handle.

> [!atencao] Guarde o nome na versão de testes
>
> Um erro que diz "não achei 5f0a31c8" não ajuda ninguém. Mantenha a tabela de número para nome na versão da equipe, e mostre os dois na mensagem.
