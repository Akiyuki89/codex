> [!definicao]
>
> **Posição** é o lugar do objeto. **Velocidade** é quanto a posição muda a cada segundo. **Aceleração** é quanto a **velocidade** muda a cada segundo. São três degraus: a aceleração mexe na velocidade, e a velocidade mexe na posição.

> [!analogia] O painel do carro
>
> Na estrada há três coisas para olhar. A **placa de quilômetro** diz onde o carro está. O **velocímetro** diz com que pressa a placa vai mudar. O **pé no pedal** diz para onde o ponteiro do velocímetro está indo. Ninguém pula da placa 10 para a 50 pisando no pedal: o pé mexe no ponteiro, e o ponteiro mexe na estrada.

```animacao
painel-do-carro-cpp
```

## Os três degraus com números

Faísca está parado na marca zero. O motor dele acelera **4 metros por segundo, a cada segundo**. Essa unidade se escreve m/s², e quer dizer: a cada segundo que passa, a velocidade ganha mais 4.

| Depois de | Velocidade | O que isso significa |
| --- | --- | --- |
| 0 s | 0 m/s | Parado |
| 1 s | 4 m/s | Andando |
| 2 s | 8 m/s | Correndo |
| 3 s | 12 m/s | Um ciclista com pressa |

No jogo, o tempo passa em pedacinhos, chamados `dt`. Em cada pedacinho acontecem duas somas, que você já viu em [Gravidade e pulo](/conceitos/gravidade-e-pulo-em-jogos):

```cpp andar.cpp
#include <print>
#include <string>

int main() {
  float x = 0, v = 0;
  const float acelera = 4, dt = 0.25f;           // passo grande, para caber na tela

  for (int passo = 1; passo <= 8; ++passo) {
    v += acelera * dt;                           // o pedal mexe no velocímetro
    x += v * dt;                                 // o velocímetro mexe na estrada
    std::println("{:.2f}s  v={:<4} x={:<5} {}F", passo * dt, v, x, std::string(size_t(x * 4), '.'));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra andar.cpp -o andar && ./andar
```

```text saída
0.25s  v=1    x=0.25  .F
0.50s  v=2    x=0.75  ...F
0.75s  v=3    x=1.5   ......F
1.00s  v=4    x=2.5   ..........F
1.25s  v=5    x=3.75  ...............F
1.50s  v=6    x=5.25  .....................F
1.75s  v=7    x=7     ............................F
2.00s  v=8    x=9     ....................................F
```

Os pontinhos contam a história: a velocidade cresce sempre o mesmo tanto, e a distância entre um `F` e o seguinte fica **cada vez maior**. Esse afastamento é a cara da aceleração.

## Frear também é acelerar

Frear é ter uma aceleração **contra** o movimento. A pergunta que interessa ao jogo é: quanto chão Faísca precisa para parar? Existe uma conta curta:

**distância = velocidade² ÷ (2 × freio)**

Com 6 m/s e um freio de 12 m/s², são 36 ÷ 24 = **1,5 metro**. Dobre a velocidade e o chão necessário não dobra: fica quatro vezes maior.

```cpp frear.cpp
#include <print>

float chaoParaParar(float v, float freio) { return v * v / (2 * freio); }

int main() {
  const float dt = 1.0f / 60, freio = 12;
  for (float inicial : {3.0f, 6.0f, 12.0f}) {
    float x = 0, v = inicial;
    while (v > 0) {
      v -= freio * dt;
      if (v < 0) v = 0;                          // parou: não anda de ré
      x += v * dt;
    }
    std::println("a {:>2} m/s: na conta {:.2f} m, no jogo {:.2f} m", inicial, chaoParaParar(inicial, freio), x);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra frear.cpp -o frear && ./frear
```

```text saída
a  3 m/s: na conta 0.38 m, no jogo 0.35 m
a  6 m/s: na conta 1.50 m, no jogo 1.45 m
a 12 m/s: na conta 6.00 m, no jogo 5.90 m
```

A diferença de alguns centímetros vem do tempo em degraus de 1/60 de segundo. Use essa conta ao montar a fase: se a plataforma tem 1 metro, um herói que precisa de 6 para parar vai cair dela.

Repare na linha do `if`. Sem ela, o freio continuaria agindo depois da parada e o herói começaria a andar para trás.

## Em duas direções

Nada muda em 2D: cada eixo tem os seus três números e não conversa com o outro. Uma bateria arremessada anda de lado com velocidade constante **e** cai acelerando. A curva do arremesso é a soma das duas coisas.

```cpp arremesso.cpp
#include <array>
#include <print>
#include <string>

struct Vetor { float x, y; };

int main() {
  std::array<std::string, 7> mapa;
  mapa.fill(std::string(34, ' '));
  Vetor pos{0, 0}, vel{4, 7.5f};
  const Vetor acel{0, -10};                      // só a gravidade, e só no y
  const float dt = 0.05f;
  while (pos.y >= 0) {
    mapa[size_t(pos.y * 2)][size_t(pos.x * 5)] = 'o';
    vel.x += acel.x * dt;  vel.y += acel.y * dt;
    pos.x += vel.x * dt;   pos.y += vel.y * dt;
  }
  for (size_t i = mapa.size(); i-- > 0;) std::println("|{}", mapa[i]);
  std::println("+----------------------------------");
}
```

```bash
g++ -std=c++23 -Wall -Wextra arremesso.cpp -o arremesso && ./arremesso
```

```text saída
|                                  
|            oooooo                
|        oooo      oooo            
|     ooo              oo          
|    o                   o         
|  oo                     oo       
|oo                         oo     
+----------------------------------
```

## Metro ou pixel?

Nos jogos com raylib medimos tudo em pontos da tela. Em física convém medir em **metros**, por dois motivos. Os números do mundo real passam a servir: a gravidade é cerca de 10 m/s², um pulo tem perto de 1 metro. E as bibliotecas de física foram ajustadas para objetos entre uns 10 centímetros e 10 metros.

A conversão acontece **uma vez**, na hora de desenhar:

```cpp
constexpr float PIXELS_POR_METRO = 32;
Vector2 naTela(Vetor mundo) {
  return {mundo.x * PIXELS_POR_METRO, alturaDaTela - mundo.y * PIXELS_POR_METRO};
}
```

O sinal de menos existe porque neste módulo **o y cresce para cima**, como na escola e na maioria das bibliotecas. Na tela, ele cresce [para baixo](/conceitos/o-sistema-de-coordenadas-da-tela).

> [!nao] E a aceleração também varia?
>
> Pode variar. O pedal do carro não fica sempre na mesma altura. Nos jogos, quem decide a aceleração de cada quadro são as [forças](/conceitos/forcas-massa-e-impulso), e é delas que trata o próximo artigo.

> [!atencao] Aceleração sem limite
>
> Um `v += acelera * dt` sem teto leva o herói a 200 metros por segundo em menos de um minuto, e ele passa a atravessar paredes. Todo objeto que acelera sozinho precisa de uma velocidade máxima ou de algo que o segure, como o atrito.
