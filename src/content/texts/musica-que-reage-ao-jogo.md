> [!definicao]
>
> **Música que reage** muda com o que acontece: fica tensa quando o inimigo chega e acalma quando ele se vai, **sem corte audível**. Ela é composta em partes já pensando nisso, e o jogo decide quais tocam.

> [!analogia] A bateria da escola de samba
>
> No ensaio, começa só o **surdo**. O mestre aponta, entram os **tamborins**. Aponta de novo, entra a **cuíca**. Ninguém parou para recomeçar: todos tocavam a mesma música, e alguns esperavam calados. E quando o mestre quer mudar o **ritmo**, ele não corta no meio. Levanta a mão, espera **fechar o compasso**, e aí todos viram juntos.

```animacao
bateria-da-escola-de-samba-cpp
```

## Duas ferramentas

| | Camadas (vertical) | Trechos (horizontal) |
| --- | --- | --- |
| O que muda | O **volume** de cada camada | **Qual** trecho toca |
| Quando muda | A qualquer instante | No fim do compasso ou da frase |
| Passagem | Suave, em segundos | Na batida, às vezes com uma virada no meio |
| Bom para | Tensão subindo e descendo | Mudar de lugar, chefe, vitória |

As camadas começam **todas juntas** e tocam o tempo inteiro, mesmo com volume zero. Se a percussão fosse iniciada só na hora da briga, entraria fora do tempo.

## Achar o próximo compasso

A 120 batidas por minuto, cada batida dura 60 ÷ 120 = **0,5** segundo. Um compasso de quatro batidas dura **2** segundos. Pedido aos 5,3 segundos, o próximo compasso começa em 6.

O relógio certo é a quantidade de **amostras já tocadas**. O tempo dos quadros escorrega em relação à placa de som, e em alguns minutos a virada cai fora da batida.

```cpp musica.h
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <optional>
#include <string>
#include <utility>

class Musica {
 public:
  Musica(std::string trecho, float batidasPorMinuto) : trecho_(std::move(trecho)), compasso_(long(RITMO * 60 / batidasPorMinuto * 4)) {}

  void pedir(std::string novo) { if (novo != trecho_) pedido_ = std::move(novo); }      // espera o compasso

  // Anda um bloco de amostras. Devolve verdadeiro se o trecho virou.
  bool passo(long amostras, float tensao) {
    const long antes = tocadas_ / compasso_;
    tocadas_ += amostras;
    const float dt = float(amostras) / RITMO;
    const std::array alvo{1.0f, std::clamp(tensao * 2, 0.0f, 1.0f), std::clamp(tensao * 2 - 1, 0.0f, 1.0f)};
    for (std::size_t i = 0; i < volume.size(); ++i)
      volume[i] += (alvo[i] - volume[i]) * (1 - std::exp(-2 * dt));                     // suave, em segundos
    if (pedido_ && tocadas_ / compasso_ != antes) {
      trecho_ = *std::exchange(pedido_, std::nullopt);
      return true;
    }
    return false;
  }
  const std::string& trecho() const { return trecho_; }
  float segundos() const { return float(tocadas_) / RITMO; }
  std::array<float, 3> volume{1, 0, 0};                    // base, percussão, metais

 private:
  static constexpr long RITMO = 48000;
  std::string trecho_;
  std::optional<std::string> pedido_;
  long compasso_, tocadas_ = 0;
};
```

Uma partida de 20 segundos: o inimigo chega aos 4, o chefe é pedido aos 9,3 e a calma volta aos 15.

```cpp main.cpp
#include <print>
#include "musica.h"

int main() {
  Musica m("explorar", 120);
  auto barra = [](float v) { return std::string(int(v * 10 + 0.5f), '|'); };
  std::println("tempo   {:<12}{:<12}{:<12}trecho", "base", "percussão", "metais");
  for (int bloco = 1; bloco <= 200; ++bloco) {             // blocos de um décimo de segundo
    const float t = bloco * 0.1f;
    const float tensao = t < 4 ? 0 : t < 9 ? 0.5f : t < 15 ? 1 : 0;
    if (bloco == 93) { m.pedir("chefe"); std::println("{:>4.1f} s  pediu o trecho do chefe", t); }
    if (m.passo(4800, tensao)) std::println("{:>4.1f} s  virou para: {}", m.segundos(), m.trecho());
    if (bloco % 20 == 0)
      std::println("{:>4.1f} s  {:<12}{:<12}{:<12}{}", t, barra(m.volume[0]), barra(m.volume[1]), barra(m.volume[2]), m.trecho());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
tempo   base        percussão   metais      trecho
 2.0 s  ||||||||||                          explorar
 4.0 s  ||||||||||  ||                      explorar
 6.0 s  ||||||||||  ||||||||||              explorar
 8.0 s  ||||||||||  ||||||||||              explorar
 9.3 s  pediu o trecho do chefe
10.0 s  virou para: chefe
10.0 s  ||||||||||  ||||||||||  |||||||||   chefe
12.0 s  ||||||||||  ||||||||||  ||||||||||  chefe
14.0 s  ||||||||||  ||||||||||  ||||||||||  chefe
16.0 s  ||||||||||  |           |           chefe
18.0 s  ||||||||||                          chefe
20.0 s  ||||||||||                          chefe
```

O pedido aos 9,3 esperou o compasso fechar, aos 10. Ninguém nota sete décimos de segundo de atraso. Todos notariam uma virada fora da batida.

## Conversar com quem compõe

A reação começa na composição. Leve estas perguntas:

- Quais camadas existem, e a música se sustenta com **qualquer** combinação delas?
- Em que pontos dá para sair do trecho?
- Há uma **virada** curta para ligar exploração e combate?
- Todos os trechos estão no mesmo tom e na mesma velocidade?

## O número que manda

A música lê uma **tensão** de 0 a 1, a mesma do [diretor de jogo](/conceitos/diretor-de-jogo-e-ritmo). Não ligue camadas direto a "há inimigo vivo". Com um inimigo entrando e saindo de vista, ela ficaria subindo e descendo. Suba depressa, desça devagar, e segure o combate por alguns segundos depois do último golpe.

> [!nao] Golpe de mestre
>
> Alguns jogos fazem o contrário: o **jogo** espera a música. A porta abre na batida, o inimigo pisca no compasso. Com o tempo do compasso em mãos, são poucas linhas.

> [!atencao] Repetição cansa
>
> Dois minutos em laço, ouvidos por vinte horas, viram tortura. Varie as camadas, deixe trechos de **silêncio** e, de vez em quando, só o ambiente. O silêncio também faz a próxima entrada valer mais.
