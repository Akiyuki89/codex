> [!definicao]
>
> **Gravar uma partida**, aqui, não é filmar a tela. É guardar o que **entrou** no jogo: a semente da sorte e os botões de cada quadro. Como as regras são sempre as mesmas, entregar as mesmas entradas refaz a partida inteira.

> [!analogia] A pianola
>
> A pianola é um piano que toca sozinho. Dentro dela há um **rolo de papel furado**: cada furo diz qual tecla desce e quando. O rolo não guarda o som. Guarda **os dedos do pianista**. Ponha o mesmo rolo, e a mesma música sai de novo. Se uma corda estiver desafinada, a nota errada aparece sempre no mesmo furo.

```animacao
pianola-cpp
```

## Para que serve

- **Repetir um defeito.** O testador manda o arquivo, e você vê a queda acontecer na sua mesa, com o depurador ligado.
- **Testar sozinho.** Uma partida gravada, da primeira à última fase, roda toda noite no servidor.
- **Medir.** O mesmo trajeto, sempre igual, mostra se o jogo ficou mais lento.
- **Mostrar.** Fantasmas em corridas e replays de luta são a mesma técnica.

## Um jogo que se repete

As regras: passo fixo, sorte com semente própria e **nada** de relógio ou teclado lá dentro.

```cpp jogo.h
#pragma once
#include <cstdint>
#include <random>

enum Botao : std::uint8_t { Direita = 1, Esquerda = 2, Pular = 4 };

struct Jogo {
  std::mt19937 sorte;
  int x = 0, y = 0, velY = 0, baterias = 0, proxima = 40;      // inteiros: mesma conta em todo lugar
  explicit Jogo(std::uint32_t semente) : sorte(semente) {}

  void quadro(std::uint8_t b) {
    if (b & Direita) x += 3;
    if (b & Esquerda) x -= 3;
    if ((b & Pular) && y == 0) velY = 12;
    y += velY;
    velY = y > 0 ? velY - 1 : 0;
    if (y < 0) y = 0;
    if (x >= proxima) { ++baterias; proxima = x + 20 + int(sorte() % 60); }
  }

  std::uint64_t resumo() const {                               // um número que muda se qualquer coisa mudar
    std::uint64_t h = 14695981039346656037u;
    for (int v : {x, y, velY, baterias, proxima}) h = (h ^ std::uint32_t(v)) * 1099511628211u;
    return h;
  }
};
```

## O rolo

Como a pessoa segura o mesmo botão por muitos quadros, guarde "**quantos** quadros com **esta** combinação". Junto, um resumo do estado a cada segundo:

```cpp rolo.h
#pragma once
#include <cstdint>
#include <fstream>
#include <string>
#include <vector>

struct Trecho { int quadros; int botoes; };

struct Rolo {
  std::uint32_t semente = 0;
  std::vector<Trecho> trechos;
  std::vector<std::uint64_t> resumos;                          // um a cada 60 quadros

  void anotar(std::uint8_t b) {
    if (!trechos.empty() && trechos.back().botoes == b) ++trechos.back().quadros;
    else trechos.push_back({1, b});
  }
  void gravar(const std::string& nome) const {
    std::ofstream f(nome);
    f << semente << ' ' << trechos.size() << ' ' << resumos.size() << '\n';
    for (auto& t : trechos) f << t.quadros << ' ' << t.botoes << '\n';
    for (auto r : resumos) f << r << '\n';
  }
  static Rolo ler(const std::string& nome) {
    std::ifstream f(nome);
    Rolo r;
    std::size_t nt = 0, nr = 0;
    f >> r.semente >> nt >> nr;
    r.trechos.resize(nt);
    r.resumos.resize(nr);
    for (auto& t : r.trechos) f >> t.quadros >> t.botoes;
    for (auto& x : r.resumos) f >> x;
    return r;
  }
};
```

Gravar, com uma "pessoa" que corre e pula de vez em quando por um minuto:

```cpp gravar.cpp
#include <filesystem>
#include <print>
#include "jogo.h"
#include "rolo.h"

int main() {
  Rolo rolo{.semente = 2027, .trechos = {}, .resumos = {}};
  Jogo jogo(rolo.semente);
  for (int q = 1; q <= 3600; ++q) {
    std::uint8_t b = q % 400 < 350 ? Direita : Esquerda;
    if (q % 90 < 10) b |= Pular;
    jogo.quadro(b);
    rolo.anotar(b);
    if (q % 60 == 0) rolo.resumos.push_back(jogo.resumo());
  }
  rolo.gravar("partida.rolo");
  std::println("{} baterias; {} trechos; {} bytes no arquivo", jogo.baterias, rolo.trechos.size(),
               std::filesystem::file_size("partida.rolo"));
}
```

```cpp repetir.cpp
#include <print>
#include "jogo.h"
#include "rolo.h"

int main() {
  const Rolo rolo = Rolo::ler("partida.rolo");
  Jogo jogo(rolo.semente);
  int q = 0;
  for (auto& t : rolo.trechos)
    for (int i = 0; i < t.quadros; ++i) {
      jogo.quadro(std::uint8_t(t.botoes));
      if (++q % 60 == 0 && rolo.resumos[std::size_t(q / 60 - 1)] != jogo.resumo()) {
        std::println("DIFERENTE no segundo {} (x = {}, baterias = {})", q / 60, jogo.x, jogo.baterias);
        return 1;
      }
    }
  std::println("partida igual: {} quadros, {} baterias", q, jogo.baterias);
}
```

```bash
g++ -std=c++23 -Wall -Wextra gravar.cpp -o gravar && ./gravar
g++ -std=c++23 -Wall -Wextra repetir.cpp -o repetir && ./repetir
```

```text saída
163 baterias; 95 trechos; 1708 bytes no arquivo
partida igual: 3600 quadros, 163 baterias
```

Um minuto de jogo, e o arquivo é menor que um ícone.

## A corda desafinada

Alguém "melhora" o andar para a esquerda: troca `x -= 3` por `x -= 4` em `jogo.h`. Repita a partida gravada:

```text saída
DIFERENTE no segundo 6 (x = 1003, baterias = 21)
```

O teste diz **quando** as duas histórias se separaram: foi a primeira vez que a pessoa andou para a esquerda. Daí em diante é olhar o que houve naquele segundo. Resumo só no fim diria apenas "deu diferente".

Se a mudança foi de propósito, grave o rolo de novo. Uma alteração no pulo inutiliza todos os rolos antigos, e por isso poucos e bons valem mais que centenas. Grave junto a [versão do jogo](/conceitos/simbolos-de-depuracao-e-versoes).

## O que quebra a repetição

| Culpado | Conserto |
| --- | --- |
| Tempo do quadro variável | [Passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel) |
| `rand()` dividido com partículas e sons | Um gerador só para as regras |
| Percorrer `unordered_map` | A ordem não é garantida: use `map` ou ordene |
| Threads terminando em ordem diferente | Juntar os resultados sempre na mesma ordem |
| Variável sem valor inicial | [Sanitizers](/conceitos/sanitizers-endereco-thread-e-comportamento-indefinido) e Valgrind |
| `float` em processadores diferentes | [Ponto fixo](/conceitos/ponto-fixo-e-contas-repetiveis), ou aceitar só na mesma máquina |

São as mesmas exigências do [lockstep](/conceitos/lockstep-deterministico-em-jogos) em rede. Quem quer replay e multiplayer paga essa conta uma vez só.

> [!atencao] Deixar para o fim
>
> Um jogo que nunca precisou se repetir tem dezenas de leituras de relógio e de sorte espalhadas. Ligar a gravação na primeira semana custa uma tarde, e ela acusa cada deslize no dia em que nasce.
