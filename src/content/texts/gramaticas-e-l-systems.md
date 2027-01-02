> [!definicao]
>
> Uma **gramática** é um texto inicial com **regras de troca**: onde houver isto, ponha aquilo. Um **L-system** é a gramática criada pelo biólogo Aristid Lindenmayer, em 1968, para descrever o crescimento das plantas. Aplicada várias vezes, uma regra curta gera um desenho cheio de detalhes.

> [!analogia] O broto da roseira
>
> A roseira da oficina segue um costume: onde havia **um broto**, na próxima estação há um pedaço de caule com **dois brotos**. Cada um deles faz o mesmo no ano seguinte. A planta não tem um projeto guardado. Ela repete a mesma ordem em cada ponta, ao mesmo tempo. Em cinco estações, um broto virou uma moita.

```animacao
broto-da-roseira-cpp
```

## A regra e o desenho

O texto usa poucas letras. Depois de pronto, uma "tartaruga" imaginária lê letra por letra e obedece:

| Letra | A tartaruga |
| --- | --- |
| `F` | Anda para a frente, riscando |
| `+` e `-` | Vira para um lado e para o outro |
| `[` | Guarda onde está e para onde olha |
| `]` | Volta ao último lugar guardado |
| `X` | Nada: marca um broto, onde a regra vai agir |

```cpp planta.cpp
#include <map>
#include <numbers>
#include <print>
#include <random>
#include <string>
#include <vector>
#include "tela.h"                                   // tela.risco(x0, y0, x1, y1, grossura) e tela.gravar(nome)

using Regras = std::map<char, std::vector<std::string>>;

std::string crescer(const std::string& texto, const Regras& regras, std::mt19937& motor) {
  std::string novo;
  for (char c : texto)
    if (auto r = regras.find(c); r != regras.end()) novo += r->second[motor() % r->second.size()];
    else novo += c;                                 // sem regra: fica como está
  return novo;
}

struct Tartaruga { float x, y, rumo; int galho; };

void desenhar(Tela& tela, const std::string& texto, float x, float passo, float giro, std::mt19937& motor) {
  Tartaruga t{x, float(tela.a) - 2, -std::numbers::pi_v<float> / 2, 0};      // no chão, olhando para cima
  std::vector<Tartaruga> guardadas;
  for (char c : texto) {
    const float tremida = 0.8f + 0.4f * float(motor() % 1000) / 1000;
    switch (c) {
      case 'F': {
        const Tartaruga antes = t;
        t.x += std::cos(t.rumo) * passo;
        t.y += std::sin(t.rumo) * passo;
        tela.risco(antes.x, antes.y, t.x, t.y, t.galho < 1 ? 2 : t.galho < 3 ? 1 : 0);
        break;
      }
      case '+': t.rumo += giro * tremida; break;
      case '-': t.rumo -= giro * tremida; break;
      case '[': guardadas.push_back(t); ++t.galho; break;
      case ']': t = guardadas.back(); guardadas.pop_back(); break;
    }
  }
}

int main() {
  const Regras regras{{'X', {"F[+X]F[-X]+X", "F[-X]F[+X]-X", "F[+X][-X]FX"}}, {'F', {"FF"}}};
  Tela tela(256, 128);
  for (unsigned i = 0; i < 2; ++i) {
    std::mt19937 motor(21 + i);
    std::string texto = "X";
    for (int n = 1; n <= 5; ++n) {
      texto = crescer(texto, regras, motor);
      if (i == 0) std::println("{}: {:5} letras  {}", n, texto.size(), texto.size() < 60 ? texto : texto.substr(0, 56) + "...");
    }
    desenhar(tela, texto, 64 + 128 * float(i), 1.9f, 0.45f, motor);
  }
  tela.gravar("planta.pgm");
}
```

```bash
g++ -std=c++23 -Wall -Wextra planta.cpp -o planta && ./planta
```

```text saída
1:    12 letras  F[+X]F[-X]+X
2:    46 letras  FF[+F[+X]F[-X]+X]FF[-F[+X]F[-X]+X]+F[+X][-X]FX
3:   152 letras  FFFF[+FF[+F[+X][-X]FX]FF[-F[+X]F[-X]+X]+F[+X]F[-X]+X]FFF...
4:   478 letras  FFFFFFFF[+FFFF[+FF[+F[+X][-X]FX][-F[+X][-X]FX]FFF[-X]F[+...
5:  1471 letras  FFFFFFFFFFFFFFFF[+FFFFFFFF[+FFFF[+FF[+F[+X][-X]FX][-F[+X...
```

Duas plantas, feitas das mesmas regras com sementes diferentes:

```text saída

                                                                     =*=.+-
                ##:@%.          =.                                   +@@#@#
            +    %@@-          -@#+##                                #@@@-
           .@+:  .@@#-  :: ::. +@@@*:                             ..::*@@:+-
         .--=%@-  @+#=  -@-#@+#@@%+.                              +%@ .#@+%*.=-
              :*%+@-*-+. +@@%%@%-*#.                               -%@@@@@#@#=
                 :#@%%.   #@@@@@@*-:                              ++#@@%@@#....
                   #@*    *@@@@%#.                            :%-.@- .#@@#  @@-
                    ##   -@@*@#.  .+#                     ..   @@%%    #@ .-.@:-:   =-
                     *@.+@@- @+. :@@#%+                  ..+=  -@@+ :+ *@:-*@@%+.-+%+:.
                      +@@@:  @ -#@@@-..                  --++%%=.*@-=# *@ +-@@:.+@#--+.
                       #@.   @%#-%@                         .--=#@@.@#.*@ -@#@#%+.
                       *@  :@%%##-                                *%%+ *@ -@@#.
                       *@ .@@@+*.                                  +@+ *@ *@+
                       *@.%+.                                       -%.*@.%+
                       *@@+                                          +@%@@+
                       *@.                                            .@@-
                       *@                                              *@
                       *@                                              *@
                       *@                                              *@
                       *@                                              *@
                       *@                                              *@
                       *@                                              *@
```

São parentes, e não gêmeas. Duas coisas as separam: o **sorteio entre três regras** para o broto e uma tremida no ângulo.

Repare no crescimento do texto. Cada repetição multiplica o tamanho. Aqui foi o triplo por vez, e com dez repetições seriam centenas de milhares de letras. Por isso quase todo mundo para entre quatro e seis.

## Até o jogo

Em 3D, acrescente letras para inclinar e rolar, e troque o risco por um cilindro que afina. Na ponta, uma folha. Mas **não** rode isso por árvore da floresta. Gere umas cinco ou dez variações, guarde como modelo e repita com [instancing](/conceitos/vegetacao-com-instancing-em-jogos), girando cada uma.

## Gramática de construções

A mesma troca serve para prédios. Em vez de letras, as peças são **blocos**, e cada regra corta um bloco em partes:

```arvore
prédio
├── térreo
│   ├── porta
│   └── vitrine
├── andar (repetido até encher a altura)
│   └── janela (repetida até encher a largura)
└── telhado
```

Um bloco mais alto ganha mais andares, sem desenho novo. Trocando as peças finais, a mesma regra faz um bairro antigo ou um moderno. É a *shape grammar*, usada em ferramentas de cidades.

## Gramática de missões

Troque blocos por acontecimentos. "Missão" vira "obstáculo, prêmio". "Obstáculo" vira "chave escondida, porta" ou "guarda". A gramática decide **a história** da fase, e outro gerador faz o mapa que a contém. Há uma versão com frases em [Nomes, itens e missões gerados](/conceitos/nomes-itens-e-missoes-gerados).

> [!atencao] Regra que nunca termina
>
> Se "sala" pode virar "sala, corredor, sala", o texto cresce para sempre. Conte as repetições e, no limite, use só regras que **encerram**, como "sala vira tesouro". Sem isso, o jogo trava em uma semente azarada, e logo na casa de um jogador.
