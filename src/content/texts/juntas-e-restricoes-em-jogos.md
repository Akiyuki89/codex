> [!definicao]
>
> Uma **restrição** é uma regra que a simulação precisa obedecer, como "estes dois pontos ficam a 1 metro um do outro". Uma **junta** é uma restrição entre dois corpos com nome e uso próprios: dobradiça, trilho, corda, solda.

> [!analogia] A coleira do cachorro
>
> Na praça, o cachorro corre para onde quer. Cheira a árvore, gira, volta. A coleira não o empurra para lado nenhum **enquanto está frouxa**. No instante em que o passeio chega ao comprimento dela, esticou: dali ele não passa, mas ainda pode andar em roda. A coleira tira uma liberdade e deixa as outras.

```animacao
coleira-do-cachorro-cpp
```

## O cardápio

Em 2D, um corpo solto tem três liberdades: andar no x, andar no y e girar. Cada junta tira algumas.

| Junta | Nome comum em inglês | O que sobra | Exemplo |
| --- | --- | --- | --- |
| Dobradiça | *revolute*, *hinge* | Girar | Porta, roda, cotovelo |
| Trilho | *prismatic*, *slider* | Correr em uma linha | Elevador, gaveta |
| Distância | *distance* | Tudo, a uma distância certa | Barra rígida, corda |
| Solda | *weld*, *fixed* | Nada | Peças que quebram depois |
| Roda | *wheel* | Girar e balançar na mola | Carro |

## A conta da distância

Dois pontos deveriam estar a 1 metro e estão a 1,2. Sobram 20 centímetros. Cada um anda **metade** na direção do outro, e pronto. Se um deles está preso na parede, o outro anda tudo. É a mesma divisão por massa inversa da [resposta à colisão](/conceitos/resposta-a-colisao-atrito-e-restituicao).

Uma corda é uma fila dessas regras. Consertar um trecho estica o vizinho, e por isso se dão várias voltas, como no [solver](/conceitos/empilhar-sem-tremer-o-solver-iterativo):

```cpp corda.cpp
#include <cmath>
#include <print>
#include <string>
#include <vector>

struct Ponto { float x, y, xAntes, yAntes, invMassa; };

void manterDistancia(Ponto& a, Ponto& b, float certa) {
  float dx = b.x - a.x, dy = b.y - a.y;
  float d = std::hypot(dx, dy), soma = a.invMassa + b.invMassa;
  if (soma == 0 || d == 0) return;
  float sobra = (d - certa) / (d * soma);
  a.x += dx * sobra * a.invMassa;  a.y += dy * sobra * a.invMassa;
  b.x -= dx * sobra * b.invMassa;  b.y -= dy * sobra * b.invMassa;
}

int main() {
  std::vector<Ponto> corda;
  for (int i = 0; i <= 10; ++i) corda.push_back({i * 0.5f, 0, i * 0.5f, 0, i == 0 ? 0.0f : 1.0f});   // só a ponta é presa
  const float dt = 1.0f / 60;

  std::vector<std::string> mapa(12, std::string(56, ' '));
  for (int q = 0; q <= 72; ++q) {
    if (q % 24 == 0)
      for (const Ponto& p : corda) {
        size_t lin = size_t(std::lround(-p.y * 2)), col = size_t(std::lround(p.x * 5)) + 28;
        if (lin < mapa.size() && col < 56) mapa[lin][col] = char('1' + q / 24);
      }
    for (Ponto& p : corda) {                                 // Verlet
      if (p.invMassa == 0) continue;
      float nx = 2 * p.x - p.xAntes, ny = 2 * p.y - p.yAntes - 10 * dt * dt;
      p.xAntes = p.x;  p.yAntes = p.y;
      p.x = nx;  p.y = ny;
    }
    for (int volta = 0; volta < 30; ++volta)
      for (size_t i = 0; i + 1 < corda.size(); ++i) manterDistancia(corda[i], corda[i + 1], 0.5f);
  }
  for (const auto& l : mapa) std::println("{}", l);
  float total = 0;
  for (size_t i = 0; i + 1 < corda.size(); ++i) total += std::hypot(corda[i + 1].x - corda[i].x, corda[i + 1].y - corda[i].y);
  std::println("comprimento: {:.2f} m (o certo é 5)", total);
}
```

```bash
g++ -std=c++23 -Wall -Wextra corda.cpp -o corda && ./corda
```

```text saída
                            4  1 1  1 1  1 1  1 1  1 1  
                            432 2                       
                            4 3   2  2 2  2 2  2 2  2   
                           4   3                        
                           4    3 3                     
                          4        3                    
                          4          3 3                
                         4                3 3           
                        4                               
                    4 4                                 
                                                        
                                                        
comprimento: 5.01 m (o certo é 5)
```

A corda foi solta deitada (os números 1) e balançou para baixo; cada número é um momento, de 0,4 em 0,4 segundo. Não há nenhuma fórmula de corda no programa: só "fique a meio metro do vizinho", repetido.

## Por que não uma mola?

Dá para ligar dois pontos com uma mola. Para parecer corda ela teria de ser muito dura, e mola dura [explode](/conceitos/integracao-euler-e-verlet). A restrição corrige a posição diretamente e não tem dureza para errar. Use mola quando quiser ver a mola: suspensão, gelatina, cama elástica.

## Limite, motor e quebra

Três ajustes transformam juntas em brinquedos:

- **Limite:** o cotovelo dobra de 0 a 150 graus. Sem ele, o boneco vira um nó.
- **Motor:** a junta tenta manter uma velocidade, com uma força máxima. É a roda do carro, o moinho, o elevador.
- **Quebra:** se o esforço da junta passa de um valor, ela é removida. Uma ponte feita de tábuas soldadas que cai quando o caminhão passa é isto.

Um **ragdoll**, o boneco que desaba, é um corpo para cada osso e uma dobradiça com limite em cada articulação.

> [!nao] Corpos ligados não se batem
>
> Os dois ossos de um cotovelo se sobrepõem. Se colidirem entre si, a junta puxa para um lado, a colisão empurra para o outro, e o braço treme. As bibliotecas desligam a colisão entre corpos ligados; na Box2D, a opção se chama `collideConnected` e vem desligada.

> [!atencao] Corrente com bigorna na ponta
>
> Vinte elos leves segurando um peso enorme esticam como chiclete: o solver não consegue levar o esforço até a ponta. Ponha mais voltas ou subpassos, deixe os elos mais pesados e acrescente uma junta de distância direto do gancho à bigorna, que garante o comprimento máximo.
