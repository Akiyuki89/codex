> [!definicao]
>
> **Som** é o ar sendo empurrado e puxado depressa. No computador, ele é guardado como uma **fila de números**, as **amostras**. Cada uma diz onde o cone do alto-falante deve estar naquele instante. Tocar é entregar os números no ritmo certo.

> [!analogia] A altura da maré
>
> Um pescador quer guardar a maré do dia. Ele não filma o mar. De **hora em hora**, olha a régua do píer e anota a altura. À noite, liga os pontos e vê a curva inteira. Se anotasse só duas vezes por dia, poderia pegar sempre a maré cheia e concluir que o mar **não se mexe**. E se a régua só tivesse marcas de metro em metro, a curva sairia em degraus.

```animacao
altura-da-mare-cpp
```

## Três medidas

| Medida | O que o ouvido percebe | Unidade |
| --- | --- | --- |
| **Frequência** | Grave ou agudo | Hertz (Hz): vai e vens por segundo |
| **Amplitude** | Fraco ou forte | O tamanho do vai e vem |
| **Forma** | Flauta ou buzina | O desenho de cada onda |

Uma pessoa jovem ouve de 20 a 20.000 Hz, mais ou menos. O lá usado para afinar instrumentos é 440 Hz.

## Taxa e bits

- **Taxa de amostragem**: quantas anotações por segundo. CD usa 44.100. Jogos e vídeos usam muito 48.000.
- **Bits**: quantas marcas a régua tem. Com 16 bits são 65.536 marcas, e com 8 bits, 256.

Um minuto em 48.000, 16 bits (2 bytes) e dois canais ocupa 48.000 × 2 × 2 × 60 = **11.520.000** bytes, uns 11 MB. Por isso a música vai comprimida, em formatos como Ogg, e os efeitos curtos ficam abertos na memória.

```cpp onda.cpp
#include <cmath>
#include <cstdint>
#include <fstream>
#include <numbers>
#include <print>
#include <string>
#include <vector>

constexpr double VOLTA = 2 * std::numbers::pi;

std::vector<float> tom(double hertz, int ritmo, int quantas) {
  std::vector<float> a(quantas);
  for (int i = 0; i < quantas; ++i) a[i] = float(std::sin(VOLTA * hertz * i / ritmo));
  return a;
}

void mostrar(const char* titulo, const std::vector<float>& a) {
  std::println("{}", titulo);
  for (int linha = 4; linha >= -4; --linha) {
    std::string s;
    for (float v : a) s += std::lround(v * 4) == linha ? 'o' : ' ';
    std::println(" {}|{}", linha == 0 ? '0' : ' ', s);
  }
}

int main() {
  mostrar("440 Hz, primeiras 72 amostras de 48.000 por segundo:", tom(440, 48000, 72));
  mostrar("8.800 Hz:", tom(8800, 48000, 72));

  double maior[2]{};                                        // erro ao arredondar para 16 e para 8 bits
  for (float v : tom(440, 48000, 48000)) {
    maior[0] = std::max(maior[0], std::abs(v - std::lround(v * 32767) / 32767.0));
    maior[1] = std::max(maior[1], std::abs(v - std::lround(v * 127) / 127.0));
  }
  std::println("maior erro: {:.6f} com 16 bits, {:.6f} com 8 bits", maior[0], maior[1]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra onda.cpp -o onda && ./onda
```

```text saída
440 Hz, primeiras 72 amostras de 48.000 por segundo:
  |                   oooooooooooooooooo                                   
  |            ooooooo                  oooooo                             
  |       ooooo                               ooooo                        
  |   oooo                                         ooooo                   
 0|ooo                                                  oooo               
  |                                                         ooooo          
  |                                                              ooooo     
  |                                                                   ooooo
  |                                                                        
8.800 Hz:
  | o     o    o     o    o     o    o          o          o    o     o    
  |  o          o   o          o          oo         oo          o         
  |      o                 o          o        o o        o          o     
  |        o             o          o                       o          o   
 0|o          o       o          o          o       o          o          o
  |   o                       o          o             o          o        
  |     o        o o        o          o                 o          o      
  |         oo         oo          o          o   o          o          oo 
  |    o          o          o    o     o    o     o    o     o    o       
maior erro: 0.000015 com 16 bits, 0.003937 com 8 bits
```

Com 440 Hz há mais de cem amostras em cada vai e vem, e a curva é lisa. Com 8.800 Hz são pouco mais de cinco. Ainda assim o som sai certo: entre as amostras, a placa de som **reconstrói** a curva, e não uma escada.

O erro de 8 bits é ouvido como um chiado. O de 16, não.

## A metade da taxa

Duas amostras por vai e vem é o mínimo. Com 48.000 por segundo, o limite é 24.000 Hz, logo acima do que o ouvido alcança. É daí que vem esse número.

E se o som tiver mais que isso? Ele não some. Vira **outro** som, falso e mais grave, como o pescador que só via a maré cheia:

```cpp falso.cpp
#include <cmath>
#include <numbers>
#include <print>

int main() {
  const double volta = 2 * std::numbers::pi, ritmo = 48000;
  double diferenca = 0;
  for (int i = 0; i < 48000; ++i)                            // 41.000 Hz e 7.000 Hz invertido
    diferenca = std::max(diferenca, std::abs(std::sin(volta * 41000 * i / ritmo) + std::sin(volta * 7000 * i / ritmo)));
  std::println("maior diferença em um segundo: {:.6f}", diferenca);
}
```

```bash
g++ -std=c++23 -Wall -Wextra falso.cpp -o falso && ./falso
```

```text saída
maior diferença em um segundo: 0.000000
```

Depois de virar amostras, os dois sons são **o mesmo** (48.000 − 41.000 = 7.000, com o sinal trocado). O nome disso é *aliasing*. Ao acelerar um efeito para deixá-lo mais agudo, parte dele pode cruzar o limite e voltar como um apito. As bibliotecas filtram o excesso antes.

## Volume em decibéis

O ouvido não soma volume, multiplica. Por isso usa-se o **decibel** (dB):

| dB | Amplitude multiplicada por |
| --- | --- |
| 0 | 1 |
| −6 | 0,5 |
| −20 | 0,1 |
| −60 | 0,001, quase silêncio |

A conta é **10 elevado a (dB ÷ 20)**. No menu do jogo, um controle que vai de 0 a 1 direto na amplitude parece mudar tudo no comecinho. Passe por uma curva, como elevar ao quadrado.

## Canais

Mono tem uma fila. **Estéreo** tem duas, guardadas alternadas: esquerda, direita, esquerda, direita. Cada par é um **quadro de áudio** (*frame*), que não tem nada a ver com o quadro do vídeo. Efeitos que vão ser colocados no espaço 3D devem ser **mono**: quem decide o lado é o jogo.

> [!nao] Qualquer som é soma de senos
>
> A forma da onda de uma flauta pode ser montada somando senos. Descobrir quais é o trabalho da [transformada de Fourier](/conceitos/transformada-discreta-de-fourier), usada em equalizadores e para desenhar barrinhas que dançam com a música.

> [!atencao] Estalo no corte
>
> Parar um som no meio de uma onda faz o alto-falante saltar, e ouve-se um **clique**. Desça o volume a zero em uns 5 milésimos de segundo antes de parar. O mesmo ao começar no meio.
