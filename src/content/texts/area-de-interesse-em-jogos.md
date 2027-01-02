> [!definicao]
>
> **Área de interesse** é a parte do mundo que importa para um jogador naquele momento. O servidor conhece o mundo inteiro e manda a cada um **só a vizinhança dele**. Quem entra na área nasce na tela, e quem sai é esquecido.

> [!analogia] O que se vê da janela
>
> Da janela da sala você vê a **sua rua**: o carteiro, o cachorro, a vizinha regando as plantas. Do outro lado da cidade há milhares de pessoas fazendo coisas, e ninguém bate na sua porta para contar. Se você se mudar, muda a vista. O prefeito sabe de tudo, mas cada janela mostra só o seu pedaço.

```animacao
vista-da-janela-cpp
```

## A conta que explode

Com 100 jogadores no mesmo mundo, cada um precisaria saber dos outros 99. São 9.900 notícias por foto. Com 1.000 jogadores, quase **um milhão**. Dez vezes mais gente, cem vezes mais rede.

Com área de interesse, o que conta é quantos cabem **em volta** de você, não importa o tamanho do mundo. Para achar quem está em volta, o servidor usa uma [grade](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp):

```cpp interesse.cpp
#include <cmath>
#include <print>
#include <random>
#include <unordered_map>
#include <vector>

struct Ponto { float x, y; };

class Grade {
  float casa;
  std::unordered_map<long long, std::vector<int>> casas;
  static long long chave(int cx, int cy) { return (long long)cx << 32 | unsigned(cy); }
  int em(float v) const { return int(std::floor(v / casa)); }
 public:
  explicit Grade(float c) : casa(c) {}
  void guardar(int id, Ponto p) { casas[chave(em(p.x), em(p.y))].push_back(id); }
  template <class F>
  void perto(Ponto p, float raio, F f) const {
    for (int cy = em(p.y - raio); cy <= em(p.y + raio); ++cy)
      for (int cx = em(p.x - raio); cx <= em(p.x + raio); ++cx)
        if (auto c = casas.find(chave(cx, cy)); c != casas.end())
          for (int id : c->second) f(id);
  }
};

int main() {
  std::mt19937 motor(2027);
  auto sorteio = [&] { return float(motor() % 2'000'000) / 1000; };          // mundo de 2.000 x 2.000 m
  const float raio = 100;

  std::println("jogadores  sem área  com área  medições de distância");
  for (int n : {100, 400, 1600}) {
    std::vector<Ponto> gente;
    Grade grade(raio);
    for (int i = 0; i < n; ++i) {
      gente.push_back({sorteio(), sorteio()});
      grade.guardar(i, gente.back());
    }
    long long enviados = 0, medidos = 0;
    for (const Ponto& eu : gente)
      grade.perto(eu, raio, [&](int id) {
        ++medidos;
        const Ponto& o = gente[std::size_t(id)];
        if (&o != &eu && std::hypot(o.x - eu.x, o.y - eu.y) <= raio) ++enviados;
      });
    std::println("{:>9}  {:>8}  {:>8}  {:>9}", n, n * (n - 1), enviados, medidos);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra interesse.cpp -o interesse && ./interesse
```

```text saída
jogadores  sem área  com área  medições de distância
      100      9900        76        310
      400    159600      1168       3702
     1600   2558400     19342      55230
```

As duas colunas do meio são as notícias por foto, somando todos os jogadores. Com 1.600 pessoas espalhadas, a área de interesse corta mais de 99% delas.

## A borda que pisca

Um aspirador anda de lá para cá bem na linha dos 100 metros. Ele entra, sai, entra, sai. Cada entrada manda o objeto inteiro, e ele pisca na tela.

O conserto é ter **duas distâncias**: entra com 100, mas só sai com 120.

```cpp borda.cpp
#include <print>

struct Visivel {
  bool dentro = false;
  int trocas = 0;
  void atualizar(float distancia, float entra, float sai) {
    const bool novo = dentro ? distancia <= sai : distancia <= entra;
    trocas += novo != dentro;
    dentro = novo;
  }
};

int main() {
  Visivel umaLinha, duasLinhas;
  for (float d : {130, 104, 98, 103, 97, 105, 99, 102, 96, 110, 119, 125, 101}) {
    umaLinha.atualizar(d, 100, 100);
    duasLinhas.atualizar(d, 100, 120);
  }
  std::println("com uma linha:   {} trocas", umaLinha.trocas);
  std::println("com duas linhas: {} trocas", duasLinhas.trocas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra borda.cpp -o borda && ./borda
```

```text saída
com uma linha:   8 trocas
com duas linhas: 2 trocas
```

Essa folga entre ligar e desligar se chama **histerese**. É a mesma ideia do termostato da geladeira, que liga a 5 graus e desliga a 3.

## Perto não é a única medida

| Critério | Exemplo |
| --- | --- |
| Distância | O padrão, para quase tudo |
| Importância própria | O chefe da fase é visto do mapa inteiro |
| Equipe | Os companheiros aparecem sempre, pelo menos no mapa |
| Dono | O conteúdo da mochila só vai para quem a carrega |
| Parede no meio | Salas fechadas: só quem está na mesma sala |
| Som | O tiro longe é ouvido, e a notícia pode ser só "barulho ao norte" |

Dá para graduar também. Perto, 20 notícias por segundo. Um pouco mais longe, 5. No fundo, uma. Isso se combina com as [prioridades](/conceitos/compactar-e-priorizar-dados).

## Entrar e sair

A área muda o sentido de duas mensagens. "Entrou na sua área" manda o objeto **completo**, como se tivesse nascido. "Saiu da sua área" apaga a cópia da tela, mas o objeto continua vivo no servidor. Não toque a animação de explosão quando ele só foi embora.

O jogador que corre ou anda de carro precisa de uma área maior **na frente**, para nada surgir do nada.

> [!nao] Também é proteção
>
> O que não chega à máquina do jogador não pode ser descoberto nela. Não enviar quem está atrás de uma parede distante protege mais do que qualquer programa vigia.

> [!atencao] Todos no mesmo lugar
>
> A economia some quando 300 pessoas vão para a mesma praça. Planeje um limite: mostrar os 50 mais próximos, ou dividir a praça em cópias paralelas. Teste com a praça cheia, e não com jogadores espalhados ao acaso, como no exemplo.
