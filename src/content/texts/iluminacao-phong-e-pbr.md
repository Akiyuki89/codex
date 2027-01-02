> [!definicao]
>
> **Iluminar** é calcular quanta luz sai de um ponto em direção ao olho. O modelo de **Phong** soma três parcelas baratas de calcular. O **PBR** (*physically based rendering*) parte de como os materiais se comportam, e por isso a mesma maçã fica convincente ao sol e dentro de casa.

> [!analogia] A maçã encerada e a toalha
>
> Na mesa, a **maçã encerada** tem um pontinho branco de luz. Mexa a cabeça, e o pontinho anda. A **toalha** ao lado não tem ponto nenhum: clara onde bate a janela, escura do outro lado, igual de qualquer lugar. A luz é a mesma. A diferença está em quão lisa é cada superfície.

```animacao
maca-encerada-cpp
```

## As três parcelas

| Parcela | Pergunta | Conta |
| --- | --- | --- |
| Ambiente | Quanto chega de todo lado? | Um número fixo |
| Difusa | A superfície está virada para a luz? | `max(dot(N, L), 0)` |
| Especular | O reflexo aponta para o meu olho? | `pow(max(dot(N, H), 0), brilho)` |

**N** é a direção para onde a superfície aponta, **L** vai até a luz, e **H** fica no meio do caminho entre a luz e o olho. Todas com tamanho 1. Essa forma com o H é a de Blinn, a mais usada.

Três bolas, ganhando uma parcela por vez:

```cpp bolas.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <string>

struct V3 { float x, y, z; };
V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
V3 unitario(V3 v) { float t = std::sqrt(escalar(v, v)); return {v.x / t, v.y / t, v.z / t}; }

int main() {
  const V3 luz = unitario({-0.6f, 0.7f, 0.6f}), olho{0, 0, 1}, meio = unitario(luz + olho);
  constexpr int A = 13, L = 26;
  for (int j = 0; j < A; ++j) {
    std::string linha;
    for (int bola = 0; bola < 3; ++bola)
      for (int i = 0; i < L; ++i) {
        float x = (i + 0.5f) / L * 2.1f - 1.05f, y = 1.05f - (j + 0.5f) / A * 2.1f, d = x * x + y * y;
        if (d > 1) { linha += ' '; continue; }
        V3 n{x, y, std::sqrt(1 - d)};                                // a normal de uma esfera
        float tom = 0.12f;                                            // ambiente
        if (bola >= 1) tom += 0.5f * std::max(escalar(n, luz), 0.0f);
        if (bola >= 2) tom += 0.6f * std::pow(std::max(escalar(n, meio), 0.0f), 40.0f);
        linha += ".:-=+*#%@"[std::min(8, int(tom * 9))];
      }
    std::println("{}", linha);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra bolas.cpp -o bolas && ./bolas
```

```text saída
          ::::::                    +++++=                    +++++=          
      ::::::::::::::            ******++++===-            ******++++===-      
    ::::::::::::::::::        ********++++====--        *********+++====--    
  ::::::::::::::::::::::    *********+++++===---::    ****#%@@@#*+++===---::  
 ::::::::::::::::::::::::  +*******++++++===---::::  +****#@@@@#*++===---:::: 
 ::::::::::::::::::::::::  ++++++++++++====---:::::  +++***####*++===---::::: 
 ::::::::::::::::::::::::  +++++++++=====----::::::  ++++++++++====----:::::: 
 ::::::::::::::::::::::::  ==+++=======----::::::::  ==+++=======----:::::::: 
 ::::::::::::::::::::::::  -========-----::::::::::  -========-----:::::::::: 
  ::::::::::::::::::::::    ----------::::::::::::    ----------::::::::::::  
    ::::::::::::::::::        ::::::::::::::::::        ::::::::::::::::::    
      ::::::::::::::            ::::::::::::::            ::::::::::::::      
          ::::::                    ::::::                    ::::::          
```

A primeira é um disco. Com a difusa, virou bola. Com a especular, virou uma bola **polida**.

## Onde Phong tropeça

O número 40 do brilho não quer dizer nada no mundo. Alguém foi girando até ficar bom, **com aquela luz**. Quando anoitece na fase, o mesmo material parece plástico, e a equipe ajusta de novo, objeto por objeto.

E ele inventa luz. Aumentar o brilho sem diminuir o resto faz a superfície devolver mais do que recebeu.

## O PBR em duas perguntas

O material passa a ser descrito por coisas que se observam:

- **Rugosidade**, de 0 (espelho) a 1 (giz): quão desalinhados são os degrauzinhos da superfície, pequenos demais para ver.
- **Metal**, quase sempre 0 ou 1: metais não têm luz difusa, e o reflexo deles é **colorido**.

A conta do brilho chama-se GGX na versão mais comum. O que importa nela é o equilíbrio: se a luz se espalha por uma área maior, cada ponto recebe menos.

```cpp ggx.cpp
#include <cmath>
#include <numbers>
#include <print>

// Quanto da superfície está alinhado para refletir, a tantos graus do centro do brilho.
float ggx(float graus, float rugosidade) {
  float c = std::cos(graus * std::numbers::pi_v<float> / 180), a2 = std::pow(rugosidade, 4.0f);
  float d = c * c * (a2 - 1) + 1;
  return a2 / (std::numbers::pi_v<float> * d * d);
}

// Fresnel, na aproximação de Schlick: quanto reflete olhando a tantos graus da vertical.
float fresnel(float graus, float deFrente) {
  return deFrente + (1 - deFrente) * std::pow(1 - std::cos(graus * std::numbers::pi_v<float> / 180), 5.0f);
}

int main() {
  std::println("rugosidade   no centro   a 10 graus   a 40 graus");
  for (float r : {0.2f, 0.5f, 0.9f})
    std::println("{:>10} {:>11.2f} {:>12.2f} {:>12.2f}", r, ggx(0, r), ggx(10, r), ggx(40, r));

  std::println("\nreflexo do plástico, mudando o ângulo do olhar");
  for (float g : {0.0f, 45.0f, 70.0f, 85.0f}) std::println("  {:>2} graus: {:>4.0f}%", g, fresnel(g, 0.04f) * 100);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ggx.cpp -o ggx && ./ggx
```

```text saída
rugosidade   no centro   a 10 graus   a 40 graus
       0.2      198.94         0.51         0.00
       0.5        5.09         2.41         0.10
       0.9        0.49         0.47         0.33

reflexo do plástico, mudando o ângulo do olhar
   0 graus:    4%
  45 graus:    4%
  70 graus:   16%
  85 graus:   65%
```

Na superfície lisa, o centro é fortíssimo, e a 10 graus já não há quase nada. Na rugosa, o brilho é fraco e quase igual por toda parte. É a maçã e a toalha, com a **mesma fórmula**.

A segunda parte é o **Fresnel**. De frente, o plástico reflete 4% da luz. Quase de lado, mais da metade. Repare em uma mesa fosca, com os olhos na altura do tampo: ela vira espelho.

## Um material de PBR

| Mapa | Guarda | Exemplo |
| --- | --- | --- |
| Cor base | A cor, sem sombra pintada | Amarelo do Faísca |
| Rugosidade | Liso ou áspero | Dedos engordurados no metal |
| Metal | 0 ou 1 | 1 nos parafusos, 0 na tinta |
| [Normal](/conceitos/normal-maps-relevo-sem-geometria) | Relevo fino | Arranhões |
| [Oclusão](/conceitos/oclusao-de-ambiente-e-luz-global) | Cantos onde a luz não chega | Emendas |

O metal depende do **ambiente** para parecer metal. Com uma lâmpada só e o céu preto em volta, uma bola de metal lisa é uma bola preta com um pontinho. Por isso as engines trazem o reflexo do cenário, por meio de uma imagem em volta da cena.

## Qual usar

PBR é o padrão das engines 3D atuais, e os modelos que você baixa já vêm com esses mapas. Phong continua ótimo para aprender, para aparelhos muito fracos e para visual estilizado. Um desenho animado não precisa obedecer à física: muitos jogos pegam só o `dot(N, L)` e o cortam em duas faixas, clara e escura.

> [!atencao] Normal esticada
>
> Se o objeto foi aumentado, a normal aumenta junto, e a luz estoura. Dentro do triângulo, a mistura de duas normais também encolhe um pouco. Por isso a primeira linha de quase todo shader de luz é `normalize(normal)`. Com escala diferente em cada eixo, é preciso ainda a matriz própria das normais.
