> [!definicao]
>
> **Interpolar entre dois passos** é desenhar o objeto em uma posição **intermediária** entre o penúltimo e o último passo da simulação. A física anda em degraus, e o olho vê uma linha contínua.

> [!analogia] O trem entre duas estações
>
> O painel da estação só sabe duas coisas: o trem saiu da Luz às 10h00 e chega à Sé às 10h04. São 10h01. **Onde ele está?** A um quarto do caminho. Ninguém mediu esse ponto. Ele foi calculado a partir das duas estações conhecidas e do relógio.

```animacao
trem-entre-estacoes-cpp
```

## O tremor

A física roda a 50 passos por segundo, e a tela a 60. As contas não encaixam: a maioria dos quadros tem um passo, e de vez em quando um quadro não tem nenhum. O objeto anda, anda, **para**, anda. O olho percebe como um engasgo, mesmo que a média esteja certa.

Aumentar a física para 60 não resolve: a tela do vizinho é de 144, e nenhuma delas marca o tempo de forma exata.

## A conta

Depois dos passos, sobra um resto no acumulador. Ele é menor que um degrau. Dividido pelo degrau, vira um número de 0 a 1, chamado **alfa**:

alfa = sobra ÷ degrau

E a posição desenhada é o [lerp](/conceitos/interpolacao-lerp-slerp-e-easing) que você já conhece:

desenho = anterior + (atual − anterior) × alfa

Com anterior 100, atual 120, degrau de 20 ms e sobra de 5 ms: alfa = 0,25, e o desenho fica em 100 + 20 × 0,25 = **105**.

## Em C++

O objeto guarda duas posições. Antes de cada passo, a atual é copiada para a anterior:

```cpp liso.cpp
#include <print>

struct Faisca {
  float anterior = 0, x = 0;
  void passo(float dt) {
    anterior = x;                               // primeiro guarda, depois anda
    x += 300 * dt;
  }
  float ondeDesenhar(float alfa) const { return anterior + (x - anterior) * alfa; }
};

int main() {
  constexpr int degrau = 20;                    // 50 passos por segundo
  constexpr int quadro = 8;                     // tela de 125 quadros por segundo
  Faisca f;
  int sobra = 0;
  float antesSem = 0, antesCom = 0;

  std::println("quadro | sem interpolar | interpolando");
  for (int q = 1; q <= 12; ++q) {
    sobra += quadro;
    while (sobra >= degrau) { f.passo(degrau / 1000.0f); sobra -= degrau; }
    float com = f.ondeDesenhar(float(sobra) / degrau);
    std::println("{:>6} | {:>5.1f}  (+{:.1f}) | {:>5.1f}  (+{:.1f})", q, f.x, f.x - antesSem, com, com - antesCom);
    antesSem = f.x;
    antesCom = com;
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra liso.cpp -o liso && ./liso
```

```text saída
quadro | sem interpolar | interpolando
     1 |   0.0  (+0.0) |   0.0  (+0.0)
     2 |   0.0  (+0.0) |   0.0  (+0.0)
     3 |   6.0  (+6.0) |   1.2  (+1.2)
     4 |   6.0  (+0.0) |   3.6  (+2.4)
     5 |  12.0  (+6.0) |   6.0  (+2.4)
     6 |  12.0  (+0.0) |   8.4  (+2.4)
     7 |  12.0  (+0.0) |  10.8  (+2.4)
     8 |  18.0  (+6.0) |  13.2  (+2.4)
     9 |  18.0  (+0.0) |  15.6  (+2.4)
    10 |  24.0  (+6.0) |  18.0  (+2.4)
    11 |  24.0  (+0.0) |  20.4  (+2.4)
    12 |  24.0  (+0.0) |  22.8  (+2.4)
```

Na coluna do meio, o objeto fica parado e dá saltos de 6. Na da direita, a partir do quadro 4, ele anda **2,4 em todos eles**, que é 300 pontos por segundo × 8 ms. A física é a mesma nas duas colunas.

## O preço: um pouco de passado

No quadro 5, a física já está em 12 e o desenho mostra 6. Você está vendo o mundo com até **um degrau de atraso**, aqui 20 ms. Com degraus de 1/60, são no máximo 17 ms, e quase ninguém nota.

Existe a alternativa de adivinhar para a frente, a **extrapolação**: usar a velocidade e desenhar onde o objeto *deveria* estar. Ela não atrasa, mas erra quando algo muda de repente. O robô atravessa um pedaço da parede e volta no quadro seguinte. Para desenhar, prefira interpolar. Adivinhar para a frente volta a ser útil em [jogos em rede](/conceitos/predicao-no-cliente-e-reconciliacao).

## O que interpolar

| Dado | Como |
| --- | --- |
| Posição, escala, zoom da câmera | Lerp |
| Rotação em 2D | Lerp pelo lado mais curto: de 350° a 10° são 20°, não 340° |
| Rotação em 3D | Slerp ou nlerp entre [quatérnions](/conceitos/quaternions-em-jogos) |
| Vida, baterias, estado | Não interpole: use o valor atual |

## Teletransporte

Quando o Faísca entra em um cano e sai do outro lado da fase, ele não percorreu o caminho. Se a posição anterior continuar lá longe, por um quadro ele será desenhado **no meio da tela**, atravessando paredes. Ao teletransportar, iguale as duas:

```cpp
void teletransportar(float novoX) { x = anterior = novoX; }
```

O mesmo vale para quem acabou de nascer: a posição anterior precisa começar igual à atual, senão o inimigo surge voando a partir do zero.

> [!nao] Precisa disso em todo jogo?
>
> Em um jogo de tabuleiro ou de ladrilhos, não. Ele faz diferença em movimento contínuo e câmera que acompanha. Interpole a câmera junto com o herói, com o mesmo alfa, ou os dois vão parecer tremer um em relação ao outro.

> [!atencao] Regra usando a posição bonita
>
> A posição interpolada é uma imagem, e fica um pouco no passado. Se a colisão ou o tiro usarem esse valor, o resultado volta a depender da velocidade da tela, e o passo fixo deixa de valer a pena.
