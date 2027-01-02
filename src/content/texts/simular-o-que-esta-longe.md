> [!definicao]
>
> **Simular o que está longe** é dar ao mundo a aparência de vida sem calcular tudo. Cada coisa recebe um **nível de simulação** conforme a distância: completa, espaçada ou resumida em uma conta. Quando o jogador se aproxima, ela é **posta em dia**.

> [!analogia] A horta depois das férias
>
> Você viaja por dez dias. Na volta, ninguém precisa ter filmado a horta: o tomate cresce uns 2 centímetros por dia, então está **20 mais alto**. Faltou água no oitavo dia, e a alface murchou. Com poucas contas você sabe como a horta está **hoje**. O caminho até ali, ninguém viu, e não faz falta.

```animacao
horta-depois-das-ferias-cpp
```

## Três níveis

| Nível | Distância | O que roda | Vezes por segundo |
| --- | --- | --- | --- |
| Completo | Até uns 50 m | Física, animação, IA, som | 60 |
| Espaçado | Até uns 300 m | Anda em linha reta pelo caminho, sem colidir | 6 |
| Resumido | O resto do mundo | Só números: onde está na rotina, quanto cresceu | 0, calcula na volta |

Os números mudam com o jogo. A pergunta que decide é: **o jogador notaria a diferença daqui?**

## Espalhar o trabalho

Se mil habitantes forem atualizados "a cada 10 quadros", todos no **mesmo** quadro, o jogo engasga a cada 10 quadros. Dê a cada um a sua vez, pelo número dele:

```cpp vez.cpp
#include <algorithm>
#include <print>
#include <vector>

int main() {
  const int perto = 40, meio = 1000;
  for (bool espalhar : {false, true}) {
    std::vector<int> contas;
    for (int quadro = 0; quadro < 60; ++quadro) {
      int n = perto;                                           // estes, sempre
      for (int id = 0; id < meio; ++id)
        if ((quadro + (espalhar ? id : 0)) % 10 == 0) ++n;     // cada um na sua vez
      contas.push_back(n);
    }
    std::println("{:<12} pior quadro: {:>4} atualizações, melhor: {:>3}", espalhar ? "espalhado" : "todos juntos",
                 std::ranges::max(contas), std::ranges::min(contas));
  }
  std::println("sem níveis: {} em todo quadro", perto + meio);
}
```

```bash
g++ -std=c++23 -Wall -Wextra vez.cpp -o vez && ./vez
```

```text saída
todos juntos pior quadro: 1040 atualizações, melhor:  40
espalhado    pior quadro:  140 atualizações, melhor: 140
sem níveis: 1040 em todo quadro
```

O trabalho total é o mesmo nas duas linhas. Espalhado, nenhum quadro é pior que o outro, e é o [pior quadro](/conceitos/travadinhas-a-media-engana-em-cpp) que o jogador sente.

Quem é atualizado a cada 10 quadros recebe o **tempo dos 10**, e não o de um só. Senão anda dez vezes mais devagar.

## Pôr em dia

Ao sair da memória, cada coisa anota a **hora** em que parou. Na volta, faz a conta do tempo que passou. Vamos conferir se a conta resumida combina com a completa:

```cpp horta.cpp
#include <algorithm>
#include <print>

struct Canteiro {
  double altura = 0, agua = 10;                    // centímetros, litros
  double parouEm = 0;                              // horas
};
constexpr double cresce = 0.1, bebe = 0.25, maximo = 60;     // por hora; só cresce com água

void completo(Canteiro& c, double dt) {            // a conta de perto, um passinho por vez
  if (c.agua <= 0) return;
  c.agua = std::max(0.0, c.agua - bebe * dt);
  c.altura = std::min(maximo, c.altura + cresce * dt);
}

void porEmDia(Canteiro& c, double agora) {         // a conta da volta, de uma vez
  const double passou = agora - c.parouEm;
  const double comAgua = std::min(passou, c.agua / bebe);    // quanto tempo a água durou
  c.agua -= comAgua * bebe;
  c.altura = std::min(maximo, c.altura + cresce * comAgua);
  c.parouEm = agora;
}

int main() {
  for (double horas : {12.0, 240.0}) {
    Canteiro a, b;
    int passos = 0;
    for (double t = 0; t < horas; t += 1.0 / 60, ++passos) completo(a, 1.0 / 60);
    porEmDia(b, horas);
    std::println("{:>3} h: completo {:.2f} cm, {:.2f} L ({} passos) | resumido {:.2f} cm, {:.2f} L (1 conta)",
                 horas, a.altura, a.agua, passos, b.altura, b.agua);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra horta.cpp -o horta && ./horta
```

```text saída
 12 h: completo 1.20 cm, 7.00 L (720 passos) | resumido 1.20 cm, 7.00 L (1 conta)
240 h: completo 4.00 cm, 0.00 L (14400 passos) | resumido 4.00 cm, 0.00 L (1 conta)
```

As duas concordam, e a segunda custou uma conta no lugar de milhares. O cuidado está no `comAgua`. Multiplicar o crescimento por 240 horas daria 24 centímetros, mas a água acabou na hora 40. Procure sempre o que pode **acabar ou mudar no meio do caminho**.

Escreva esse teste para cada coisa que tem versão resumida. É ele que avisa quando alguém muda uma regra e esquece a outra.

## A rotina dos habitantes

Para pessoas, guarde um **horário** em vez de um movimento:

```cpp
// padeira: 4h padaria, 12h praça, 14h casa
Lugar onde = rotina.na(horaDoJogo);          // longe: uma consulta, sem andar
```

Quando o jogador chega à praça ao meio-dia, a padeira é criada já ali. Se ela estaria a caminho, calcule a fração do trajeto e ponha-a no meio da rua. Crie fora da vista da câmera: atrás de uma esquina, ou dentro de uma porta.

## Resumir batalhas e cidades

Dois grupos lutam do outro lado do mapa. Não simule espadas: some a força de cada lado, sorteie com peso e reduza os números. O jogador encontra o **resultado**, com marcas no chão e sobreviventes contando o que houve. Muitas vezes isso parece mais vivo do que a luta que ele não viu.

| Guarde | Não guarde |
| --- | --- |
| Quem venceu, quando, quantos sobraram | Cada golpe |
| Estoque e preço da loja | Cada freguês |
| Humor do personagem com o jogador | Onde ele pisou |

> [!atencao] O mundo que só anda quando se olha
>
> Se o nível resumido não fizer nada, a cidade congela quando o jogador sai, e ele percebe: o ferreiro ficou três dias com o martelo no ar. Uma rotina por horário já resolve, e custa quase nada.
