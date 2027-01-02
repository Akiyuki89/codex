> [!definicao]
>
> O **buffer de profundidade** (ou *z-buffer*) é uma imagem do tamanho da tela que, no lugar de cores, guarda **distâncias**. Antes de pintar um ponto, a placa compara a distância do fragmento novo com a guardada. Se ele estiver mais perto, pinta e atualiza. Se não, é descartado.

> [!analogia] O leilão ao contrário
>
> Em cada ponto da tela acontece um pequeno leilão, e ganha **quem está mais perto**. O leiloeiro anota o menor lance. Chega alguém oferecendo 7 metros: leva. Chega outro com 12: recusado. Chega um com 3: toma o lugar. Não importa quem chegou primeiro. No fim, fica o menor.

```animacao
leilao-ao-contrario-cpp
```

## Pintar de trás para a frente não resolve

A ideia mais antiga é a do pintor: primeiro o fundo, por último o que está perto. Ela funciona em 2D. Em 3D, dois objetos podem **se atravessar**: metade de um está na frente, metade atrás. Não há ordem certa para eles. E ordenar milhões de triângulos por quadro custa caro.

O leilão resolve ponto por ponto, sem ordenar nada:

```cpp profundidade.cpp
#include <limits>
#include <print>
#include <string>
#include <vector>

constexpr int L = 48, A = 12;

struct Tela {
  std::vector<std::string> cor{std::size_t(A), std::string(L, '.')};
  std::vector<float> z = std::vector<float>(L * A, std::numeric_limits<float>::infinity());
  bool testar = true;

  // Um retângulo cuja distância varia da esquerda para a direita.
  void parede(int x0, int x1, int y0, int y1, float zEsq, float zDir, char c) {
    for (int y = y0; y < y1; ++y)
      for (int x = x0; x < x1; ++x) {
        float d = zEsq + (zDir - zEsq) * (x - x0) / float(x1 - x0);
        float& guardado = z[y * L + x];
        if (testar && d >= guardado) continue;        // o lance perdeu
        guardado = d;
        cor[y][x] = c;
      }
  }
};

void cena(bool testar) {
  Tela t;
  t.testar = testar;
  t.parede(4, 44, 1, 8, 2, 10, '#');                  // perto na esquerda, longe na direita
  t.parede(4, 44, 4, 11, 10, 2, 'o');                 // o contrário: as duas se cruzam
  std::println("{}:", testar ? "com o buffer" : "sem o buffer, a última ganha tudo");
  for (const auto& l : t.cor) std::println("{}", l);
}

int main() { cena(false); cena(true); }
```

```bash
g++ -std=c++23 -Wall -Wextra profundidade.cpp -o profundidade && ./profundidade
```

```text saída
sem o buffer, a última ganha tudo:
................................................
....########################################....
....########################################....
....########################################....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
................................................
com o buffer:
................................................
....########################################....
....########################################....
....########################################....
....#####################ooooooooooooooooooo....
....#####################ooooooooooooooooooo....
....#####################ooooooooooooooooooo....
....#####################ooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
....oooooooooooooooooooooooooooooooooooooooo....
................................................
```

Na faixa em que as duas ocupam os mesmos pontos, cada uma aparece onde está mais perto, e a emenda sai sozinha.

No começo de cada quadro, o buffer volta para "infinito". Esquecer de limpá-lo faz o quadro novo perder para distâncias do quadro passado, e a tela congela ou some.

## A régua torta

A placa não guarda a distância em metros. Depois da [projeção](/conceitos/camera-e-projecao-em-jogos), o valor vai de 0 a 1 e cresce **depressa no começo e quase nada no fim**. Com o plano próximo em 0,1 e o distante em 1000:

```cpp regua.cpp
#include <print>

int main() {
  const float n = 0.1f, f = 1000;
  for (float d : {0.1f, 0.2f, 1.0f, 10.0f, 100.0f, 500.0f, 1000.0f})
    std::println("a {:>6.1f} m, o buffer guarda {:.6f}", d, f / (f - n) - f * n / ((f - n) * d));
}
```

```bash
g++ -std=c++23 -Wall -Wextra regua.cpp -o regua && ./regua
```

```text saída
a    0.1 m, o buffer guarda 0.000000
a    0.2 m, o buffer guarda 0.500050
a    1.0 m, o buffer guarda 0.900090
a   10.0 m, o buffer guarda 0.990099
a  100.0 m, o buffer guarda 0.999100
a  500.0 m, o buffer guarda 0.999900
a 1000.0 m, o buffer guarda 1.000000
```

**Metade** da régua foi gasta nos primeiros dez centímetros depois do plano próximo. De 100 a 1000 metros, sobra menos de um milésimo dela.

## Duas superfícies brigando

Quando a régua acaba, duas superfícies próximas recebem o **mesmo número**. Um cartaz colado na parede, visto de longe, pisca em listras: ora ganha um, ora o outro. O nome é *z-fighting*.

Esta conta mede o tamanho de cada risco da régua, com números de 32 bits. Duas superfícies mais próximas que isso podem receber o mesmo valor:

```cpp briga.cpp
#include <print>

// A conta é feita com folga; o que se perde é ao guardar em 32 bits.
float comum(double d, double n, double f) { return float(f / (f - n) - f * n / ((f - n) * d)); }
float invertido(double d, double n, double f) { return float(f * n / ((f - n) * d) - n / (f - n)); }   // 1 perto, 0 longe

// A próxima distância em que o número guardado muda.
template <class F>
double proxima(F z, double d, double n) {
  double a = d, b = 1000;
  for (int i = 0; i < 80; ++i) {
    double m = (a + b) / 2;
    (z(m, n, 1000) == z(d, n, 1000) ? a : b) = m;
  }
  return b;
}

template <class F>
double degrau(F z, double d, double n) {             // o tamanho de um risco da régua, em milímetros
  double a = proxima(z, d, n);
  return (proxima(z, a, n) - a) * 1000;
}

int main() {
  for (double n : {0.01, 0.1, 1.0})
    for (double d : {10.0, 500.0})
      std::println("plano próximo {:>4}, a {:>3} m: comum {:>9.4f} mm, invertido {:>7.4f} mm", n, d, degrau(comum, d, n),
                   degrau(invertido, d, n));
}
```

```bash
g++ -std=c++23 -Wall -Wextra briga.cpp -o briga && ./briga
```

```text saída
plano próximo 0.01, a  10 m: comum    0.5961 mm, invertido  0.0012 mm
plano próximo 0.01, a 500 m: comum 1497.0013 mm, invertido  0.0227 mm
plano próximo  0.1, a  10 m: comum    0.0596 mm, invertido  0.0009 mm
plano próximo  0.1, a 500 m: comum  149.0757 mm, invertido  0.0182 mm
plano próximo    1, a  10 m: comum    0.0060 mm, invertido  0.0007 mm
plano próximo    1, a 500 m: comum   14.8872 mm, invertido  0.0291 mm
```

Leia a coluna "comum". Com o plano próximo em 1 centímetro, a 500 metros cada risco vale **um metro e meio**: um cartaz e a parede atrás dele viram a mesma coisa. Subindo o plano para 1 metro, o risco cai para um centímetro e meio. Afastar o plano próximo é o conserto mais barato que existe.

A coluna "invertido" guarda 1 perto e 0 longe. O `float` tem muito mais valores perto do zero, e isso compensa a régua torta. As engines de hoje usam esse truque, o *reversed-z*, com um buffer em ponto flutuante e a comparação trocada de "menor" para "maior".

| Sintoma | Tente |
| --- | --- |
| Listras que piscam ao longe | Aumentar o plano próximo; usar *reversed-z* |
| Cartaz brigando com a parede | Afastar um pouco, ou ligar o *polygon offset* |
| O que está perto do rosto é cortado | Plano próximo grande demais |
| Nada aparece | Buffer não foi limpo, ou comparação invertida |

## Usos além de "quem está na frente"

A imagem de distâncias vale ouro depois. Com ela se fazem [sombras](/conceitos/sombras-em-jogos), [neblina](/conceitos/ceu-neblina-e-agua), desfoque de fundo e partículas que não cortam o chão em linha reta.

E ela economiza: desenhando os opacos **da frente para trás**, os de trás são recusados antes de rodar o shader de cor. Não é preciso uma ordem exata, e uma arrumação grosseira já ajuda.

> [!atencao] Vidro no meio
>
> O leilão aceita um ganhador por ponto. Um vidro pintado primeiro anota a distância dele e **recusa** o que está atrás, que deveria aparecer através dele. Transparentes são desenhados depois de todos os opacos, sem gravar profundidade. Veja [Transparência e mistura](/conceitos/transparencia-e-mistura-em-jogos).
