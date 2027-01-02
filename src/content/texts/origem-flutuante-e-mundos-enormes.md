> [!definicao]
>
> **Origem flutuante** é mudar o ponto zero do mundo para perto do jogador sempre que ele se afasta. Assim as contas são feitas com números **pequenos**, nos quais o `float` tem precisão de sobra, mesmo em um mundo do tamanho de um planeta.

> [!analogia] A calculadora de oito dígitos
>
> Uma calculadora barata mostra só **oito algarismos**. Com 12,345678 metros você vê até os milésimos de milímetro. Com 98.765.432 metros, acabou o espaço, e os centímetros não aparecem mais. O número não cabe em grandeza **e** em detalhe ao mesmo tempo. O jeito é anotar os milhões em um papel e deixar na calculadora só o resto.

```animacao
calculadora-de-oito-digitos-cpp
```

## Veja o passo crescer

O `float` guarda uns sete algarismos. O programa pergunta: a partir desta posição, qual é o **próximo** número que existe?

```cpp passo.cpp
#include <cmath>
#include <print>

int main() {
  std::println("posição (m)   menor passo (mm)   1 s andando a 1 m/s");
  for (float x : {10.0f, 1'000.0f, 16'000.0f, 100'000.0f, 1'000'000.0f}) {
    const float passo = std::nextafter(x, 1e9f) - x;
    float andou = x;
    for (int q = 0; q < 120; ++q) andou += 1.0f / 120;       // 120 passos de 8,3 mm
    std::println("{:>11.0f}   {:>16.4f}   {:>9.3f} m", x, passo * 1000, andou - x);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra passo.cpp -o passo && ./passo
```

```text saída
posição (m)   menor passo (mm)   1 s andando a 1 m/s
         10             0.0010       1.000 m
       1000             0.0610       1.003 m
      16000             0.9766       1.055 m
     100000             7.8125       0.938 m
    1000000            62.5000       0.000 m
```

Até 1 km, o erro é pequeno. A 16 km, a pessoa já anda 5% a mais do que devia, porque cada passinho é arredondado para cima. A 100 km, o menor movimento possível é de 7,8 milímetros, e ela anda devagar demais. A 1.000 km, cada passo de 8 milímetros é menor que a metade do mínimo e é arredondado para **nada**: ela não sai do lugar.

Na tela, o defeito aparece antes disso. As pontas de um modelo são arredondadas cada uma para um lado, e a arma na mão do jogador treme. Muitos jogos já mostram isso depois dos 10 km.

## Casa inteira, resto pequeno

A primeira solução é separar o número em dois. Um inteiro diz em que **casa** do mundo estou, e um `float` diz onde, dentro dela:

```cpp grande.cpp
#include <cmath>
#include <cstdint>
#include <print>

constexpr float casa = 1024;                                 // metros

struct Coordenada {
  std::int64_t qual = 0;
  float dentro = 0;                                          // sempre de 0 até 1024
  void somar(float d) {
    dentro += d;
    const float pulo = std::floor(dentro / casa);
    qual += std::int64_t(pulo);
    dentro -= pulo * casa;
  }
};
// A diferença entre dois lugares próximos é pequena: cabe em um float com folga.
float ate(Coordenada a, Coordenada b) { return float(b.qual - a.qual) * casa + (b.dentro - a.dentro); }

int main() {
  Coordenada inicio{.qual = 1'000'000, .dentro = 1020};      // a um milhão de quilômetros do zero
  Coordenada faisca = inicio;
  for (int q = 0; q < 120 * 10; ++q) faisca.somar(1.0f / 120);
  std::println("casa {} + {:.3f} m; andou {:.3f} m em 10 s", faisca.qual, faisca.dentro, ate(inicio, faisca));
}
```

```bash
g++ -std=c++23 -Wall -Wextra grande.cpp -o grande && ./grande
```

```text saída
casa 1000001 + 6.014 m; andou 10.014 m em 10 s
```

Ele atravessou a divisa de uma casa no caminho, e a um milhão de quilômetros do zero o erro foi de 14 milímetros em dez metros. Casas menores diminuem esse resto. Com casas inteiras, o mundo pode ter o tamanho do sistema solar, e a precisão é a mesma em todo lugar.

Essas casas combinam com os [pedaços](/conceitos/carregar-o-mundo-em-pedacos-streaming): a casa de um objeto pode ser o próprio pedaço onde ele está.

## Mudar o zero de lugar

Se o jogo já usa `float` em toda parte, há um caminho menos trabalhoso. Quando o jogador passar de, digamos, 4 km do zero, **subtraia a posição dele de tudo**:

```cpp
if (tamanho(jogador.pos) > 4000) {
  const V3 mudanca = arredondarParaCasa(jogador.pos);         // múltiplo de 1024, para não perder nada
  for (auto& o : tudoQueTemPosicao) o.pos -= mudanca;
  origemDoMundo += mudanca;                                   // em double, ou em casas inteiras
}
```

Na tela nada muda, porque tudo andou junto. O difícil é a palavra **tudo**:

| Costuma ser esquecido | O que se vê |
| --- | --- |
| Partículas e rastros | Um risco atravessando o mapa |
| Posições antigas (interpolação, [Verlet](/conceitos/integracao-euler-e-verlet)) | Objetos disparados a uma velocidade absurda |
| Caminhos já calculados da IA | Inimigos andando para o lugar errado |
| Sons no espaço | Estalo, ou volume que salta |
| Shader que usa a posição do mundo | Desenho do chão que dá um pulo |

## O desenho: sempre a partir da câmera

A placa de vídeo trabalha em `float`. Não mande a posição no mundo. Faça a subtração antes, com precisão, e mande o objeto **em relação à câmera**:

```cpp
const glm::dvec3 relativo = objeto.posMundo - camera.posMundo;   // double: 15 a 16 algarismos
enviarParaPlaca(glm::vec3(relativo));                            // agora é pequeno: float serve
```

O que está perto da câmera fica com números pequenos e exatos. O que está longe perde precisão onde ninguém enxerga. Muitos jogos guardam posições em `double` e usam essa conta, sem nunca mudar a origem.

## Qual usar

| Situação | Caminho |
| --- | --- |
| Mapa de até uns 8 km | `float` comum, com o zero no **meio** do mapa |
| Mundo grande, um jogador, código pronto | Mudar a origem |
| Planetas, espaço | `double` ou casas inteiras, desde o começo |
| Vários jogadores longe uns dos outros | Casas ou `double`: não há um só lugar para o zero |

A Unreal 5 usa `double` nas posições do mundo, recurso que ela chama de *Large World Coordinates*. Em outras engines, confira antes de planejar um mapa enorme.

> [!nao] O tempo também é uma posição
>
> Um relógio em `float` que soma segundos desde a abertura do jogo sofre do mesmo mal. Depois de alguns dias ligado, as animações andam aos trancos. Guarde o tempo em `double` ou em um inteiro de milissegundos.

> [!atencao] Achar que é defeito da animação
>
> Se a mão do personagem treme, leve-o de volta ao centro do mapa. Parou? O problema é precisão. Esse teste de dez segundos poupa dias procurando no lugar errado.
