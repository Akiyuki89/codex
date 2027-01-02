> [!definicao]
>
> Uma **malha** (em inglês, *mesh*) é a casca de um objeto 3D, feita de **triângulos**. Cada canto é um **vértice**: uma posição com mais alguns dados. Os **índices** são uma lista de números que diz quais três vértices formam cada triângulo.

> [!analogia] O banquinho de três pés
>
> Um banco de quatro pés balança se o chão é torto ou se um pé é mais curto. O de **três pés nunca balança**. Três pontas sempre encontram um chão em comum. O triângulo é o banquinho: não importa onde você ponha os três cantos, a superfície entre eles é lisa.

```animacao
banquinho-de-tres-pes-cpp
```

## Por que triângulos

Quatro pontos podem formar uma superfície dobrada, e aí ninguém sabe onde ela passa. Com três não há dúvida. A placa de vídeo só precisa saber fazer **uma** coisa muito bem, e tudo o mais (esferas, carros, rostos) é aproximado com triângulos pequenos.

Programas de modelagem usam muito o quadrado, chamado de *quad*. Na hora de ir para o jogo, cada um é cortado em dois triângulos.

## O que um vértice carrega

```cpp
struct Vertice {
  float posicao[3];      // onde está
  float normal[3];       // para que lado a superfície aponta, para a luz
  float uv[2];           // que ponto da imagem cola aqui
};                       // 8 floats: 32 bytes
```

A placa não sabe o que esses números significam. Quem conta é o [layout](/conceitos/buffers-vao-e-layout-dos-vertices).

## Sem repetir cantos

Um quadrado são dois triângulos, seis cantos. Dois deles são os mesmos. Com índices, guardam-se **quatro** vértices e a lista `0 1 2  0 2 3`.

Em um terreno a economia fica séria. Cada vértice do meio é usado por seis triângulos:

```cpp terreno.cpp
#include <cstdint>
#include <print>
#include <vector>

struct Vertice { float posicao[3], normal[3], uv[2]; };

int main() {
  constexpr int N = 100;                                  // 100 x 100 quadrados
  std::vector<Vertice> vertices;
  std::vector<std::uint16_t> indices;

  for (int z = 0; z <= N; ++z)
    for (int x = 0; x <= N; ++x)
      vertices.push_back({{float(x), 0, float(z)}, {0, 1, 0}, {float(x) / N, float(z) / N}});

  for (int z = 0; z < N; ++z)
    for (int x = 0; x < N; ++x) {
      std::uint16_t a = z * (N + 1) + x, b = a + 1, c = a + N + 1, d = c + 1;
      indices.insert(indices.end(), {a, c, b, b, c, d});  // dois triângulos por quadrado
    }

  auto kb = [](std::size_t bytes) { return bytes / 1024; };
  std::println("triângulos: {}", indices.size() / 3);
  std::println("sem índices: {} vértices, {} KB", indices.size(), kb(indices.size() * sizeof(Vertice)));
  std::println("com índices: {} vértices, {} KB", vertices.size(),
               kb(vertices.size() * sizeof(Vertice) + indices.size() * sizeof(std::uint16_t)));
}
```

```bash
g++ -std=c++23 -Wall -Wextra terreno.cpp -o terreno && ./terreno
```

```text saída
triângulos: 20000
sem índices: 60000 vértices, 1875 KB
com índices: 10201 vértices, 435 KB
```

O ganho vai além da memória. A GPU guarda o resultado dos últimos vértices calculados. Se o mesmo índice aparece logo depois, ela reaproveita em vez de rodar o vertex shader de novo.

Índices de 16 bits alcançam 65.536 vértices. Malhas maiores usam `uint32_t`, com o dobro do espaço, ou são divididas.

## Por que um cubo tem 24 vértices

Um cubo tem 8 cantos. Na placa ele costuma ter **24**. O canto de cima pertence a três faces, e cada face aponta para um lado. Como a normal faz parte do vértice, o mesmo canto precisa existir três vezes, com três normais diferentes.

Regra: dois cantos só podem ser o mesmo vértice se **tudo** neles for igual. Posição igual com normal ou imagem diferente são vértices diferentes. É por isso que um modelo com 1.000 pontos no programa de modelagem pode chegar ao jogo com 1.400.

## Frente e verso

A ordem dos três índices tem significado. Vistos da câmera no sentido **anti-horário**, o triângulo está de frente. Em um objeto fechado, os de costas estão sempre escondidos atrás dos de frente, então a placa pode jogá-los fora antes de pintar. Isso se chama *backface culling*.

Como ela sabe? Pelo sinal de uma conta, o [produto vetorial](/conceitos/produto-escalar-e-produto-vetorial) de dois lados:

```cpp frente.cpp
#include <print>

struct P { float x, y; };                                 // já na tela, com y para cima

const char* lado(P a, P b, P c) {
  float dobro = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  return dobro > 0 ? "frente" : dobro < 0 ? "verso: descartado" : "de perfil: some";
}

int main() {
  P a{0, 0}, b{4, 0}, c{2, 3}, m{2, 0};
  std::println("a b c: {}", lado(a, b, c));
  std::println("a c b: {}", lado(a, c, b));
  std::println("b c a: {}", lado(b, c, a));               // rodar a lista não muda o sentido
  std::println("a m b: {}", lado(a, m, b));
}
```

```bash
g++ -std=c++23 -Wall -Wextra frente.cpp -o frente && ./frente
```

```text saída
a b c: frente
a c b: verso: descartado
b c a: frente
a m b: de perfil: some
```

Trocar dois índices vira o triângulo. Rodar os três de lugar, não. Se um modelo aparece do avesso, mostrando o lado de dentro, a ordem veio ao contrário do que a engine espera.

Folhas, panos e vidros têm os dois lados à mostra. Para eles, desliga-se o descarte.

| Problema na tela | Causa provável |
| --- | --- |
| Buracos no modelo | Alguns triângulos com a ordem trocada |
| Vejo o lado de dentro | Ordem invertida em tudo, ou escala negativa |
| Cubo com luz estranha nos cantos | Normais compartilhadas entre as faces |
| Espinhos cruzando a tela | Índice apontando para fora da lista |

> [!nao] Tiras de triângulos
>
> Você vai ler sobre *triangle strips*, em que cada vértice novo forma um triângulo com os dois anteriores. Economiza índices e complica a geração da malha. A lista comum, com três índices por triângulo, é o formato mais usado hoje.

> [!atencao] Escala negativa
>
> Espelhar um objeto com escala -1 em um eixo inverte o sentido de **todos** os triângulos, e ele some ou aparece do avesso. Ou a engine percebe e troca a regra naquele desenho, ou o modelo precisa vir espelhado do programa de modelagem.
