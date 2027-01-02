> [!definicao]
>
> **Confiabilidade sobre UDP** é acrescentar, por sua conta, a parte do TCP de que você precisa: saber **o que chegou** e **repetir o que faltou**. A vantagem é escolher mensagem por mensagem. Um evento importante é repetido, e uma posição velha é esquecida.

> [!analogia] As figurinhas pelo correio
>
> Você manda envelopes **numerados** com figurinhas para uma prima. A cada carta, ela responde: "o último que chegou foi o 12; dos anteriores, falta o 10". Com essa frase curta você sabe o destino de todos. Não precisa mandar tudo de novo: põe no próximo envelope só o que estava no 10.

```animacao
figurinhas-numeradas-cpp
```

## O recibo

Cada pacote que sai tem um número: 1, 2, 3. Cada pacote que volta traz um **recibo**, com dois campos:

- o número do **último** que chegou;
- 32 bits, um para cada pacote **anterior** a ele: ligado quer dizer "chegou".

São 6 bytes que contam a história dos últimos 33 pacotes. Mesmo que um recibo se perca, o seguinte repete a informação.

```cpp recibo.h
#pragma once
#include <cstdint>

struct Recibo {
  std::uint16_t ultimo = 0;
  std::uint32_t antes = 0;                       // bit 0: ultimo-1, bit 1: ultimo-2...
};

// O número dá a volta: depois de 65535 vem 0. Esta conta continua certa.
inline bool maisNovo(std::uint16_t a, std::uint16_t b) { return std::int16_t(a - b) > 0; }

inline void anotar(Recibo& r, std::uint16_t numero) {
  if (maisNovo(numero, r.ultimo)) {
    const int pulo = std::uint16_t(numero - r.ultimo);
    r.antes = pulo > 32 ? 0 : std::uint32_t((std::uint64_t(r.antes) << 1 | 1) << (pulo - 1));
    r.ultimo = numero;
  } else if (int atras = std::uint16_t(r.ultimo - numero); atras >= 1 && atras <= 32) {
    r.antes |= 1u << (atras - 1);                // chegou fora de ordem
  }
}

inline bool chegou(const Recibo& r, std::uint16_t numero) {
  if (numero == r.ultimo) return true;
  const int atras = std::uint16_t(r.ultimo - numero);
  return atras >= 1 && atras <= 32 && (r.antes >> (atras - 1) & 1);
}
```

`maisNovo` resolve um detalhe que derruba jogos depois de meia hora. O número tem 16 bits e volta a zero. A 30 pacotes por segundo, isso acontece a cada 36 minutos. Subtrair e olhar o sinal dá a resposta certa também na virada.

## Repetir até confirmar

Agora os eventos. O Faísca pega três baterias e o servidor precisa saber de todas. A rede perde os pacotes 1, 3 e 4, e também um recibo:

```cpp confiavel.cpp
#include <print>
#include <set>
#include <string>
#include <vector>
#include "recibo.h"

struct Evento { int id; std::string texto; std::set<std::uint16_t> foiEm; };

int main() {
  const std::set<int> perdidos{1, 3, 4}, recibosPerdidos{5};
  std::vector<Evento> pendentes;                 // de quem envia: ainda sem confirmação
  Recibo recibo;                                 // de quem recebe
  int proximoEvento = 1;                         // de quem recebe: o próximo a aplicar

  for (std::uint16_t n = 1; n <= 7; ++n) {
    if (n == 1) pendentes.push_back({1, "bateria azul", {}});
    if (n == 2) pendentes.push_back({2, "bateria verde", {}});
    if (n == 4) pendentes.push_back({3, "bateria rubi", {}});

    std::print("pacote {} leva [", n);
    for (Evento& e : pendentes) { e.foiEm.insert(n); std::print(" {}", e.id); }
    std::print(" ] ");
    if (perdidos.contains(n)) { std::println("perdido"); continue; }

    anotar(recibo, n);
    for (const Evento& e : pendentes)
      if (e.id == proximoEvento) { std::print("aplica \"{}\" ", e.texto); ++proximoEvento; }

    if (recibosPerdidos.contains(n)) { std::println("(recibo perdido)"); continue; }
    std::erase_if(pendentes, [&](const Evento& e) {
      for (auto p : e.foiEm) if (chegou(recibo, p)) return true;
      return false;
    });
    std::println("confirma; faltam {}", pendentes.size());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra confiavel.cpp -o confiavel && ./confiavel
```

```text saída
pacote 1 leva [ 1 ] perdido
pacote 2 leva [ 1 2 ] aplica "bateria azul" aplica "bateria verde" confirma; faltam 0
pacote 3 leva [ ] perdido
pacote 4 leva [ 3 ] perdido
pacote 5 leva [ 3 ] aplica "bateria rubi" (recibo perdido)
pacote 6 leva [ 3 ] confirma; faltam 0
pacote 7 leva [ ] confirma; faltam 0
```

Siga a bateria rubi, o evento 3. Ela saiu no pacote 4, que se perdeu. Foi de novo no 5, que chegou, mas o recibo sumiu. Quem envia não sabe disso e a mandou **outra vez** no 6. O receptor já estava esperando o evento 4, então não contou a bateria em dobro.

Esse é o coração do assunto: quem envia pode repetir, e quem recebe precisa **reconhecer a repetição**.

## Repetir em todo pacote ou esperar?

| Jeito | Quando serve |
| --- | --- |
| Repetir em todo pacote até confirmar | Mensagens pequenas e raras. É o do exemplo |
| Esperar um tempo e repetir | Mensagens grandes. O tempo costuma ser um pouco mais que o de ida e volta |
| Nunca repetir | Posição, mira, qualquer coisa que envelhece |

Em geral um jogo tem dois ou três **canais** com regras diferentes dentro do mesmo socket: um sem garantia, um confiável em ordem e, às vezes, um confiável sem ordem.

## Arquivo grande no meio da partida

Um mapa de 2 MB não cabe em um pacote. Corte em pedaços numerados de uns 1.000 bytes e confirme cada pedaço com o mesmo recibo. Mande poucos por vez. Despejar os dois mil de uma vez enche a conexão do jogador, e as posições ficam presas atrás deles.

> [!atencao] Transformar tudo em confiável
>
> Se toda mensagem for confiável e em ordem, você reescreveu o TCP, com a mesma espera do [trenzinho](/conceitos/tcp-e-udp-em-jogos). Marque como confiável só o que faria falta se sumisse.
