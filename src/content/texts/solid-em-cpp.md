> [!definicao]
>
> **SOLID** é a sigla de cinco conselhos para classes que aguentam mudanças. A explicação geral, com desenhos, está em [SOLID](/conceitos/solid). Aqui cada letra aparece em um pedaço do jogo do Faísca, com o que o C++ oferece para ela.

> [!analogia] O canivete e a caixa de ferramentas
>
> O **canivete** tem faca, tesoura, lixa e saca-rolhas em um cabo só. Ótimo para acampar. Na oficina, é um estorvo: afiar a faca obriga a desmontar a tesoura, e dois aprendizes não podem usá-lo ao mesmo tempo. Na **caixa de ferramentas**, cada peça faz uma coisa, e trocar a chave de fenda não mexe no martelo.

```animacao
canivete-e-caixa-cpp
```

## S: um motivo para mudar

`Inimigo` move, desenha, toca som e grava no arquivo. Quatro pessoas mexem nela por quatro motivos. Separe:

```cpp s.cpp trecho
struct Inimigo { Vetor pos; int vida; };              // os dados
void mover(Inimigo&, float dt);                       // regras
void desenhar(const Inimigo&, Tela&);                 // tela
void gravar(const Inimigo&, Arquivo&);                // save
```

Em C++, uma responsabilidade não precisa ser uma classe. Uma **função livre**, fora da classe, já separa.

## O: crescer sem abrir

O dano muda com o tipo de ataque. Com um `switch`, cada ataque novo reabre a função que já funcionava. Com uma lista de efeitos, o novo é mais um item:

```cpp o.cpp
#include <functional>
#include <print>
#include <vector>

using Efeito = std::function<int(int)>;                // recebe o dano, devolve o novo

int aplicar(int dano, const std::vector<Efeito>& efeitos) {
  for (const auto& e : efeitos) dano = e(dano);
  return dano;
}

int main() {
  std::vector<Efeito> efeitos{
      [](int d) { return d * 2; },                     // golpe forte
      [](int d) { return d - 3; }};                    // armadura
  std::println("{}", aplicar(10, efeitos));
  efeitos.push_back([](int d) { return d < 5 ? d : 5; });   // escudo novo: aplicar() não mudou
  std::println("{}", aplicar(10, efeitos));
}
```

```bash
g++ -std=c++23 -Wall -Wextra o.cpp -o o && ./o
```

```text saída
17
5
```

## L: cumprir a promessa da base

Se uma função aceita a base, qualquer filha precisa servir, sem surpresa. Esta não serve:

```cpp l.cpp
#include <print>

struct Porta {
  virtual ~Porta() = default;
  virtual bool abrir() { aberta = true; return true; }   // promessa: depois de abrir, está aberta
  bool aberta = false;
};

struct PortaPintada : Porta {                            // um desenho na parede
  bool abrir() override { return false; }
};

void atravessar(Porta& p) {
  p.abrir();
  std::println("{}", p.aberta ? "Faísca passou" : "Faísca deu de cara na parede");
}

int main() {
  Porta p;
  PortaPintada q;
  atravessar(p);
  atravessar(q);
}
```

```bash
g++ -std=c++23 -Wall -Wextra l.cpp -o l && ./l
```

```text saída
Faísca passou
Faísca deu de cara na parede
```

O compilador aceitou, porque as assinaturas batem. A **promessa** é que foi quebrada. Uma porta pintada não é uma porta: é um enfeite, e não deveria herdar. Em geral, o sinal é um método que devolve `false`, não faz nada ou lança erro "não suportado".

## I: interfaces pequenas

```cpp i.cpp trecho
struct Objeto {                       // grande demais: uma caixa teria de escrever atacar()
  virtual void mover() = 0;
  virtual void atacar() = 0;
  virtual void abrir() = 0;
};

struct Movel    { virtual ~Movel() = default;    virtual void mover() = 0; };
struct Atacante { virtual ~Atacante() = default; virtual void atacar() = 0; };

struct Drone : Movel, Atacante { /* os dois */ };
struct Caixa : Movel { /* só o que faz sentido */ };
```

Herdar de várias classes **sem dados** não traz os problemas da [herança múltipla](/conceitos/heranca-multipla-e-o-problema-do-diamante-em-cpp). Com templates, o pedido mínimo se escreve com um [concept](/conceitos/concepts-em-cpp).

## D: as regras mandam

As regras não incluem a biblioteca de som; elas definem uma interface, e o som se encaixa. É o assunto de [Interfaces e dependências](/conceitos/interfaces-e-dependencias-em-cpp) e de [Injeção de dependência](/conceitos/injecao-de-dependencia-em-cpp).

## Quando SOLID atrapalha

| Situação | O que pesa mais |
| --- | --- |
| Dez mil partículas por quadro | [Os dados em fila](/conceitos/data-oriented-design-em-cpp). Uma chamada virtual por item custa caro |
| Protótipo de um fim de semana | Terminar |
| Uma classe de 40 linhas que ninguém precisa mudar | Deixá-la em paz |

Os conselhos tratam do **custo de mudar**. Onde nada muda, não há o que economizar. Nos jogos, é comum seguir SOLID nas fronteiras (som, arquivo, rede, menu) e pensar em dados no miolo quente.

> [!atencao] Cem classes de dez linhas
>
> Levado ao pé da letra, SOLID produz um projeto em que é preciso abrir doze arquivos para descobrir por que o inimigo anda. Separe quando sentir a dor: duas pessoas brigando pelo mesmo arquivo, ou uma mudança pequena que quebra longe.
