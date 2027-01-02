> [!definicao]
>
> As **coordenadas baricêntricas** de um ponto são **três pesos**, um para cada canto do triângulo, que somam 1. Elas dizem quanto de cada canto é preciso misturar para chegar naquele ponto. Com isso se responde "está dentro?" e, de graça, "que cor, que altura, que textura há aqui?".

> [!analogia] A bandeja de três garçons
>
> Três garçons seguram uma bandeja triangular, um em cada canto. Ponha o bolo **bem no meio**: cada um carrega um terço. Empurre o bolo para perto de um deles: esse sofre, e os outros quase não sentem. Encoste o bolo em um canto, e um garçom só carrega tudo. Os pesos que cada um sente são as coordenadas.

```animacao
bandeja-de-tres-garcons-cpp
```

## Na mão

Cantos A (0, 0), B (10, 0) e C (0, 10). O ponto é P (2, 3).

O peso de um canto é a **área** do triângulo formado pelo ponto e pelos outros dois, dividida pela área total. Área total: 10 × 10 ÷ 2 = **50**.

- Peso de B: triângulo A, P, C. Base 10, altura 2, área 10. 10 ÷ 50 = **0,2**
- Peso de C: triângulo A, B, P. Base 10, altura 3, área 15. 15 ÷ 50 = **0,3**
- Peso de A: o que falta para 1. 1 − 0,2 − 0,3 = **0,5**

Confira: 0,5 × (0, 0) + 0,2 × (10, 0) + 0,3 × (0, 10) = (2, 3). Voltamos ao ponto.

Com P em (8, 8): B dá 0,8, C dá 0,8 e A dá **-0,6**. Um peso negativo: está **fora**, do lado oposto ao canto A.

## Em C++

A área com sinal vem do [produto vetorial em 2D](/conceitos/produto-escalar-e-produto-vetorial). Este programa pinta um triângulo no terminal, letra por letra, com a letra do canto que pesa mais:

```cpp triangulo.cpp
#include <cmath>
#include <print>

struct V2 { float x, y; };
struct Pesos {
  float a, b, c;
  bool dentro() const { return a >= 0 && b >= 0 && c >= 0; }
};

float vetorial(V2 o, V2 p, V2 q) { return (p.x - o.x) * (q.y - o.y) - (p.y - o.y) * (q.x - o.x); }

Pesos pesos(V2 a, V2 b, V2 c, V2 p) {
  float total = vetorial(a, b, c);                 // o dobro da área; o dobro some na divisão
  float pb = vetorial(a, p, c) / total;
  float pc = vetorial(a, b, p) / total;
  return {1 - pb - pc, pb, pc};
}

int main() {
  for (V2 p : {V2{2, 3}, V2{8, 8}, V2{10, 0}}) {
    Pesos w = pesos({0, 0}, {10, 0}, {0, 10}, p);
    std::println("({:>2}, {}): A {:>4.1f}  B {:>4.1f}  C {:>4.1f}  {}", p.x, p.y, w.a, w.b, w.c,
                 w.dentro() ? "dentro" : "fora");
  }
  const V2 a{20, 0}, b{2, 11}, c{46, 11};
  for (int y = 0; y <= 11; ++y) {
    for (int x = 0; x <= 46; ++x) {
      Pesos w = pesos(a, b, c, {float(x), float(y)});
      char letra = w.a >= w.b && w.a >= w.c ? 'A' : w.b >= w.c ? 'b' : '.';
      std::print("{}", w.dentro() ? letra : ' ');
    }
    std::println("");
  }
}
```

```bash
g++ -std=c++23 triangulo.cpp -o triangulo && ./triangulo
```

```text saída
( 2, 3): A  0.5  B  0.2  C  0.3  dentro
( 8, 8): A -0.6  B  0.8  C  0.8  fora
(10, 0): A  0.0  B  1.0  C  0.0  dentro
                    A                          
                   AAAA                        
                 AAAAAAAA                      
                AAAAAAAAAAAA                   
              AAAAAAAAAAAAAAAA                 
            AAAAAAAAAAAAAAAAAAAA               
           bbbbAAAAAAAAAAAAAAAA....            
         bbbbbbbbbbbbAAAA............          
       bbbbbbbbbbbbbbbb................        
      bbbbbbbbbbbbbbbbbb..................     
    bbbbbbbbbbbbbbbbbbbb....................   
  b b  b bb bb bb bbbb bb. .... .......... ....
```

Cada canto domina o seu pedaço, e as três regiões se encontram no centro, onde os pesos são iguais. A última linha saiu falhada: aqueles pontos estão exatamente em cima da aresta, e o arredondamento jogou alguns para fora. Guarde essa imagem para o aviso do fim do artigo.

Troque a letra por uma mistura de três cores e você fez, em miniatura, o que a placa de vídeo faz: percorrer os pontos, ver quem está dentro e misturar. O assunto segue em [Rasterização](/conceitos/rasterizacao-do-triangulo-ao-pixel).

## A altura do chão

Um terreno 3D é feito de triângulos. Os cantos têm altura; o meio, não. Em que altura ficam os pés do Faísca?

```cpp terreno.cpp
#include <print>

struct Pesos { float a, b, c; };
float misturar(Pesos w, float a, float b, float c) { return w.a * a + w.b * b + w.c * c; }

int main() {
  const Pesos w{0.5f, 0.2f, 0.3f};                         // os pesos calculados à mão
  float altura = misturar(w, 1, 2, 6);                     // cantos com 1, 2 e 6 metros
  std::println("o chão aqui tem {:.1f} m de altura", altura);
}
```

```bash
g++ -std=c++23 terreno.cpp -o terreno && ./terreno
```

```text saída
o chão aqui tem 2.7 m de altura
```

0,5 × 1 + 0,2 × 2 + 0,3 × 6 = 0,5 + 0,4 + 1,8 = 2,7. O herói sobe e desce sem degraus ao atravessar o triângulo, e na beirada o valor é igual ao do vizinho, porque os dois dividem os mesmos cantos.

| O que está nos cantos | O que os pesos dão |
| --- | --- |
| Cor | O degradê |
| Altura | O chão sem degraus |
| Posição na textura | Que pedaço da imagem pintar |
| Normal | Luz macia em um modelo de poucos lados |

## Só quero saber se está dentro

Para um botão triangular, ou para saber se o clique caiu em uma região, não é preciso dividir: olhe só os **sinais** dos três produtos. Se os três têm o mesmo sinal, está dentro. A raylib faz isso em `CheckCollisionPointTriangle`.

> [!nao] Triângulo achatado
>
> Se os três cantos estão em linha, a área total é zero, e a divisão dá infinito ou `nan`. Confira `std::abs(total) < 1e-6f` antes, ou elimine esses triângulos quando o modelo for importado.

> [!atencao] A fresta entre dois triângulos
>
> Um ponto em cima da aresta pode ser recusado pelos dois vizinhos, por arredondamento, e o herói cai por uma rachadura invisível. Aceite pesos um pouquinho negativos, como -0,0001, quando a pergunta for sobre o chão.
