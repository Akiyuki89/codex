> [!definicao]
>
> No **passo variável**, o mundo avança o tempo que o último quadro levou: ora 7 ms, ora 20. No **passo fixo**, ele avança sempre o mesmo tanto, por exemplo 1/60 de segundo, quantas vezes forem necessárias para alcançar o relógio.

> [!analogia] A escada e a rampa
>
> Na **rampa**, cada um dá o passo que quer. Duas pessoas sobem com números de passos diferentes e param em pontos diferentes. Na **escada**, todos os degraus são iguais. Quem está com pressa sobe mais degraus por segundo, mas o décimo degrau fica na mesma altura para todo mundo.

```animacao
escada-e-rampa-cpp
```

## O defeito: o pulo muda de altura

Multiplicar pelo tempo do quadro resolve o movimento reto. Com a gravidade, a velocidade muda **dentro** do passo, e a conta vira uma aproximação. Passo grande, erro grande. Veja o mesmo pulo em quatro aparelhos:

```cpp pulo.cpp
#include <algorithm>
#include <print>

float alturaDoPulo(float dt) {
  float y = 0, vy = 600, topo = 0;              // pontos por segundo, para cima
  while (y >= 0) {
    vy -= 1800 * dt;                            // gravidade
    y += vy * dt;
    topo = std::max(topo, y);
  }
  return topo;
}

int main() {
  for (int fps : {20, 30, 60, 144})
    std::println("{:>3} quadros por segundo: pulo de {:.1f}", fps, alturaDoPulo(1.0f / fps));
}
```

```bash
g++ -std=c++23 -Wall -Wextra pulo.cpp -o pulo && ./pulo
```

```text saída
 20 quadros por segundo: pulo de 85.5
 30 quadros por segundo: pulo de 90.0
 60 quadros por segundo: pulo de 95.0
144 quadros por segundo: pulo de 97.9
```

Pela fórmula exata seriam 100. Uma plataforma colocada a 92 pontos pode ser alcançada por quem tem um computador rápido e não por quem tem um lento. E ninguém no time vai conseguir repetir a reclamação.

O passo variável tem outro problema: cada partida é única. Um quadro que demorou um pouco mais muda as contas dali em diante, e nenhum defeito se repete igual.

## O acumulador

O tempo chega da tela em pedaços quebrados. A física quer degraus iguais. Entre os dois fica um **acumulador**, um cofrinho de tempo:

1. o quadro levou 20 ms: ponha 20 no cofrinho;
2. enquanto houver pelo menos um degrau lá dentro, tire um degrau e avance a física;
3. o que sobrar fica para o próximo quadro.

```cpp fixo.cpp
#include <algorithm>
#include <print>
#include <vector>

struct Faisca {
  float y = 0, vy = 600, topo = 0;
  void passo(float dt) {
    if (y < 0) return;                          // já voltou ao chão
    vy -= 1800 * dt;
    y += vy * dt;
    topo = std::max(topo, y);
  }
};

constexpr int degrau = 10;                      // milissegundos: 100 passos por segundo

float jogar(const std::vector<int>& quadros, bool mostrar) {
  Faisca f;
  int cofrinho = 0;
  for (int i = 0; int ms : quadros) {
    cofrinho += ms;
    int passos = 0;
    while (cofrinho >= degrau) {
      f.passo(degrau / 1000.0f);
      cofrinho -= degrau;
      ++passos;
    }
    if (mostrar && i++ < 5)
      std::println("quadro de {:>2} ms: passos {}, sobram {} ms", ms, passos, cofrinho);
  }
  return f.topo;
}

int main() {
  std::vector<int> lento(40, 50), rapido(300, 7), irregular;
  for (int i = 0; i < 60; ++i) irregular.push_back(std::vector{17, 16, 33, 8, 25}[i % 5]);

  float c = jogar(irregular, true);
  std::println("pulo: lento {:.1f}, rápido {:.1f}, irregular {:.1f}", jogar(lento, false), jogar(rapido, false), c);
}
```

```bash
g++ -std=c++23 -Wall -Wextra fixo.cpp -o fixo && ./fixo
```

```text saída
quadro de 17 ms: passos 1, sobram 7 ms
quadro de 16 ms: passos 2, sobram 3 ms
quadro de 33 ms: passos 3, sobram 6 ms
quadro de  8 ms: passos 1, sobram 4 ms
quadro de 25 ms: passos 2, sobram 9 ms
pulo: lento 97.0, rápido 97.0, irregular 97.0
```

Três aparelhos, três ritmos, **o mesmo pulo**. O valor ainda não é 100: o degrau de 10 ms também aproxima. A diferença é que o erro agora é igual para todos, e a fase pode ser desenhada contando com ele.

Repare nos quadros com 0 passos ou com 1 a mais. É normal. Em alguns quadros a física não anda, e o desenho mostra a mesma posição duas vezes. Como suavizar isso está em [Interpolar entre dois passos](/conceitos/interpolar-entre-dois-passos).

## A espiral da morte

Agora o perigo. Suponha que calcular um degrau de 10 ms leve 12 ms. No próximo quadro há mais tempo no cofrinho, então são mais degraus, que demoram mais, e assim por diante. O jogo trava de vez.

O conserto é um teto: um quadro nunca deposita mais que, digamos, 250 ms.

```cpp espiral.cpp
#include <algorithm>
#include <print>

void simular(int teto) {
  int cofrinho = 0, duracao = 20;
  std::print("teto {:>4}:", teto);
  for (int q = 0; q < 8; ++q) {
    cofrinho += std::min(duracao, teto);
    int passos = cofrinho / 10;
    cofrinho %= 10;
    duracao = passos * 12;                      // cada passo de 10 ms custa 12 ms
    if (q == 0) duracao += 400;                 // o antivírus acordou
    std::print(" {:>3}", passos);
  }
  std::println("  passos por quadro");
}

int main() {
  simular(10000);                               // sem teto, na prática
  simular(100);
}
```

```bash
g++ -std=c++23 -Wall -Wextra espiral.cpp -o espiral && ./espiral
```

```text saída
teto 10000:   2  42  50  60  72  87 104 125  passos por quadro
teto  100:   2  10  10  10  10  10  10  10  passos por quadro
```

Sem teto, o número cresce a cada quadro. Com teto, o jogo fica em **câmera lenta**, o que é ruim, mas o jogador continua no controle e ele se recupera quando o aparelho desafoga.

O teto cobre outro caso comum: você parou o programa no depurador por dois minutos. Sem ele, ao continuar, a física tentaria simular os dois minutos de uma vez.

## Qual usar

| Parte do jogo | Passo | Por quê |
| --- | --- | --- |
| Física, pulo, balas | Fixo | O resultado precisa ser igual para todos |
| Regras e partidas em rede | Fixo | Dois computadores precisam concordar |
| Câmera, partículas, menus | Variável | São só aparência, e ficam mais lisas |

Engines prontas oferecem os dois. Na Unity são `FixedUpdate` e `Update`; na Godot, `_physics_process` e `_process`.

> [!nao] Qual tamanho de degrau?
>
> Os valores comuns ficam entre 1/50 e 1/120 de segundo. Degraus menores deixam a física mais firme e custam mais contas. Escolha um no começo do projeto e não mude: alterá-lo depois muda a altura de todos os pulos.

> [!atencao] Ler a tecla dentro do passo fixo
>
> Um quadro pode ter zero passos. Se você perguntar "apertou agora?" lá dentro, o aperto desse quadro se perde, e com dois passos ele conta em dobro. Leia a entrada uma vez por quadro, guarde o pedido e apague-o quando um passo o usar.
