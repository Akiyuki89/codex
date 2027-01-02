> [!definicao]
>
> O **pipeline gráfico** é a linha de etapas por onde passa tudo que é desenhado. Entra uma lista de pontos no espaço e sai uma imagem. Algumas etapas são **programas seus**, os shaders. Outras são feitas por circuitos da placa, e você só ajusta as opções.

> [!analogia] O lava-rápido
>
> O carro entra por uma ponta: molha, ensaboa, escova, enxágua, seca. A ordem é sempre essa. Enquanto um carro é enxaguado, **outro já está na escova**. Você escolhe o sabão e a força do jato. O que não dá é pedir para secar antes de molhar.

```animacao
lava-rapido-cpp
```

## As etapas

| Etapa | Recebe | Entrega | Quem faz |
| --- | --- | --- | --- |
| Entrada | Listas na memória | Vértices | Configuração |
| **Vertex shader** | Um vértice | Onde ele cai na tela | **Você programa** |
| Montagem | Vértices | Triângulos | Configuração |
| Recorte | Triângulos | Só o que cabe na câmera | Circuito |
| Rasterização | Triângulos | Pontos cobertos (fragmentos) | Circuito |
| **Fragment shader** | Um fragmento | Uma cor | **Você programa** |
| Testes e mistura | Cor e profundidade | O que fica na imagem | Configuração |

**Fragmento** é um candidato a ponto da tela: um triângulo disse "este ponto é meu, com esta cor". Se outro estiver na frente, ele é descartado.

Existem etapas opcionais no meio (tesselação, geometry e mesh shaders) que criam ou dividem triângulos. Um primeiro motor passa bem sem elas.

## Um triângulo, etapa por etapa

Vamos levar um triângulo do mundo até a tela, imprimindo o que cada etapa deixa. A câmera está na origem, olhando para o z negativo:

```cpp pipeline.cpp
#include <algorithm>
#include <array>
#include <print>
#include <string>

struct Vertice { float x, y, z, tom; };
struct Saida { float x, y, z, w, tom; };                 // o que o vertex shader entrega

constexpr int L = 56, A = 16;                            // tamanho da "tela"
constexpr float proporcao = float(L) / (A * 2);          // a letra é duas vezes mais alta que larga

Saida vertexShader(const Vertice& v) {
  constexpr float perto = 1, longe = 10;
  return {v.x / proporcao, v.y,
          -(longe + perto) / (longe - perto) * v.z - 2 * longe * perto / (longe - perto),
          -v.z, v.tom};                                  // w guarda a distância
}

char fragmentShader(float tom) { return " .:-=+*#%@"[std::clamp(int(tom * 9 + 0.5f), 0, 9)]; }

int main() {
  const std::array<Vertice, 3> entrada{{{-2, -1, -2, 0.1f}, {2, -1, -2, 1.0f}, {0, 2, -4, 0.5f}}};
  std::array<Saida, 3> s;

  for (int i = 0; i < 3; ++i) {
    s[i] = vertexShader(entrada[i]);
    std::print("vértice {}: mundo ({:>2}, {:>2}, {:>2}) -> recorte ({:>5.2f}, {:>5.2f}, {:>5.2f}, w {})", i, entrada[i].x,
               entrada[i].y, entrada[i].z, s[i].x, s[i].y, s[i].z, s[i].w);
    s[i].x /= s[i].w; s[i].y /= s[i].w; s[i].z /= s[i].w;             // divisão por w: o longe encolhe
    float tx = (s[i].x + 1) / 2 * L, ty = (1 - s[i].y) / 2 * A;       // viewport: de -1..1 para a tela
    std::println(" -> tela ({:>4.1f}, {:>4.1f})", tx, ty);
    s[i].x = tx; s[i].y = ty;
  }

  auto lado = [](const Saida& a, const Saida& b, float x, float y) { return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x); };
  const float area = lado(s[0], s[1], s[2].x, s[2].y);
  int fragmentos = 0;
  for (int j = 0; j < A; ++j) {
    std::string linha;
    for (int i = 0; i < L; ++i) {
      float x = i + 0.5f, y = j + 0.5f;                               // o centro do ponto
      float a = lado(s[1], s[2], x, y) / area, b = lado(s[2], s[0], x, y) / area, c = lado(s[0], s[1], x, y) / area;
      bool dentro = a >= 0 && b >= 0 && c >= 0;
      fragmentos += dentro;
      linha += dentro ? fragmentShader(a * s[0].tom + b * s[1].tom + c * s[2].tom) : ' ';
    }
    std::println("{}", linha);
  }
  std::println("3 vértices viraram {} fragmentos", fragmentos);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra pipeline.cpp -o pipeline && ./pipeline
```

```text saída
vértice 0: mundo (-2, -1, -2) -> recorte (-1.14, -1.00,  0.22, w 2) -> tela (12.0, 12.0)
vértice 1: mundo ( 2, -1, -2) -> recorte ( 1.14, -1.00,  0.22, w 2) -> tela (44.0, 12.0)
vértice 2: mundo ( 0,  2, -4) -> recorte ( 0.00,  2.00,  2.67, w 4) -> tela (28.0,  4.0)
                                                        
                                                        
                                                        
                                                        
                           =+                           
                         ===+++                         
                       ====++++**                       
                     --====++++****                     
                   ----====++++****##                   
                 ::----====++++****####                 
               ::::----====++++***####%%%               
             .::::----====++++****####%%%%@             
                                                        
                                                        
                                                        
                                                        
3 vértices viraram 128 fragmentos
```

Acompanhe o terceiro vértice. No mundo ele está a 2 de altura, o dobro dos outros em relação ao centro. Como está duas vezes mais longe, a **divisão por w** o trouxe para a mesma altura relativa. Foi essa divisão que criou a perspectiva. A conta está em [Câmera e projeção](/conceitos/camera-e-projecao-em-jogos).

E olhe a última linha: o vertex shader rodou **3** vezes e o fragment shader, 128. Em uma tela de verdade são milhões. Uma conta que pode ser feita por vértice sai muito mais barata do que por fragmento.

## Estado: as opções da máquina

Antes de mandar desenhar, você regula as etapas fixas:

| Opção | Pergunta que responde |
| --- | --- |
| Teste de profundidade | Quem está na frente ganha? |
| Descarte de faces | Ignoro triângulos vistos de costas? |
| Mistura | A cor nova cobre a velha ou se soma a ela? |
| Viewport | Em que pedaço da tela desenho? |

Essas opções ficam **ligadas** até alguém mudar. Um objeto transparente que liga a mistura e não desliga estraga tudo que vem depois. As APIs mais novas juntam opções e shaders em um objeto só, o *pipeline state*, criado antes: troca-se o conjunto inteiro de uma vez.

## Onde o tempo vai

- **Muitos vértices:** modelos detalhados demais para o tamanho que têm na tela. Veja [LOD](/conceitos/culling-e-nivel-de-detalhe-lod).
- **Muitos fragmentos:** tela grande, shader pesado ou várias camadas no mesmo ponto.
- **Muitas trocas:** milhares de pedidos pequenos. Veja [Draw calls](/conceitos/draw-calls-lotes-e-instancing).

Um teste rápido: diminua a resolução pela metade. Se o jogo acelerou muito, o peso estava nos fragmentos.

> [!atencao] A tela preta
>
> Quando nada aparece, o defeito pode estar em qualquer etapa, e nenhuma reclama. Siga a ordem: os vértices chegaram? A posição caiu entre -1 e 1? O triângulo está de costas? O teste de profundidade recusou? A cor saiu preta mesmo? Uma ferramenta que mostra cada etapa, como o [RenderDoc](/conceitos/depurar-com-renderdoc-em-jogos), responde isso em minutos.
