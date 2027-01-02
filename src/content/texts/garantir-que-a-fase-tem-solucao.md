> [!definicao]
>
> Um gerador faz milhares de fases, e ninguém vai jogar todas antes. **Garantir a solução** é fazer o próprio programa provar que dá para chegar ao fim: ou ele **confere** cada fase com uma busca, ou **constrói** seguindo regras que não permitem uma fase impossível.

> [!analogia] A tia que confere o caça ao tesouro
>
> Antes da festa, a tia esconde as pistas pelo quintal. Depois ela **faz o percurso inteiro** sozinha, da primeira à última, como se fosse uma criança. Descobre que a chave do baú ficou **dentro do baú**. Muda a chave de lugar e percorre de novo. Só então abre o portão para a criançada.

```animacao
tia-confere-o-tesouro-cpp
```

## O estado é mais que o lugar

Em uma fase com portas coloridas, "estar na sala 3" não diz tudo. Estar ali **com a chave azul** é outra situação. A busca percorre pares: lugar e chaves.

As chaves cabem em [bits](/conceitos/operadores-de-bits-e-flags-em-cpp). Com três chaves há oito combinações por casa, e a [busca em largura](/conceitos/busca-em-largura) continua pequena.

```cpp conferir.h
#pragma once
#include <string>
#include <utility>
#include <vector>

using Fase = std::vector<std::string>;      // '#' parede, 'E' entrada, 'S' saída, a b c chaves, A B C portas

struct Veredito { bool temSolucao; int passos; int estados; };

inline Veredito conferir(const Fase& f) {
  const int L = int(f[0].size()), A = int(f.size());
  std::vector<int> distancia(std::size_t(L * A * 8), -1), fila;
  for (int c = 0; c < L * A; ++c)
    if (f[std::size_t(c / L)][std::size_t(c % L)] == 'E') { fila.push_back(c * 8); distancia[std::size_t(c * 8)] = 0; }
  for (std::size_t k = 0; k < fila.size(); ++k) {
    const int estado = fila[k], casa = estado / 8, chaves = estado % 8, d = distancia[std::size_t(estado)];
    if (f[std::size_t(casa / L)][std::size_t(casa % L)] == 'S') return {true, d, int(k) + 1};
    for (auto [dx, dy] : {std::pair(1, 0), std::pair(-1, 0), std::pair(0, 1), std::pair(0, -1)}) {
      const int x = casa % L + dx, y = casa / L + dy;
      if (x < 0 || y < 0 || x >= L || y >= A) continue;
      const char c = f[std::size_t(y)][std::size_t(x)];
      if (c == '#') continue;
      if (c >= 'A' && c <= 'C' && !(chaves >> (c - 'A') & 1)) continue;          // porta sem a chave
      const int novas = c >= 'a' && c <= 'c' ? chaves | 1 << (c - 'a') : chaves;
      const int novo = (y * L + x) * 8 + novas;
      if (distancia[std::size_t(novo)] >= 0) continue;
      distancia[std::size_t(novo)] = d + 1;
      fila.push_back(novo);
    }
  }
  return {false, -1, int(fila.size())};
}
```

## Gerar e conferir

O gerador abaixo é descuidado de propósito. Divide o mapa em quatro salas, põe as portas e joga as chaves em **qualquer** lugar:

```cpp gerar.cpp
#include <format>
#include <print>
#include <random>
#include "conferir.h"

Fase gerar(unsigned semente) {
  std::mt19937 motor(semente);
  Fase f(7, std::string(33, ' '));
  f.front() = f.back() = std::string(33, '#');
  for (auto& l : f) l[0] = l[32] = l[8] = l[16] = l[24] = '#';
  for (int p = 0; p < 3; ++p) f[1 + motor() % 5][std::size_t(8 + 8 * p)] = char('A' + p);
  f[3][2] = 'E';
  f[3][30] = 'S';
  for (char chave : {'a', 'b', 'c'})
    for (;;) {
      char& casa = f[1 + motor() % 5][1 + motor() % 31];
      if (casa == ' ') { casa = chave; break; }
    }
  return f;
}
void mostrar(const Fase& f) { for (const auto& l : f) std::println("  {}", l); }

int main() {
  int boas = 0, mostradas = 0;
  for (unsigned s = 1; s <= 1000; ++s) {
    const Fase f = gerar(s);
    const Veredito v = conferir(f);
    boas += v.temSolucao;
    if ((s == 1 && !v.temSolucao) || (v.temSolucao && mostradas++ == 0)) {
      std::println("semente {}: {}, {} estados visitados", s, v.temSolucao ? std::format("solução em {} passos", v.passos) : "sem solução", v.estados);
      mostrar(f);
    }
  }
  std::println("com solução: {} de 1000", boas);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra gerar.cpp -o gerar && ./gerar
```

```text saída
semente 1: sem solução, 175 estados visitados
  #################################
  #       A       #       #       #
  #       #    c  #       #       #
  # E     #       #       #     S #
  #      a#       #     b #       #
  #       #       B       C       #
  #################################
semente 3: solução em 36 passos, 299 estados visitados
  #################################
  #       # b     #       #       #
  #       A       #       #       #
  # E  a  #       #       C     S #
  #       #       B       #       #
  #       #       #  c    #       #
  #################################
com solução: 96 de 1000
```

Nove em cada dez fases prenderiam o jogador, com a chave de alguma porta **atrás** dela. A conta confirma. A primeira chave só serve na primeira sala, uma de quatro. A segunda, em duas de quatro. A terceira, em três: 1/4 × 2/4 × 3/4 dá 9,4%.

## Os dois caminhos

| | Conferir e tentar de novo | Construir certo |
| --- | --- | --- |
| Como | Gera, testa, joga fora | Cada passo mantém a fase possível |
| Vantagem | O gerador pode ser qualquer um | Sai na primeira |
| Cuidado | Se quase tudo falha, demora | Precisa pensar na regra |

Aqui a regra de construção cabe em uma frase: **a chave de uma porta vai em uma sala que já se alcança sem ela**. Ponha a chave A na primeira sala, a B em uma das duas primeiras, a C em uma das três. Nenhuma fase sai impossível.

Use os dois. A construção garante, e a conferência descobre o dia em que alguém mudar a construção.

## Sempre com limite

```cpp
Fase escolher(unsigned semente) {
  for (unsigned t = 0; t < 50; ++t)
    if (Fase f = gerar(semente + t); conferir(f).temSolucao) return f;
  return faseReserva();                       // feita à mão, guardada no jogo
}
```

Registre quando a reserva é usada. Se aparecer muito, há um defeito no gerador.

## O que mais a busca responde

- **Tamanho:** os passos dizem se a fase é curta ou longa demais.
- **Preso no meio:** se o jogador pode **gastar** a chave na porta errada ou cair em um buraco, ter solução no início não garante nada. De cada estado alcançável, ainda se chega ao fim?
- **Atalho acidental:** a solução passou sem abrir a porta C? Então ela não serve para nada.
- **Recursos:** some as baterias do caminho e compare com o que os inimigos costumam tirar.

Para saltos e corridas, a busca precisa das medidas de verdade: quanto o herói pula, com que altura. Guarde essas medidas em **um** lugar, usado pelo jogo e pelo conferidor.

> [!nao] Vale para fases feitas à mão
>
> Rode o conferidor em todas as fases do jogo a cada versão, junto com os [testes](/conceitos/testar-codigo-de-jogo). Uma porta movida por engano aparece em segundos, e não na avaliação de um jogador irritado.

> [!atencao] O conferidor que joga melhor que gente
>
> A busca encontra o caminho perfeito, sabendo de tudo. Uma pessoa não sabe onde está a chave. "Tem solução" é o mínimo, e não o mesmo que "é boa". Dê folga no tempo e nos recursos, e ponha gente para jogar.
