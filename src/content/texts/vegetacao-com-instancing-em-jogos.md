> [!definicao]
>
> **Instancing** é pedir à placa de vídeo: "desenhe este modelo dez mil vezes, e aqui está a lista de lugares". O modelo é enviado **uma vez**. Cada cópia, chamada **instância**, traz só o que muda nela: posição, giro, tamanho e cor.

> [!analogia] O exército de soldadinhos
>
> Seu Tião tem **um molde** de soldadinho. Dele saem mil, todos iguais. Para a vitrine não parecer uma fila de clones, ele vira um pouco cada um, pinta fardas em três tons e põe alguns sobre uma base mais alta. De longe é um exército com gente diferente. De perto, é sempre o mesmo molde.

```animacao
exercito-de-soldadinhos-cpp
```

## Quanto se poupa

Uma árvore com 3.000 vértices de 32 bytes ocupa 96 KB. Cinco mil delas, cada uma com a própria cópia, dariam 480 MB e cinco mil pedidos de desenho. Com instancing: um modelo de 96 KB, mais 5.000 × 16 bytes, que são 80 KB. E **um** pedido.

A explicação dos pedidos de desenho está em [Draw calls, lotes e instancing](/conceitos/draw-calls-lotes-e-instancing).

## A plantação sai de uma conta

Gravar a posição de cada pé de grama seria outro desperdício. Divida o chão em casas e, para cada uma, **calcule** se há planta e como ela é. A conta usa o endereço da casa, então dá sempre o mesmo resultado:

```cpp plantar.cpp
#include <cmath>
#include <cstdint>
#include <print>
#include <string>
#include <vector>

struct Planta { float x, y, giro, tamanho; };                 // 16 bytes por cópia

std::uint32_t embaralhar(std::uint32_t x, std::uint32_t y, std::uint32_t para) {
  std::uint32_t h = x * 374761393u + y * 668265263u + para * 2246822519u;
  h = (h ^ (h >> 13)) * 1274126177u;
  return h ^ (h >> 16);
}
float fracao(int x, int y, unsigned para) {                   // de 0 até 1, sempre igual para a mesma casa
  return float(embaralhar(unsigned(x), unsigned(y), para) >> 8) / 16777216.0f;
}

// Quanto o lugar é bom para plantas: 1 na beira do lago, 0 na areia. Aqui, uma conta qualquer.
float fertilidade(float x, float y) { return 0.5f + 0.5f * std::sin(x * 0.12f) * std::cos(y * 0.25f); }

std::vector<Planta> plantar(int largura, int altura, float cameraX, float cameraY) {
  std::vector<Planta> r;
  for (int cy = 0; cy < altura; ++cy)
    for (int cx = 0; cx < largura; ++cx) {
      const Planta p{float(cx) + fracao(cx, cy, 1), float(cy) + fracao(cx, cy, 2),
                     fracao(cx, cy, 3) * 6.2832f, 0.8f + 0.4f * fracao(cx, cy, 4)};
      const float longe = std::hypot(p.x - cameraX, p.y - cameraY);
      const float sobra = longe < 15 ? 1 : std::max(0.15f, 1 - (longe - 15) / 30);   // rareia com a distância
      if (fracao(cx, cy, 5) < fertilidade(p.x, p.y) * sobra) r.push_back(p);
    }
  return r;
}

int main() {
  const int largura = 72, altura = 16;
  const auto plantas = plantar(largura, altura, 8, 8);
  std::vector<std::string> mapa(altura, std::string(largura, ' '));
  for (const Planta& p : plantas) mapa[std::size_t(p.y)][std::size_t(p.x)] = p.tamanho > 1 ? 'Y' : 'v';
  for (const auto& l : mapa) std::println("{}", l);
  std::println("{} plantas em {} bytes; a primeira: giro {:.2f}, tamanho {:.2f}", plantas.size(),
               plantas.size() * sizeof(Planta), plantas[0].giro, plantas[0].tamanho);
}
```

```bash
g++ -std=c++23 -Wall -Wextra plantar.cpp -o plantar && ./plantar
```

```text saída
  YvvvYYvvv YvYYvvvvYvY  Y  v  v                       Y v  v       Y   
vYY v Y YYvYvYY vYYv YvY                              Y      Y          
Yv vY vvvYYvYvvvvvYvYYvY                 v        Y               Y     
v  vvvvYvYvvvYYYY v Y   vY    v v                  vv   v Y            v
 vv vYY vvvvv  Yv YvYYY  v  Y    v       v  vv                          
   Yvvv v v vY YY  YY YY            Y vY     v  Y                v     v
 vY    YY Y Y v v v  v Y YYYY   Y    vY  Y                              
vvY  vvvY        YY v v Y Yv Y  Yvv   vv       Y Y Y                    
Y   v        v   YYvY    v v v v YY   v           v                     
Y    Y  v  v     v  v     vY v Yvv   Y Y                                
vv   Y v         v        Yvv     Y v     Y vY Y                        
Yvv                Y v  v Y vYvY       vYYvv   Y                        
 v  v v                v    Yv vY vv  vY                                
Yvv                   v    YvY vY Yv  Y  vv  v                          
 YY Y Y          v          YY  Yv Yv Y v   Y                           
v   Yv   Y   v  v   Y  Y YY  v vv YY   v    v  Y  Y                     
305 plantas em 4880 bytes; a primeira: giro 1.18, tamanho 1.05
```

A câmera está à esquerda. Ali o mato é cerrado onde a terra é boa. Para a direita ele rareia duas vezes: pela fertilidade e pela distância.

Cada casa recebe no máximo uma planta, **deslocada** dentro dela. Sem o deslocamento, as plantas ficariam em filas, como uma horta. Para árvores grandes, que não podem se encostar, prefira [Poisson](/conceitos/distribuir-objetos-com-poisson).

## Desenhar

Com a raylib, a lista vira matrizes e vai em uma chamada. Com a OpenGL, a chamada é `glDrawElementsInstanced`. O trecho abaixo mostra a ideia e precisa de um modelo e de um shader seus:

```cpp
std::vector<Matrix> lugares;                                  // uma por planta
for (const Planta& p : plantas)
  lugares.push_back(MatrixMultiply(MatrixMultiply(MatrixScale(p.tamanho, p.tamanho, p.tamanho),
                                                  MatrixRotateY(p.giro)),
                                   MatrixTranslate(p.x, altura(p.x, p.y), p.y)));
DrawMeshInstanced(capim, materialComShader, lugares.data(), int(lugares.size()));
```

Monte as listas **por pedaço do mundo**, e não uma só para tudo. Assim os pedaços fora da câmera nem são pedidos.

## O vento

Mexer dez mil plantas no processador custaria caro. O vertex shader faz isso na placa de vídeo, na hora de desenhar, por quase nada. O truque é mexer só o que está **alto**, para a raiz ficar presa:

```glsl
float balanco = sin(tempo * 2.0 + lugar.x * 0.5 + lugar.z * 0.3);   // cada lugar em um momento
posicao.x += balanco * 0.15 * altura * altura;                      // altura 0 na raiz, 1 na ponta
```

A posição dentro do seno faz a onda **atravessar** o campo, em vez de todas balançarem juntas.

## De longe, outra coisa

| Distância | O que desenhar |
| --- | --- |
| Perto | Modelo completo, com sombra e vento |
| Meio | Modelo reduzido, sem sombra própria |
| Longe | Um **cartaz** (em inglês, *billboard*): uma foto da árvore em dois triângulos, virada para a câmera |
| Horizonte | Nada: a cor do terreno já sugere a mata |

Grama costuma sumir depois de 40 a 80 metros. O fim do gramado aparece como uma linha se ele acabar de repente, e por isso a densidade cai aos poucos, como no programa.

> [!nao] Folhas e transparência
>
> A folha é um desenho com partes vazias. Não use [mistura](/conceitos/transparencia-e-mistura-em-jogos), que pediria ordenar milhares de plantas. Use o **recorte**: no fragment shader, `if (cor.a < 0.5) discard;`. O pixel existe por inteiro ou não existe.

> [!atencao] Mato demais é pintura demais
>
> O custo da grama raramente são os triângulos. São as camadas: dez folhas, uma na frente da outra, pintam o mesmo pixel dez vezes. Se ficou lento, teste menos plantas mais largas antes de simplificar o modelo.
