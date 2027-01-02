> [!definicao]
>
> Uma **game engine** (motor de jogo) é um programa que já traz pronto o que quase todo jogo precisa: abrir a janela, repetir o laço, desenhar, tocar som, calcular batidas e carregar arquivos. Você entrega o que é só do seu jogo, e ela cuida do resto.

> [!analogia] A cozinha alugada
>
> Dona Lia quer vender tortas. Ela pode construir uma cozinha: puxar gás, instalar forno, pôr exaustor. Ou pode alugar uma **cozinha montada** por hora. O forno já esquenta, a geladeira já gela. Ela leva a receita. A mesma cozinha serve para a vizinha que faz pão, e nenhuma das duas precisa saber consertar o forno.

```animacao
cozinha-alugada-cpp
```

## O que se repete em todo jogo

Nos projetos com raylib você escreveu o `while`, a lista de objetos, as telas e a carga das imagens. No segundo jogo, copiou tudo. No terceiro, copiou de novo e consertou o mesmo defeito em três pastas.

Uma engine nasce quando essa parte sai do jogo e vira uma peça só:

| Fica na engine | Fica no jogo |
| --- | --- |
| O laço e a contagem do tempo | O que acontece a cada passo |
| Ler teclado, mouse e controle | O que cada botão significa |
| Desenhar modelos e imagens | Quais modelos e onde |
| Descobrir que dois objetos bateram | O dano que a batida causa |
| Carregar e guardar arquivos | As fases, os textos, os sons |

Uma pergunta ajuda a decidir de que lado algo fica: **outro jogo, bem diferente, usaria isto?** Se sim, é da engine.

## Quem chama quem

Com uma [biblioteca](/conceitos/o-que-e-a-raylib-e-por-que-comecar-por-ela), o `main` é seu e você chama as funções dela. Com uma engine acontece o contrário: o laço é dela, e **ela chama o seu código** na hora certa. Esse nome aparece nos livros como *inversão de controle*.

Este é o menor motor que mostra a ideia. Primeiro, a parte que serve para qualquer jogo:

```cpp motor.h
#pragma once
#include <print>

// O que o motor pede a qualquer jogo.
class Jogo {
public:
  virtual ~Jogo() = default;
  virtual void iniciar() = 0;
  virtual void atualizar(float dt) = 0;
  virtual void desenhar() const = 0;
  virtual bool acabou() const = 0;
};

// O laço é do motor. Ele não sabe qual jogo está rodando.
inline void rodar(Jogo& jogo) {
  const float dt = 0.5f;                 // passo grande, para caber na página
  int quadros = 0;
  jogo.iniciar();
  while (!jogo.acabou()) {
    jogo.atualizar(dt);
    jogo.desenhar();
    ++quadros;
  }
  std::println("motor: {} quadros", quadros);
}
```

Agora dois jogos que não têm nada em comum:

```cpp jogos.cpp
#include <print>
#include "motor.h"

class Faisca : public Jogo {             // junta baterias
  float x = 0;
  int baterias = 0;
public:
  void iniciar() override { std::println("Faísca: acordou"); }
  void atualizar(float dt) override {
    x += 20 * dt;
    if (x >= 10 * (baterias + 1)) ++baterias;
  }
  void desenhar() const override { std::println("Faísca em {:>2}, baterias {}", x, baterias); }
  bool acabou() const override { return baterias == 3; }
};

class Foguete : public Jogo {            // só conta para trás
  float falta = 1.5f;
public:
  void iniciar() override { std::println("Foguete: tanque cheio"); }
  void atualizar(float dt) override { falta -= dt; }
  void desenhar() const override { std::println("partida em {:.1f} s", falta); }
  bool acabou() const override { return falta <= 0; }
};

int main() {
  Faisca a;
  Foguete b;
  rodar(a);
  rodar(b);
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogos.cpp -o jogos && ./jogos
```

```text saída
Faísca: acordou
Faísca em 10, baterias 1
Faísca em 20, baterias 2
Faísca em 30, baterias 3
motor: 3 quadros
Foguete: tanque cheio
partida em 1.0 s
partida em 0.5 s
partida em 0.0 s
motor: 3 quadros
```

Nenhum dos dois jogos escreveu um `while`. E a função `rodar` não cita bateria nem foguete. É essa separação, repetida muitas vezes e em coisas muito maiores, que forma uma Unreal.

## O que costuma vir na caixa

Uma engine comercial é esse laço cercado de sistemas: desenho em 3D, física, animação, som, inteligência dos inimigos, rede, interface e um jeito de exportar para cada aparelho. Cada um tem um módulo nesta trilha.

Vem também o **editor**, o programa em que a pessoa monta a fase arrastando objetos. É a parte mais visível, e por isso muita gente acha que a engine é o editor. Ele é uma ferramenta **em volta** dela: o jogo que chega ao jogador leva o motor e deixa o editor em casa.

| Engine | Linguagem de quem faz o jogo | Por baixo |
| --- | --- | --- |
| Unreal | C++ e Blueprints (blocos ligados por fios) | C++ |
| Unity | C# | C++ no núcleo |
| Godot | GDScript, C# e C++ | C++ |

A coluna da direita explica por que C++ aparece tanto neste assunto: o motor precisa de muita velocidade e de controle sobre a memória.

## Preciso escrever uma?

Para **fazer um jogo**, quase nunca. Uma engine pronta poupa anos. Para **entender** o que acontece dentro das prontas, escrever uma pequena é o melhor estudo que existe, e é o caminho deste módulo. Peça por peça, você vai montar o laço, o tempo, a cena, as entidades, os recursos e os eventos.

Se a dúvida agora é qual usar no seu projeto, veja [Como escolher uma engine](/conceitos/como-escolher-uma-engine).

> [!nao] E um framework?
>
> Entre a biblioteca e a engine há um degrau no meio, que costuma se chamar *framework*: já traz o laço, mas não traz editor nem física. A linha entre os três nomes não é rígida. O que ajuda de verdade é saber quem manda no laço.

> [!atencao] Engine antes do jogo
>
> Muita gente começa pela engine, passa um ano nela e nunca faz um jogo. O caminho que funciona é o contrário: faça dois ou três jogos pequenos e recolha para a engine aquilo que você percebeu estar copiando.
