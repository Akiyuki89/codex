> [!definicao]
>
> Há dois jeitos de fazer um tiro. No **hitscan**, um [raio](/conceitos/raycast-e-consultas-em-jogos) descobre na hora quem está na mira, e o dano acontece **no mesmo quadro**. No **projétil**, nasce um objeto que **viaja**, e só acerta se alguém estiver lá quando ele chegar.

> [!analogia] A lanterna e a bolinha de papel
>
> Na sala escura, aponte a **lanterna** para um colega: no instante em que você aperta, a luz já está nele. Não há como desviar da luz. Agora jogue uma **bolinha de papel**. Ela leva um tempo, faz uma curva, e quem está atento dá um passo para o lado. Para acertar alguém correndo, você joga **onde ele vai passar**.

```animacao
lanterna-e-bolinha-de-papel-cpp
```

## Comparar

| | Hitscan | Projétil |
| --- | --- | --- |
| Chega quando | Na hora | Depois de viajar |
| Dá para desviar | Não | Sim |
| Custa | Um raio por tiro | Um objeto vivo por vários quadros |
| Sofre queda e vento | Não | Pode |
| Combina com | Fuzil, pistola, laser | Foguete, flecha, magia, bola de tinta |
| Em rede | Precisa de [compensação de lag](/conceitos/compensacao-de-lag-em-jogos) | O servidor simula o objeto |

A escolha é de **jogo**, mais do que de realismo. Inimigo com hitscan parece injusto, porque não há o que fazer contra ele. Inimigo com projétil lento ensina a desviar.

## Uma arma com dados

Cadência, pente, recarga e espalhamento são números. A mesma classe serve para todas as armas:

```cpp arma.cpp
#include <cmath>
#include <print>
#include <random>

struct Modelo { const char* nome; float tirosPorSegundo; int pente; float recarga, coneGraus; int chumbos; int dano; };

class Arma {
 public:
  explicit Arma(const Modelo& m) : m_(m), balas_(m.pente) {}

  // Devolve quantos disparos saíram neste passo.
  int passo(bool gatilho, float dt) {
    espera_ -= dt;
    if (recarregando_ > 0) {
      recarregando_ -= dt;
      if (recarregando_ <= 0) balas_ = m_.pente;
      if (espera_ < 0) espera_ = 0;
      return 0;
    }
    int saiu = 0;
    while (gatilho && espera_ <= 0 && balas_ > 0) {          // arma rápida: pode sair mais de um por passo
      espera_ += 1 / m_.tirosPorSegundo;                     // soma, em vez de atribuir, para não perder o resto
      --balas_;
      ++saiu;
    }
    if (!gatilho && espera_ < 0) espera_ = 0;                // não acumula tiros enquanto está solto
    if (balas_ == 0) recarregando_ = m_.recarga;
    return saiu;
  }

 private:
  Modelo m_;
  int balas_;
  float espera_ = 0, recarregando_ = 0;
};

int main() {
  for (const Modelo& m : {Modelo{"fuzil", 11, 30, 2.0f, 2, 1, 12}, Modelo{"escopeta", 1.2f, 6, 2.5f, 8, 8, 9}, Modelo{"metralha", 90, 200, 4, 5, 1, 3}}) {
    Arma a(m);
    int tiros = 0;
    for (int q = 0; q < 600; ++q) tiros += a.passo(true, 1.0f / 60);
    const int dano = tiros * m.chumbos * m.dano;
    std::println("{:<9} {:>3} disparos em 10 s, dano se acertar tudo: {} ({:.0f} por segundo)", m.nome, tiros, dano, dano / 10.0);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra arma.cpp -o arma && ./arma
```

```text saída
fuzil      68 disparos em 10 s, dano se acertar tudo: 816 (82 por segundo)
escopeta   10 disparos em 10 s, dano se acertar tudo: 720 (72 por segundo)
metralha  400 disparos em 10 s, dano se acertar tudo: 1200 (120 por segundo)
```

Duas linhas evitam um defeito comum. A 60 passos por segundo, "um tiro a cada 5 passos e meio" vira um a cada 6 se você zera o relógio a cada disparo, e a arma fica mais lenta do que o papel diz. Somar o intervalo guarda o resto. E o `while` deixa a metralha de 90 tiros por segundo soltar dois no mesmo passo.

## Espalhamento

Um desvio sorteado dentro de um **cone** em volta da mira. Para a escopeta, sorteie um por chumbo. Sorteio puro às vezes joga todos para o mesmo lado, e a pessoa se sente roubada. Muitas escopetas de jogo usam um **desenho fixo**, com um desvio pequeno em cima.

O recuo é parecido: cada tiro sobe a mira um pouco, e ela volta quando se solta o gatilho. Recuo previsível pode ser aprendido; recuo sorteado, não.

Diminua também o dano com a distância, com uma curva: cheio até 15 metros, metade aos 40. É o que impede a escopeta de ser a melhor arma do mapa inteiro.

## Mirar onde ele vai estar

Um canhão atira a 20 m/s em um alvo que anda de lado a 6 m/s. Se mirar onde ele **está**, erra sempre. É preciso achar o tempo `t` em que os dois chegam ao mesmo ponto, e isso é uma equação de segundo grau:

```cpp previsao.cpp
#include <cmath>
#include <optional>
#include <print>

struct Vetor { float x, y; };

// Daqui a quantos segundos um tiro de velocidade v, saindo de (0,0), encontra o alvo?
std::optional<float> encontro(Vetor alvo, Vetor velAlvo, float v) {
  const float a = velAlvo.x * velAlvo.x + velAlvo.y * velAlvo.y - v * v;
  const float b = 2 * (alvo.x * velAlvo.x + alvo.y * velAlvo.y);
  const float c = alvo.x * alvo.x + alvo.y * alvo.y;
  if (std::abs(a) < 0.0001f) return b < 0 ? std::optional(-c / b) : std::nullopt;       // mesma velocidade
  const float delta = b * b - 4 * a * c;
  if (delta < 0) return std::nullopt;                        // foge mais depressa que o tiro
  const float r = std::sqrt(delta), t1 = (-b - r) / (2 * a), t2 = (-b + r) / (2 * a);
  const float menor = std::fmin(t1, t2), maior = std::fmax(t1, t2);
  if (menor > 0) return menor;
  return maior > 0 ? std::optional(maior) : std::nullopt;
}

int main() {
  for (Vetor vel : {Vetor{0, 0}, Vetor{0, 6}, Vetor{-5, 3}, Vetor{25, 0}}) {
    const Vetor alvo{30, 0};
    if (auto t = encontro(alvo, vel, 20)) {
      Vetor mira{alvo.x + vel.x * *t, alvo.y + vel.y * *t};
      std::println("alvo a ({:>2}, {}) m/s: mire em ({:.1f}, {:.1f}), chega em {:.2f} s", vel.x, vel.y, mira.x, mira.y, *t);
    } else std::println("alvo a ({:>2}, {}) m/s: não alcança", vel.x, vel.y);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra previsao.cpp -o previsao && ./previsao
```

```text saída
alvo a ( 0, 0) m/s: mire em (30.0, 0.0), chega em 1.50 s
alvo a ( 0, 6) m/s: mire em (30.0, 9.4), chega em 1.57 s
alvo a (-5, 3) m/s: mire em (23.9, 3.6), chega em 1.21 s
alvo a (25, 0) m/s: não alcança
```

Um inimigo que usa essa conta **à risca** não erra nunca, e é insuportável. Misture: mire entre o lugar atual e o previsto, ou atrase a informação em uns 0,2 segundo.

## Cuidados com projéteis

- Os rápidos atravessam paredes: varra o caminho, como em [Colisão contínua](/conceitos/objetos-rapidos-colisao-continua).
- Todos precisam de **prazo de vida**; o tiro para o céu não pode viver para sempre.
- Reaproveite os objetos com um [pool](/conceitos/object-pool-reaproveitar-balas-e-particulas-em-cpp).
- Nascem na boca da arma, e ela pode estar **dentro** da parede em que o herói se encostou.
- Ignoram quem os atirou, pelo menos nos primeiros instantes.

> [!nao] O rastro engana de propósito
>
> No hitscan o dano já aconteceu, mas o olho quer ver algo viajar. Desenhe um risco rápido da arma até o ponto atingido, só como enfeite. Muitos jogos misturam: hitscan de perto, projétil além de certa distância.

> [!atencao] A mira e o cano
>
> O raio do hitscan deve sair do centro da **câmera**, e o risco desenhado, do **cano**. Se o dano sair do cano, os tiros de perto batem ao lado do que a mira mostra.
