> [!definicao]
>
> **Game feel** é a sensação de mexer no jogo: o pulo que "pega", a porta que bate com peso, a moeda que dá vontade de pegar outra. Ela nasce do que acontece nos **poucos quadros** depois do botão, somando movimento, som, imagem e vibração.

> [!analogia] O clique da caneta
>
> Há canetas que as pessoas apertam sem parar em reunião. Escrevem igual às outras. O que prende é o **clique**: uma resistência pequena, um estalo, a ponta que salta. O dedo mandou e a caneta **respondeu na hora**, de três jeitos. Uma caneta sem clique, em que a ponta sai devagar e em silêncio, deixa a dúvida: apertei direito?

```animacao
clique-da-caneta-cpp
```

## Antes do enfeite, o atraso

Nenhum efeito salva um comando que chega tarde. Do dedo à luz da tela há uma fila:

| Trecho | Tempo comum | O que fazer |
| --- | --- | --- |
| Aparelho e sistema | Alguns milésimos | Nada |
| Esperar o próximo quadro | Até 16 ms a 60 fps | Ler a entrada o mais tarde possível |
| O jogo decide | 0 a 16 ms | Responder **no mesmo quadro** |
| Animação de preparação | 0 a 200 ms | Cortar, ou mover já e animar depois |
| Placa de vídeo e tela | 10 a 50 ms | Evitar fila de quadros prontos |

A linha que mais pesa é a quarta, e ela é sua. Um pulo que só sai depois de o personagem dobrar os joelhos por seis quadros parece pesado, mesmo a 144 quadros por segundo.

## Um acontecimento, muitas respostas

Pegar uma bateria poderia ser apenas `baterias++`. Veja a mesma coisa em camadas. O programa mostra o que cada uma faz em cada quadro:

```cpp bateria.cpp
#include <print>
#include <string>
#include <vector>

struct Resposta { const char* nome; int comeca, dura; };

int main() {
  const std::vector<Resposta> camadas{
      {"some do chão e conta", 0, 1}, {"som de plim", 0, 12},         {"brilho branco no Faísca", 0, 4},
      {"oito faíscas saltam", 0, 24}, {"número +1 sobe da bateria", 2, 36}, {"contador incha e volta", 2, 14}};
  std::println("{:<27}0         10        20        30", "quadro");
  for (const auto& c : camadas) std::println("{:<27}{}{}", c.nome, std::string(size_t(c.comeca), ' '), std::string(size_t(c.dura), '='));
}
```

```bash
g++ -std=c++23 -Wall -Wextra bateria.cpp -o bateria && ./bateria
```

```text saída
quadro                     0         10        20        30
some do chão e conta       =
som de plim                ============
brilho branco no Faísca    ====
oito faíscas saltam        ========================
número +1 sobe da bateria    ====================================
contador incha e volta       ==============
```

Tudo começa nos três primeiros quadros, e cada camada termina no seu tempo. Nenhuma atrapalha o controle: o Faísca continua correndo enquanto isso.

## Esticar e amassar

Na animação de desenhos, uma bola que cai **estica** e, ao bater, **amassa**. O volume parece o mesmo: se fica mais alta, fica mais fina. Aplique só ao **desenho**; a forma de colisão não muda.

```cpp amassar.h
#pragma once
#include <cmath>

// Uma mola que sempre volta a 1. Dê um empurrão em "vel" e ela balança sozinha.
struct Amassado {
  float altura = 1, vel = 0;
  void empurrar(float v) { vel += v; }
  void passo(float dt) {
    vel += (-300 * (altura - 1) - 18 * vel) * dt;            // mola e amortecedor
    altura += vel * dt;
  }
  float largura() const { return 1 / altura; }               // mais alto, mais fino
};
```

```cpp main.cpp
#include <print>
#include <string>
#include "amassar.h"

int main() {
  Amassado a;
  for (int q = 0; q <= 40; ++q) {
    if (q == 0) a.empurrar(6);                               // pulou: estica
    if (q == 20) a.empurrar(-9);                             // pousou: amassa
    a.passo(1.0f / 60);
    if (q % 4 == 0) std::println("{:>2}  altura {:.2f}  largura {:.2f}  |{}", q, a.altura, a.largura(), std::string(size_t(a.altura * 20), '#'));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
 0  altura 1.07  largura 0.93  |#####################
 4  altura 1.13  largura 0.89  |######################
 8  altura 1.05  largura 0.96  |####################
12  altura 0.99  largura 1.01  |###################
16  altura 0.98  largura 1.02  |###################
20  altura 0.89  largura 1.12  |#################
24  altura 0.81  largura 1.24  |################
28  altura 0.93  largura 1.07  |##################
32  altura 1.01  largura 0.99  |####################
36  altura 1.02  largura 0.98  |####################
40  altura 1.01  largura 0.99  |####################
```

Com a [mola](/conceitos/integracao-euler-e-verlet), um empurrão resolve: ela estica, passa um pouco do ponto e assenta. Uma pancada no meio do movimento se soma com naturalidade, coisa que uma animação gravada não faz.

## Proporção

| Ação | Resposta |
| --- | --- |
| Passo | Poeira mínima, som baixo com pequenas variações |
| Pulo | Estica, som curto |
| Golpe que acerta | Parada de 3 quadros, faíscas, som grave |
| Chefe derrotado | Tudo: tempo lento, tela clara, silêncio antes do estouro |

Se cada passo sacode a tela, o chefe derrotado não tem para onde crescer. Guarde o máximo para o máximo.

Varie o que se repete. O mesmo som de passo, idêntico, cem vezes por minuto, cansa em um minuto. Três gravações e uma variação de 5% no tom resolvem.

## Recusar também é responder

Apertou recarga com o pente cheio? Abriu uma porta trancada? O silêncio parece defeito. Um "tec" baixo e a maçaneta que mexe dizem: "ouvi, e não dá".

## Como afinar

1. Ligue e desligue cada camada com uma tecla, **jogando**.
2. Exagere até ficar ridículo, depois volte pela metade.
3. Teste sem som e depois sem olhar. Cada canal precisa se sustentar sozinho.
4. Peça a alguém que nunca viu. Quem programou já não sente mais nada.

> [!nao] Há um limite
>
> Brilho, tremor e vibração em excesso cansam, e para algumas pessoas causam dor ou enjoo. Cada camada forte precisa de um controle no menu, como em [Acessibilidade](/conceitos/acessibilidade-em-jogos).

> [!atencao] Polir o que vai mudar
>
> Uma semana de efeitos em uma arma que sairá do jogo é uma semana perdida. Faça o controle responder bem desde o primeiro dia, porque sem isso não dá para avaliar nada. Os enfeites esperam a mecânica ser aprovada no [protótipo](/conceitos/prototipo-rapido-e-teste-com-jogadores).
