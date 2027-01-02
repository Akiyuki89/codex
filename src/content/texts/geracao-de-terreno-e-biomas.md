> [!definicao]
>
> Um **bioma** é um tipo de lugar: praia, deserto, floresta, neve. Em vez de pintar cada um no mapa, calculam-se as **causas**, que são altura, temperatura e umidade. O bioma é a consequência, e aparece onde faria sentido na natureza.

> [!analogia] A etiqueta do vaso
>
> No viveiro, cada vaso traz uma etiqueta: "**sol** pleno, **pouca água**" ou "meia-sombra, rega diária". O jardineiro não escolhe a planta primeiro. Ele olha o canto do quintal, vê quanto sol bate e se a terra segura umidade, e então procura a **etiqueta que combina**. Cacto na pedra seca, samambaia perto da torneira. Ninguém planta cacto no brejo.

```animacao
etiqueta-do-vaso-cpp
```

## Três mapas que não se conhecem

Cada um é um [fBm](/conceitos/somar-oitavas-fbm-em-jogos) com **semente própria**. Com a mesma semente, todo lugar alto seria também úmido, e metade dos biomas nunca apareceria.

- **Altura:** o relevo. Menos perto das bordas, para o mundo ser uma ilha.
- **Umidade:** ruído largo, com manchas grandes.
- **Temperatura:** quente no meio do mapa, fria em cima e embaixo, e mais fria quanto mais alto.

## A tabela

| | Seco | Médio | Úmido |
| --- | --- | --- | --- |
| **Frio** | Neve | Neve | Neve |
| **Ameno** | Campo | Floresta | Floresta |
| **Quente** | Deserto | Campo | Mata densa |

Antes da tabela vêm as exceções: abaixo do nível do mar é água, logo acima dele é praia, e muito alto é rocha.

```cpp ilha.cpp
#include <algorithm>
#include <map>
#include <print>
#include <string>
#include "fbm.h"

struct Lugar { float altura, temperatura, umidade; };        // tudo de 0 a 1

class Ilha {
  Perlin relevo, chuva, calor;
  int largura, linhas;
 public:
  Ilha(unsigned semente, int l, int a) : relevo(semente), chuva(semente + 1000), calor(semente + 2000), largura(l), linhas(a) {}
  Lugar em(int x, int y) const {
    const float px = float(x) * 0.055f, py = float(y) * 0.11f;
    const float cx = float(x) / float(largura) * 2 - 1, cy = float(y) / float(linhas) * 2 - 1;   // -1 a 1
    const float borda = std::max(std::abs(cx), std::abs(cy));
    Lugar l{};
    l.altura = std::clamp(0.62f + 0.9f * fbm(relevo, px, py) - 0.6f * borda * borda * borda, 0.0f, 1.0f);
    l.umidade = std::clamp(0.5f + 1.3f * fbm(chuva, px * 0.7f, py * 0.7f, {.quantas = 3}), 0.0f, 1.0f);
    l.temperatura = std::clamp(1.05f - 0.75f * std::abs(cy) - 0.9f * std::max(0.0f, l.altura - 0.6f)
                               + 0.3f * fbm(calor, px, py, {.quantas = 2}), 0.0f, 1.0f);
    return l;
  }
};

char bioma(const Lugar& l) {
  if (l.altura < 0.38f) return '~';                          // mar
  if (l.altura < 0.43f) return '.';                          // praia
  if (l.altura > 0.74f) return '^';                          // rocha
  const int calor = l.temperatura < 0.38f ? 0 : l.temperatura < 0.68f ? 1 : 2;
  const int agua = l.umidade < 0.42f ? 0 : l.umidade < 0.6f ? 1 : 2;
  static constexpr char tabela[3][4] = {"***", "\"ff", "d\"M"};
  return tabela[calor][agua];
}

int main() {
  const int largura = 72, linhas = 24;
  Ilha ilha(12, largura, linhas);
  std::map<char, int> quantos;
  for (int y = 0; y < linhas; ++y) {
    std::string s;
    for (int x = 0; x < largura; ++x) { s += bioma(ilha.em(x, y)); ++quantos[s.back()]; }
    std::println("{}", s);
  }
  for (auto [b, n] : quantos) std::print("{} {}%  ", b, n * 100 / (largura * linhas));
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra ilha.cpp -o ilha && ./ilha
```

```text saída
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~...~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~.***fffffffff~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~ffff****fffffff""".~~.."""""ff~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~....ff..fffff*^^^^ffffffffffffffffffffff~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~.ffffffffffffffff^fffffff^^^^ffffffffffff.~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~MMMMffffffffffffffffffff^^^^ffff^^^fMMMM.~..~~~~~~~~~~~~~
~~~~~~~~~~~~~~~.MMMMMMfff^^^^fffffMMMM"fff"""f^^^f"MMMM.~..~~~~~~~~~~~~~
~~~~~~~~~~~~~~~.MMMMMMM^^^^^^ffMMMMMMMM""""""""^"""""M.~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~.MMMMMM^^^^^fMMMMMMMMMMMMM^^"""""""""MMM..~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~.MMMMMM"""MMMMMMMMMMMMMMMM"^^^"^^^^"""MMMM~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~MMMM"""""""MMMMMMMMMMMMMMMM""""""^^""""MMM.~~~~~~~...~~~~
~~~~~~~~~~~~~~.""""""""""""MMMMMMMMMMMMMMMM"""""dd"""""MMM...M.M....~~~~
~~~~~~~~~~~~..""dd"""""""MMMMMMMMMMM""""""""""""""""""MMMMM.......~~~~~~
~~~~~~~~~~~~.dddddd"""""""""MMMMMMM"""""""""""""ddd".~~~~~~~~~~~~~~~~~~~
~~~~~~~~~."...ddddd~.ddd."""""""M""""""""d""""ddddddd..~~~~~~~~~~~~~~~~~
~~~~~~~.""""""ddddd..~~~~~~~~~~~."""""ddd^^dddddddddd""~~~~~~~~~~~~~~~~~
~~~~~~.MMMMMM"""dddd..~~~~~~~~~~~.dddddd""""ddddddddd"".~~~~~~~~~~~~~~~~
~~~~~.fffffffff""ddddd.~~~~~~~~~.~."""""""""ffff"fdd"""ffff~~~~~~~~~~~~~
~~~~~.fffffffffff""""".~~~~~~~~~~~~.""ffffffffffffffffffffff.~~~~~~~~~~~
~~~~~~fffffff""""""""ff.~~~~~~~~~~~..ffffffffffffffffffffffff.~~~~~~~~~~
~~~~~~~."""""""""...."f..~~~~~~~~~~~~~~~..ffffffff......ffffff.~~~~~~~~~
~~~~~~~..""""".~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~..**.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
" 12%  * 0%  . 5%  M 9%  ^ 2%  d 4%  f 13%  ~ 51%  
```

| Letra | Bioma | Letra | Bioma |
| --- | --- | --- | --- |
| `~` | Mar | `"` | Campo |
| `.` | Praia | `f` | Floresta |
| `d` | Deserto | `M` | Mata densa |
| `*` | Neve | `^` | Rocha |

Ninguém disse "praia em volta" nem "neve no norte". Saiu das causas. Troque a semente, e outra ilha obedece às mesmas leis.

## Ajustar pelos números

A última linha da saída é a sua ferramenta. Se o deserto ocupa 1%, ou um bioma nunca aparece, mude os cortes. Não confie em um mapa só: gere cem sementes e olhe a **média** e os extremos. Uma ilha em cada cem pode nascer sem praia, e é nela que um jogador vai começar.

## Moldar a altura

O ruído sozinho dá colinas iguais em toda parte. Passe a altura por uma **curva** que você desenha:

```cpp
// 0 a 1 entra, 0 a 1 sai: planície larga e serra repentina
float moldar(float a) { return a < 0.5f ? 0.5f * a * 1.2f : 0.3f + 0.7f * std::pow((a - 0.5f) * 2, 1.8f); }
```

Cada bioma pode ter a própria curva e o próprio número de [oitavas](/conceitos/somar-oitavas-fbm-em-jogos): dunas lisas no deserto, chão áspero na rocha.

## A divisa

Cortado pela tabela, um passo separa a areia da mata, em linha reta. Na natureza há uma faixa de mistura. Duas maneiras:

- **Misturar as texturas.** Calcule o quanto cada lugar combina com **cada** bioma, pela distância na tabela, e use os dois ou três mais fortes com pesos.
- **Serrilhar a divisa.** Some um ruído fino à umidade antes de consultar a tabela. A linha vira um recorte irregular, com ilhas de um dentro do outro.

Se cada bioma muda a altura, a mistura é obrigatória. Sem ela, surge um degrau na fronteira.

## O que vem depois

Com o bioma em mãos, o resto é consulta: que árvores [plantar](/conceitos/vegetacao-com-instancing-em-jogos), que bichos vivem ali, que música toca, que cor tem a neblina. Guarde isso em [dados](/conceitos/type-object-tipos-criados-por-dados-em-cpp), e não em uma sequência de `if`.

> [!nao] A chuva de verdade
>
> O vento úmido vem do mar, sobe a montanha e chove do lado de cá. Do lado de lá fica seco. Para imitar, percorra o mapa na direção do vento, encha uma "nuvem" sobre a água e esvazie-a quando o chão sobe. O deserto atrás da serra aparece sozinho.

> [!atencao] Bioma bonito, jogo vazio
>
> O jogador atravessa 2 km de floresta perfeita e nada acontece. Variedade de chão não é variedade de **coisas para fazer**. Ligue cada bioma a algo do jogo: um recurso, um perigo, um jeito diferente de andar.
