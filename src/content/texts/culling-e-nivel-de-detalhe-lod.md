> [!definicao]
>
> **Culling** é descartar, antes de desenhar, aquilo que não vai aparecer. **LOD** (*level of detail*, nível de detalhe) é ter várias versões do mesmo modelo, e usar a mais leve quando ele está longe e pequeno.

> [!analogia] A vitrine e a rua
>
> A loja arruma com capricho o que fica **de frente para a rua**. O fundo do manequim está preso com alfinetes, e ninguém vê. No depósito, nem há arrumação. E o painel lá no alto do prédio, visto do outro quarteirão, tem letras pintadas a rolo: **de perto é grosseiro**, e ninguém chega perto.

```animacao
vitrine-e-rua-cpp
```

## Três descartes

| Descarte | Joga fora | Quem faz |
| --- | --- | --- |
| Da câmera (*frustum*) | O que está fora do campo de visão | Você, por objeto |
| Por oclusão | O que está atrás de um muro | Você ou a placa |
| De faces | Triângulos de costas | A placa, [com uma opção](/conceitos/triangulos-vertices-e-indices) |

A placa já recorta sozinha o que sai da tela, só que depois de rodar o vertex shader em tudo. Um modelo de cinquenta mil vértices atrás da câmera custa quase o mesmo que um na frente.

## O campo de visão como seis paredes

O que a câmera enxerga cabe em uma pirâmide sem ponta: seis planos. Para cada objeto guarda-se uma **esfera** que o envolve. Se a esfera está inteira do lado de fora de **algum** plano, o objeto é descartado.

Este programa espalha mil objetos em volta da câmera, descarta e escolhe o nível de detalhe do que sobrou. O mapa é visto de cima, com a câmera embaixo, no centro:

```cpp recorte.cpp
#include <cmath>
#include <numbers>
#include <print>
#include <string>
#include <vector>

struct Objeto { float x, z, raio; };
constexpr float meioAngulo = 35 * std::numbers::pi_v<float> / 180, longe = 95;
constexpr int triangulos[] = {20000, 4000, 600};              // por nível

// A esfera aparece? Câmera em (0, 0) olhando para +z. Cada lado é um plano que passa pela câmera.
bool aparece(const Objeto& o) {
  if (o.z < -o.raio || o.z > longe + o.raio) return false;
  float c = std::cos(meioAngulo), s = std::sin(meioAngulo);
  return o.x * c - o.z * s < o.raio && -o.x * c - o.z * s < o.raio;
}

int nivel(const Objeto& o) {                                  // pelo tamanho na tela, e não pela distância
  float linhas = o.raio * 2 / std::hypot(o.x, o.z) * 540 / std::tan(0.5f);
  return linhas > 120 ? 0 : linhas > 50 ? 1 : 2;
}

int main() {
  std::vector<Objeto> v;
  unsigned s = 9;
  auto sorteio = [&] { s = s * 1664525u + 1013904223u; return (s >> 16) % 1000 / 1000.0f; };
  for (int i = 0; i < 1000; ++i) {
    float x = sorteio() * 200 - 100, z = sorteio() * 200 - 100;
    v.push_back({x, z, 1 + sorteio() * 2});
  }

  std::vector<std::string> mapa(20, std::string(64, ' '));
  long semNada = 0, soRecorte = 0, comLod = 0;
  int vistos = 0;
  for (const Objeto& o : v) {
    semNada += triangulos[0];
    bool ve = aparece(o);
    if (ve) { ++vistos; soRecorte += triangulos[0]; comLod += triangulos[nivel(o)]; }
    int i = int((o.x + 100) / 200 * 64), j = 19 - int(o.z / 100 * 20);
    if (o.z >= 0 && j >= 0) mapa[j][i] = ve ? "@o-"[nivel(o)] : '.';
  }
  for (const auto& l : mapa) std::println("{}", l);
  std::println("desenhados {} de {}", vistos, v.size());
  std::println("milhões de triângulos: tudo {:.1f}, com recorte {:.1f}, com recorte e LOD {:.1f}", semNada / 1e6, soRecorte / 1e6, comLod / 1e6);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra recorte.cpp -o recorte && ./recorte
```

```text saída
..   ..  ---  . .- .       . -- .-     -. -      -  .  .   .    
 . .             --- -   o   -  oo   --  ----   o -   .     ... 
 . .       - -  o   o     -     o -o  - -   -  o         . . .  
   ..   ...   -o    --  - o-o  o   -   ----  ---    .  .  .... .
.  . . .     .     oo  --       - -   -   --o o--o. .         . 
 .  .   ..        oo   o        o           -        .  . ..   .
  ..  ...  .  . -         -   -  o  o o   -   o           .  .  
        .    ..  .   -o o   o    oo        - -.   ....  .    .  
  . . ..  . . . ..   --        o  o o       -   .  . .      ..  
.  ..        .      oo      oo  - oooo         .. .. .  .   .  .
          ...       .o o o o  oo  oo  o   o.     ..   ....      
   .   . .  . .. . .     o       o o   o-   .   .    .   .    . 
.  .    .       .  ..   o  o oo@ o o     .         . ..    . . .
             ...      ..  @ @  @     o  @     .   ..       .    
          ..   .. . .  ..    @  @@o @ @    . .          .   . ..
   ...  .     .       .  .@@        @o .     .    ..  ..... .   
  .  . ..   .    ... ..  .@@o       @... .            . ..     .
 .       ..     . . .  .     .  @     ..   ..   .           .   
      .  .      .  . ...  .     @ .             .   .. .   ..   
 ..    .     .. .     . .    .     . .. ...   .   ....   . . .  
desenhados 186 de 1000
milhões de triângulos: tudo 20.0, com recorte 3.7, com recorte e LOD 0.8
```

Os `.` foram descartados. O `@` é o modelo completo, o `o` é o médio e o `-` é o mais leve. A metade do mundo **atrás** da câmera nem aparece no mapa.

Mil contas dessas levam microssegundos. Com cem mil objetos, guarde-os em uma [grade ou árvore](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp) e descarte blocos inteiros de uma vez.

## Escolher o nível

O que importa é quantas **linhas da tela** o objeto ocupa. Uma montanha a 500 metros merece detalhe; uma lata a 20 metros, não. Por isso o programa usa o tamanho na tela, com a conta de [Câmera e projeção](/conceitos/camera-e-projecao-em-jogos). Ela também acerta quando o jogador usa a luneta.

| Nível | Triângulos, em relação ao original |
| --- | --- |
| 0 | Todos |
| 1 | Uns 50% |
| 2 | Uns 20% |
| 3 | Uns 5% |
| Muito longe | Um retângulo com a foto do objeto, o *impostor* |

Modelos mais leves trazem outro ganho: triângulos menores que um ponto da tela são um [desperdício para a placa](/conceitos/rasterizacao-do-triangulo-ao-pixel).

## A troca que se vê

O modelo muda de uma vez, e o olho pega. Três remédios:

- **Folga:** troca para o leve aos 50 pontos, e só volta ao detalhado aos 60. Sem isso, um objeto bem no limite fica alternando a cada quadro.
- **Passagem:** por alguns quadros, mostrar os dois em padrão de xadrez, um sumindo e o outro surgindo.
- **Malha em pedacinhos:** dividir o modelo em grupos de uma centena de triângulos e escolher o nível de cada grupo. É a ideia do Nanite, da [Unreal](/conceitos/nanite-e-lumen-na-unreal).

## Atrás do muro

Em uma cidade, o campo de visão contém mil prédios, e você enxerga cinco. O **culling de oclusão** descarta o resto. As formas comuns são: perguntar à placa se a caixa do objeto apareceria; testar contra a profundidade do quadro anterior, em um [compute shader](/conceitos/compute-shaders-em-jogos); ou, em ambientes fechados, dividir a fase em salas ligadas por portas.

Essa conta tem preço, e só compensa onde há muita coisa escondida. Em um campo aberto, não desenhar o que está atrás da câmera já resolve.

> [!atencao] Some na borda da tela
>
> Se um objeto desaparece antes de sair do quadro, a esfera dele está pequena ou no lugar errado. Acontece com personagens animados, que esticam o braço para fora da esfera da pose parada, e com [shaders que movem os vértices](/conceitos/vertex-e-fragment-shaders). Aumente a esfera para caber o movimento inteiro.
