> [!definicao]
>
> **Mixagem** é juntar todos os sons que tocam agora em um só, que vai para o alto-falante. Cada som tocando é uma **voz**. As vozes passam por **barramentos** (*buses*), que são grupos com volume próprio: música, efeitos, falas.

> [!analogia] A sopa que transborda
>
> Cada ingrediente entra na panela em uma quantidade. Cenoura, batata, caldo. Todos cabem, porque alguém pensou no **tamanho da panela**. Se cada um decidir pôr "o máximo", a sopa transborda e apaga o fogo. Há duas saídas: pôr **menos de cada** ou baixar tudo junto quando o nível chega perto da borda.

```animacao
sopa-que-transborda-cpp
```

## Somar, e o limite

Duas ondas no mesmo instante: 0,3 e 0,4. O alto-falante recebe **0,7**. Uma soma por amostra, e nada mais.

O número final precisa ficar entre -1 e 1. Com quatro explosões de 0,5, a soma dá 2. A placa corta em 1, o topo da onda fica reto e ouve-se um som rachado. É o **clipping**.

```cpp mixer.cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <print>
#include <vector>

constexpr int RITMO = 48000;

struct Voz { float hertz, volume; int grupo; };
enum { Musica, Efeitos, Falas };

float amostra(const Voz& v, int i) { return v.volume * std::sin(2 * std::numbers::pi_v<float> * v.hertz * i / RITMO); }

// Baixa o volume geral depressa quando a soma passa do teto, e devolve devagar.
class Limitador {
 public:
  float passar(float x) {
    const float precisa = std::abs(x) > TETO ? TETO / std::abs(x) : 1;
    ganho_ = precisa < ganho_ ? precisa : std::min(precisa, ganho_ + 0.00002f);
    return x * ganho_;
  }
 private:
  static constexpr float TETO = 0.9f;
  float ganho_ = 1;
};

int main() {
  const std::vector<Voz> vozes{{220, 0.3f, Musica}, {330, 0.25f, Musica}, {90, 0.6f, Efeitos}, {140, 0.5f, Efeitos}, {500, 0.4f, Falas}};
  struct { const char* caso; float volume[3]; bool limita; } casos[]{{"tudo no máximo", {1, 1, 1}, false},
                                                                     {"música a 40%, efeitos a 50%", {0.4f, 0.5f, 1}, false},
                                                                     {"tudo no máximo, com limitador", {1, 1, 1}, true}};
  for (auto& [caso, volume, limita] : casos) {
    Limitador lim;
    int estouradas = 0;
    float pico = 0;
    for (int i = 0; i < RITMO; ++i) {                              // um segundo de áudio
      float soma = 0;
      for (const Voz& v : vozes) soma += amostra(v, i) * volume[v.grupo];
      if (limita) soma = lim.passar(soma);
      pico = std::max(pico, std::abs(soma));
      estouradas += std::abs(soma) > 1;
    }
    std::println("{:<30} pico {:.2f}, amostras estouradas: {}", caso, pico, estouradas);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra mixer.cpp -o mixer && ./mixer
```

```text saída
tudo no máximo                 pico 1.57, amostras estouradas: 6760
música a 40%, efeitos a 50%    pico 0.94, amostras estouradas: 0
tudo no máximo, com limitador  pico 0.90, amostras estouradas: 0
```

Baixar os grupos resolveu, e o **limitador** também, sozinho. Ele é a rede de segurança para o momento em que tudo explode ao mesmo tempo. Se ele trabalha o tempo inteiro, o som fica achatado. O ajuste certo é nos volumes.

## Barramentos

```arvore
Geral
├── Música
├── Efeitos
│   ├── Passos
│   └── Explosões
├── Falas
└── Interface
```

O volume de uma voz é o produto do caminho: voz × passos × efeitos × geral. Os controles do menu mexem nos barramentos, e nenhum som precisa saber disso.

Eles também permitem **efeitos em grupo**: abafar tudo menos a interface quando o jogo pausa, pôr eco em Efeitos ao entrar na caverna.

## A fala por cima da música

Quando alguém fala, a música desce uns 6 a 10 decibéis em dois décimos de segundo, e sobe devagar depois. O nome é *ducking*. Sem isso, a pessoa aumenta o volume geral para entender a fala e leva um susto na explosão.

## Vozes têm limite

Cem aspiradores com motor ligado são cem vozes. Além de pesar, o ouvido não distingue mais que umas poucas. Os jogos fixam um limite, como 32 ou 64, e decidem quem fica:

| Critério | Exemplo |
| --- | --- |
| Importância | Fala da história nunca é cortada |
| Volume no ouvinte | O motor do outro lado do mapa sai primeiro |
| Repetição | No máximo três explosões iguais ao mesmo tempo |

A voz cortada pode continuar **virtual**: não produz som, mas o relógio dela anda. Quando o aspirador chega perto, o motor volta do ponto certo.

## Mixar com o ouvido

1. Comece pelo som mais importante, a fala ou o golpe do herói, e ponha os outros em volta.
2. Teste em fone, em alto-falante de celular e na TV.
3. Ouça baixinho. O que sumir baixinho está fraco demais.
4. Dois sons na mesma região de frequência se escondem. Corte o grave da música onde mora a explosão.

> [!nao] E a raylib?
>
> Ela já soma as vozes para você. `SetSoundVolume`, `SetMusicVolume` e `SetMasterVolume` dão conta de um jogo pequeno: faça uma função `tocar(som, grupo)` que multiplica os volumes. Veja [Sons e música em jogos](/conceitos/sons-e-musica-em-jogos).

> [!atencao] Doze cópias no mesmo instante
>
> Doze baterias pegas no mesmo quadro tocam o mesmo som doze vezes, perfeitamente alinhado. Ele não fica "mais cheio", fica doze vezes mais **alto**. Limite por tipo e por quadro.
