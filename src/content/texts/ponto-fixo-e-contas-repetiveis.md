> [!definicao]
>
> **Ponto fixo** é guardar um número com vírgula como **inteiro**, contando pedacinhos de tamanho combinado. R$ 12,50 vira 1.250 centavos. Como as contas são de inteiros, o resultado é **idêntico** em qualquer computador, o que o ponto flutuante não garante.

> [!analogia] A gaveta do caixa em centavos
>
> O caixa da padaria não anota "doze reais e meio". Ele anota **1.250 centavos**. Somar centavos nunca sobra um pedacinho, e dois caixas somando as mesmas notas chegam ao mesmo total. A vírgula só aparece na hora de imprimir o recibo.

```animacao
caixa-em-centavos-cpp
```

## Por que um float não serve aqui

Imagine dois jogadores, cada um no seu computador, simulando a mesma batalha. Para gastar pouca rede, eles trocam **só as teclas** apertadas, e cada máquina faz as contas. Funciona se as duas chegarem ao mesmo resultado. Uma diferença no último algarismo é o bastante para que, minutos depois, um veja a vitória e o outro a derrota.

Com `float`, o mesmo código pode dar números diferentes conforme as opções do compilador. Este programa simula uma bola quicando e mostra o resultado com todos os bits:

```cpp bola.cpp
#include <cmath>
#include <print>

int main() {
  float y = 100, v = 0;
  const float dt = 1.0f / 60, g = 9.8f;
  for (int q = 0; q < 36000; ++q) {             // dez minutos
    v += g * dt;
    y -= v * dt + 0.5f * g * dt * dt;
    if (y < 0) { y = -y; v = -v * 0.999f; }
  }
  std::println("y = {:.6f}  bits {:a}", y, y);
}
```

```bash
g++ -std=c++23 -O2 bola.cpp -o bola && ./bola
g++ -std=c++23 -O2 -march=native -ffast-math bola.cpp -o bola && ./bola
```

```text saída
y = 28.402699  bits 1.c67174p+4
y = 28.402653  bits 1.c67144p+4
```

O mesmo arquivo, duas montagens, duas alturas. Na sua máquina os números podem ser outros; repare que as linhas não coincidem. `-ffast-math` deixa o compilador trocar a ordem das contas para ganhar tempo, e a ordem muda o arredondamento. Processadores e sistemas diferentes também trazem versões próprias de `std::sin`, com o último algarismo próprio.

## O formato 16.16

Um inteiro de 32 bits, com a metade de cima para a parte inteira e a de baixo para a fração. A unidade é 1/65.536.

- 1,5 vira 1,5 × 65.536 = **98.304**
- 0,25 vira **16.384**

**Somar** é direto: 98.304 + 16.384 = 114.688. Dividindo por 65.536, dá 1,75. Certo.

**Multiplicar** pede atenção: 98.304 × 16.384 = 1.610.612.736. A escala entrou duas vezes, então se divide por ela uma vez: **24.576**, que é 0,375. Certo de novo. O número do meio quase não coube em 32 bits, e por isso a conta é feita em 64.

```cpp fixo.h
#pragma once
#include <compare>
#include <cstdint>

class Fixo {
  std::int32_t bruto = 0;
  static constexpr std::int32_t UM = 1 << 16;                   // 65536
 public:
  constexpr Fixo() = default;
  constexpr Fixo(int n) : bruto(n * UM) {}
  static constexpr Fixo fracao(int cima, int baixo) {           // 1/60: fracao(1, 60)
    return deBruto(std::int32_t(std::int64_t(cima) * UM / baixo));
  }
  static constexpr Fixo deBruto(std::int32_t b) { Fixo f; f.bruto = b; return f; }

  friend constexpr Fixo operator+(Fixo a, Fixo b) { return deBruto(a.bruto + b.bruto); }
  friend constexpr Fixo operator-(Fixo a, Fixo b) { return deBruto(a.bruto - b.bruto); }
  friend constexpr Fixo operator*(Fixo a, Fixo b) {
    return deBruto(std::int32_t(std::int64_t(a.bruto) * b.bruto / UM));
  }
  friend constexpr Fixo operator/(Fixo a, Fixo b) {
    return deBruto(std::int32_t(std::int64_t(a.bruto) * UM / b.bruto));
  }
  friend constexpr auto operator<=>(Fixo, Fixo) = default;

  constexpr double paraMostrar() const { return double(bruto) / UM; }   // só para a tela
  constexpr std::int32_t bits() const { return bruto; }
};

static_assert((Fixo::fracao(3, 2) * Fixo::fracao(1, 4)).bits() == 24576);   // a conta de cima
```

A mesma bola, agora em ponto fixo:

```cpp bola_fixa.cpp
#include <print>
#include "fixo.h"

int main() {
  Fixo y = 100, v = 0;
  const Fixo dt = Fixo::fracao(1, 60), g = Fixo::fracao(98, 10);
  for (int q = 0; q < 36000; ++q) {
    v = v + g * dt;
    y = y - (v * dt + g * dt * dt / 2);
    if (y < 0) { y = Fixo(0) - y; v = Fixo(0) - v * Fixo::fracao(999, 1000); }
  }
  std::println("y = {:.6f}  bits {}", y.paraMostrar(), y.bits());
}
```

```bash
g++ -std=c++23 -O2 bola_fixa.cpp -o fixa && ./fixa
g++ -std=c++23 -O2 -march=native -ffast-math bola_fixa.cpp -o fixa && ./fixa
```

```text saída
y = 17.378464  bits 1138915
y = 17.378464  bits 1138915
```

Agora os bits são iguais nas duas montagens. A altura é diferente da versão em `float`, porque os arredondamentos são outros. Não importa: o que se quer é que **todos os jogadores** cheguem à mesma.

## O que se perde

| | float | Fixo 16.16 |
| --- | --- | --- |
| Alcance | Enorme | De -32.768 a 32.767 |
| Precisão | Melhor perto do zero | Igual em todo lugar: 0,000015 |
| Seno, raiz | Prontos | Você escreve, ou usa uma tabela |
| Passou do limite | Perde precisão | **Estoura**: número sem sentido |
| Mesmos bits em toda máquina | Não garantido | Sim |

O estouro é o grande cuidado. Uma distância ao quadrado passa de 32.767 com apenas 182 pontos. Para essas contas, guarde o resultado em 64 bits.

## Repetível é mais do que o número

Trocar o tipo não chega. Para duas máquinas andarem juntas, também precisam ser iguais:

- o **passo de tempo**, fixo, nunca `GetFrameTime()`;
- a **semente** e a ordem dos sorteios;
- a **ordem** em que os objetos são atualizados: percorrer um `unordered_map` pode variar;
- as **entradas**, aplicadas no mesmo quadro.

É o que faz funcionar o [lockstep determinístico](/conceitos/lockstep-deterministico-em-jogos) dos jogos de estratégia.

> [!nao] Coisa antiga, ainda viva
>
> O primeiro PlayStation não tinha circuito para ponto flutuante, e os jogos 3D dele usavam ponto fixo. O tremelique das paredes naqueles jogos vem, em boa parte, do arredondamento das posições na tela.

> [!atencao] Não troque tudo por hábito
>
> Um jogo para uma pessoa não ganha nada com isso. Um replay na **mesma versão** e na mesma máquina já se repete com `float` e passo fixo. Ponto fixo é para quando máquinas diferentes precisam concordar.
