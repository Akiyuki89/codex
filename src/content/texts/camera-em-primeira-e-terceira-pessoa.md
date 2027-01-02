> [!definicao]
>
> Na **primeira pessoa**, a câmera está **nos olhos** do personagem. Na **terceira**, está **atrás dele**, a alguns passos. Nos dois casos, o mouse ou a alavanca mudam os mesmos dois ângulos: o **giro** (para os lados, *yaw*) e a **inclinação** (para cima e para baixo, *pitch*).

> [!analogia] O cinegrafista do casamento
>
> O cinegrafista pode prender a câmera **na testa do noivo**: vê-se o que ele vê, as mãos, a aliança, mas ninguém sabe como está o terno. Ou pode andar **atrás dele**, sobre o ombro direito: aparece o noivo inteiro, e também o degrau em que ele vai tropeçar. Quando o noivo olha para o lado, o segundo cinegrafista precisa **dar a volta** nele.

```animacao
cinegrafista-do-casamento-cpp
```

## Dois ângulos viram uma direção

Com o giro e a inclinação calcula-se para onde se olha. Daí a posição sai em uma linha:

```cpp camera.h
#pragma once
#include <algorithm>
#include <cmath>

struct Vetor3 { float x, y, z; };
inline Vetor3 operator+(Vetor3 a, Vetor3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
inline Vetor3 operator*(Vetor3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }

struct Camera {
  float giro = 0, inclina = 0;                               // em graus

  void olhar(float mouseX, float mouseY, float grausPorPonto) {
    giro = std::remainder(giro + mouseX * grausPorPonto, 360.0f);       // fica entre -180 e 180
    inclina = std::clamp(inclina - mouseY * grausPorPonto, -85.0f, 85.0f);
  }
  Vetor3 frente() const {
    const float g = giro * 3.14159265f / 180, i = inclina * 3.14159265f / 180;
    return {std::sin(g) * std::cos(i), std::sin(i), std::cos(g) * std::cos(i)};
  }
  Vetor3 direita() const {
    const float g = giro * 3.14159265f / 180;
    return {std::cos(g), 0, -std::sin(g)};
  }
  Vetor3 primeiraPessoa(Vetor3 pes) const { return pes + Vetor3{0, 1.7f, 0}; }              // altura dos olhos
  Vetor3 terceiraPessoa(Vetor3 pes, float longe, float ombro) const {
    return pes + Vetor3{0, 1.5f, 0} + frente() * -longe + direita() * ombro;                // recua do olhar
  }
};
```

```cpp teste.cpp
#include <print>
#include "camera.h"

int main() {
  const Vetor3 pes{10, 0, 10};
  Camera c;
  auto mostrar = [&](const char* quando) {
    Vetor3 f = c.frente(), p = c.primeiraPessoa(pes), t = c.terceiraPessoa(pes, 4, 0.5f);
    std::println("{:<18} olha ({:>5.2f}, {:>5.2f}, {:>5.2f})  1ª ({:.1f}, {:.1f}, {:.1f})  3ª ({:>4.1f}, {:>4.1f}, {:>4.1f})", quando, f.x, f.y, f.z, p.x, p.y, p.z, t.x, t.y, t.z);
  };
  mostrar("começo");
  c.olhar(400, 0, 0.15f);
  mostrar("mouse à direita");
  c.olhar(0, 200, 0.15f);
  mostrar("mouse para baixo");
  c.olhar(0, 9000, 0.15f);
  mostrar("puxou demais");
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
começo             olha ( 0.00,  0.00,  1.00)  1ª (10.0, 1.7, 10.0)  3ª (10.5,  1.5,  6.0)
mouse à direita    olha ( 0.87,  0.00,  0.50)  1ª (10.0, 1.7, 10.0)  3ª ( 6.8,  1.5,  7.6)
mouse para baixo   olha ( 0.75, -0.50,  0.43)  1ª (10.0, 1.7, 10.0)  3ª ( 7.2,  3.5,  7.8)
puxou demais       olha ( 0.08, -1.00,  0.04)  1ª (10.0, 1.7, 10.0)  3ª ( 9.9,  5.5,  9.4)
```

Compare as colunas. Na primeira pessoa a posição não muda: só o olhar gira. Na terceira, a câmera **viaja em um arco** em volta do herói. Ao olhar para baixo ela sobe, para ver o herói por cima. (Aqui o y é a altura e o z é a profundidade.)

O limite de 85 graus impede a câmera de passar por cima da cabeça. Aos 90 exatos, "para a direita" deixa de ter sentido: é o [gimbal lock](/conceitos/angulos-de-euler-e-gimbal-lock).

## Mouse e alavanca não são iguais

| | Mouse | Alavanca |
| --- | --- | --- |
| O que ela informa | **Quanto** andou desde o último quadro | **Com que força** está empurrada |
| Conta | ângulo += movimento × sensibilidade | ângulo += força × velocidade × `dt` |
| Com `dt`? | **Não** | Sim |
| Aceleração | Nenhuma: atrapalha a mira | Uma curva suave ajuda |

Multiplicar o mouse pelo `dt` é o erro mais repetido desta área. Em um quadro longo, o mouse já andou mais; multiplicar conta o tempo duas vezes, e a mira dá trancos quando o jogo engasga.

## Diferenças que o jogo sente

| | Primeira pessoa | Terceira pessoa |
| --- | --- | --- |
| Mirar | Exato: o centro da tela é a mira | Precisa de dois raios (veja abaixo) |
| Pular em plataformas | Difícil: não se vê o pé | Confortável |
| Ver o próprio personagem | Não | Sim: roupa, ferimentos, animação |
| Espaço apertado | Funciona | A câmera briga com as paredes |
| Enjoo | Mais comum | Menos comum |

O **campo de visão** (*FOV*) influi no enjoo. Em um monitor de mesa, entre 90 e 105 graus na horizontal costuma ser confortável; na TV, longe do sofá, usa-se menos. Ofereça o ajuste no menu.

Nada de balançar a câmera com o passo sem opção de desligar. Para parte das pessoas, esse balanço é o que separa jogar de passar mal.

## Mirar em terceira pessoa

A câmera está no ombro e a arma está na mão. Um tiro reto da arma não passa pelo centro da tela. A solução usa dois [raios](/conceitos/raycast-e-consultas-em-jogos):

1. Da **câmera**, pelo centro da tela: descobre em que ponto a pessoa está mirando.
2. Da **arma** até esse ponto: descobre se algo no caminho atrapalha.

Se o segundo raio bater antes, mostre um sinal na mira. Sem isso, a pessoa atira no muro à sua frente sem entender por quê.

## Seguir sem colar

Na terceira pessoa, a posição do herói pode ser perseguida com um pequeno atraso, pela [suavização certa](/conceitos/lerp-que-nao-depende-dos-quadros-por-segundo). O **giro** não deve ter atraso nenhum: a pessoa move a mão e espera resposta já. Suavize para onde a câmera **vai**, nunca para onde ela **olha**.

> [!atencao] Câmera no passo da física
>
> Se a câmera anda a 60 passos por segundo e a tela mostra 144, a imagem treme. Atualize a câmera **por quadro**, depois de todos se moverem, usando a posição [interpolada](/conceitos/interpolar-entre-dois-passos) do herói.
