> [!definicao]
>
> Em jogos, **inteligência artificial** (IA) é o código que decide o que um personagem sem jogador faz. A forma mais usada de escrevê-la é a **máquina de estados finitos**: uma lista curta de situações, com o inimigo em **uma** delas, e as condições que o levam de uma para outra. "Finitos" quer dizer que a lista tem fim.

> [!analogia] O gato da oficina
>
> O gato do seu Tião tem quatro jeitos de estar. **Dorme** na serragem. Ouviu um barulhinho, fica **espreitando**. O rato apareceu, **corre** atrás. O rato sumiu no buraco, ele fica **esperando** na porta do buraco e, cansado, volta a dormir. Nunca dorme e corre ao mesmo tempo. E do sono ele não pula direto para a espera: cada troca tem um motivo.

```animacao
gato-da-oficina-cpp
```

## Do papel para a tabela

O aspirador que vigia o corredor tem quatro estados. Antes do código, escreva as trocas em frases:

```ramos
O aspirador está em qual situação?
Patrulhando e viu de perto -> Passa a perseguir
Perseguindo e a distância cresceu -> Passa a procurar
Procurando há dois segundos -> Desiste e volta para a rota
Voltando e chegou à rota -> Patrulha de novo
```

O artigo sobre a [máquina do personagem](/conceitos/maquina-de-estados-do-personagem) usou um `switch`, bom para quem responde a botões. Para o inimigo, vamos guardar as trocas como **dados**: uma tabela com origem, destino, condição e motivo.

```cpp aspirador.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <string_view>
#include <utility>

enum class Estado { Patrulhar, Perseguir, Procurar, Voltar };
constexpr std::string_view NOME[] = {"patrulhar", "perseguir", "procurar", "voltar"};

struct Sabe {                // o que o aspirador sabe neste passo
  float distancia;           // até o Faísca
  float foraDaRota;          // quanto se afastou do trecho de patrulha
  float tempo;               // há quantos segundos está neste estado
};

struct Troca {
  Estado de, para;
  std::string_view motivo;
  bool (*quando)(const Sabe&);
};

constexpr Troca TROCAS[] = {
    {Estado::Patrulhar, Estado::Perseguir, "viu de perto", [](const Sabe& s) { return s.distancia < 4; }},
    {Estado::Perseguir, Estado::Procurar, "perdeu de vista", [](const Sabe& s) { return s.distancia > 7; }},
    {Estado::Procurar, Estado::Perseguir, "achou de novo", [](const Sabe& s) { return s.distancia < 4; }},
    {Estado::Procurar, Estado::Voltar, "desistiu", [](const Sabe& s) { return s.tempo > 2; }},
    {Estado::Voltar, Estado::Perseguir, "viu de perto", [](const Sabe& s) { return s.distancia < 4; }},
    {Estado::Voltar, Estado::Patrulhar, "chegou à rota", [](const Sabe& s) { return s.foraDaRota <= 0; }},
};

struct Aspirador {
  float x = 0, lado = 1, tempo = 0;
  Estado estado = Estado::Patrulhar;

  void passo(float faisca, float dt, float agora) {
    tempo += dt;
    Sabe s{std::abs(faisca - x), x - 6, tempo};            // a rota vai de 0 a 6
    for (const Troca& t : TROCAS)
      if (t.de == estado && t.quando(s)) {
        std::println("{:>4.1f} s  {:<9} -> {:<9} ({}, x = {:.1f})", agora, NOME[std::to_underlying(estado)],
                     NOME[std::to_underlying(t.para)], t.motivo, x);
        estado = t.para;
        tempo = 0;
        break;                                             // uma troca por passo
      }
    switch (estado) {                                      // o que fazer em cada situação
      case Estado::Patrulhar:
        x += lado * 2 * dt;
        if (x > 6 || x < 0) { x = std::clamp(x, 0.0f, 6.0f); lado = -lado; }
        break;
      case Estado::Perseguir: x += (faisca > x ? 1 : -1) * 3 * dt; break;
      case Estado::Procurar: break;                        // parado, olhando em volta
      case Estado::Voltar: x -= 2 * dt; break;
    }
  }
};

int main() {
  Aspirador a;
  float faisca = 20;
  for (int q = 0; q < 200; ++q) {
    float t = q * 0.1f;
    if (t < 3) faisca -= 4 * 0.1f;                         // chega perto
    else if (t > 4) faisca = std::min(faisca + 5 * 0.1f, 40.0f);   // foge correndo
    a.passo(faisca, 0.1f, t);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra aspirador.cpp -o aspirador && ./aspirador
```

```text saída
 2.7 s  patrulhar -> perseguir (viu de perto, x = 5.4)
 7.3 s  perseguir -> procurar  (perdeu de vista, x = 17.4)
 9.3 s  procurar  -> voltar    (desistiu, x = 17.4)
15.1 s  voltar    -> patrulhar (chegou à rota, x = 5.8)
```

Leia a saída como uma história: viu, correu atrás, perdeu, esperou, voltou. Quem cria a fase consegue conferir cada linha sem abrir o código, porque a tabela usa as mesmas palavras.

A ordem das linhas é a prioridade. Em "procurar", achar o Faísca vem antes de desistir. Trocadas, o aspirador poderia ir embora no instante em que o herói reaparece.

## Entrar com um limite, sair com outro

Repare nos números: ele começa a perseguir com menos de **4** e desiste com mais de **7**. Por que não usar 4 nos dois? Porque um Faísca parado bem na beirada, a 3,9 e 4,1 alternados, faria o aspirador trocar de ideia várias vezes por segundo.

```cpp beirada.cpp
#include <cmath>
#include <print>

int main() {
  for (float saida : {4.0f, 7.0f}) {
    bool persegue = false;
    int trocas = 0;
    for (int q = 0; q < 600; ++q) {                         // 10 segundos a 60 quadros
      float distancia = 4 + 0.3f * std::sin(q * 0.5f);      // balança em volta de 4
      bool antes = persegue;
      persegue = persegue ? distancia <= saida : distancia < 4;
      trocas += antes != persegue;
    }
    std::println("entra com 4, sai com {}. Trocas em 10 s: {}", saida, trocas);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra beirada.cpp -o beirada && ./beirada
```

```text saída
entra com 4, sai com 4. Trocas em 10 s: 95
entra com 4, sai com 7. Trocas em 10 s: 1
```

Esse espaço entre os dois limites se chama **histerese**. O termostato da geladeira faz a mesma coisa: liga com 6 graus e só desliga com 3, para o motor não ficar estalando.

## Pensar não precisa ser a cada quadro

Uma pessoa leva uns dois décimos de segundo para reagir. Um inimigo que decide 10 vezes por segundo já parece atento, e sobra processador. O **movimento** continua em todo quadro; a **decisão** pode esperar. Com cem inimigos, distribua: dez decidem neste quadro, outros dez no próximo.

## Quando a máquina fica grande

| Estados | Trocas possíveis | O que costuma acontecer |
| --- | --- | --- |
| 4 | Até 12 | Cabe na cabeça |
| 8 | Até 56 | Cabe em uma folha |
| 15 | Até 210 | Cada estado novo quebra dois antigos |

O número de trocas possíveis é estados × (estados − 1). Nem todas são usadas, mas todas precisam ser pensadas. Três saídas comuns:

- juntar estados parecidos em [máquinas hierárquicas](/conceitos/maquinas-de-estados-hierarquicas);
- trocar a tabela por uma [árvore de comportamento](/conceitos/arvores-de-comportamento-em-jogos);
- dar nota às opções, com [Utility AI](/conceitos/utility-ai-em-jogos).

> [!nao] Inimigo bom não é inimigo genial
>
> O objetivo é ser **divertido de enfrentar**. Um guarda que demora meio segundo para reagir, e avisa com um som antes de correr, dá à pessoa a chance de responder.

> [!atencao] A troca sem volta
>
> Para cada estado, pergunte: **como ele sai daqui?** Se o Faísca for desligado durante a perseguição, existe uma linha para isso? Estado sem saída é inimigo congelado no meio da fase.
