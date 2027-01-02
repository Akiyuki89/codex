> [!definicao]
>
> O **tamanho** de um vetor diz quão longo é o caminho. **Normalizar** é encolher ou esticar o vetor até o tamanho ficar **1**, sem mudar para onde ele aponta. O que sobra é a direção pura.

> [!analogia] A bússola e a trena
>
> A **trena** diz quanto falta: 12 metros. A **bússola** diz para que lado: nordeste. A agulha da bússola tem sempre o mesmo comprimento, esteja o acampamento perto ou longe. Um vetor qualquer traz as duas informações misturadas. Normalizar é ficar só com a agulha.

```animacao
bussola-e-trena-cpp
```

## Na mão

O caminho até a bateria é (4, 3). Pelo [teorema de Pitágoras](/conceitos/teorema-de-pitagoras), o tamanho é:

√(4² + 3²) = √(16 + 9) = √25 = **5**

Dividindo cada número por 5: (4 ÷ 5, 3 ÷ 5) = **(0,8, 0,6)**. Confira: 0,8² + 0,6² = 0,64 + 0,36 = 1. A direção é a mesma, e agora tem tamanho 1.

Para andar 60 pontos por segundo naquela direção: (0,8 × 60, 0,6 × 60) = (48, 36). O tamanho disso é 60, como queríamos.

## O aspirador que persegue

Sem normalizar, o inimigo anda depressa quando está longe e devagar quando está perto. Com a direção pura, a rapidez é sempre a mesma:

```cpp persegue.cpp
#include <cmath>
#include <print>

struct V2 {
  float x = 0, y = 0;
  friend V2 operator+(V2 a, V2 b) { return {a.x + b.x, a.y + b.y}; }
  friend V2 operator-(V2 a, V2 b) { return {a.x - b.x, a.y - b.y}; }
  friend V2 operator*(V2 a, float n) { return {a.x * n, a.y * n}; }
};

float tamanho(V2 v) { return std::hypot(v.x, v.y); }

V2 normalizar(V2 v) {
  float t = tamanho(v);
  return t > 0 ? v * (1 / t) : V2{};          // parado continua parado
}

// Anda até o alvo sem passar dele.
V2 irAte(V2 eu, V2 alvo, float passo) {
  V2 falta = alvo - eu;
  float d = tamanho(falta);
  return d <= passo ? alvo : eu + falta * (passo / d);
}

int main() {
  V2 d = normalizar({4, 3});
  std::println("direção ({:.1f}, {:.1f}), tamanho {:.1f}", d.x, d.y, tamanho(d));

  V2 aspirador{0, 0};
  const V2 faisca{40, 30};                     // a 50 de distância
  for (int q = 1; q <= 6; ++q) {
    aspirador = irAte(aspirador, faisca, 12);  // 12 pontos por passo
    std::println("passo {}: ({:>4.1f}, {:>4.1f}), faltam {:.1f}", q, aspirador.x, aspirador.y,
                 tamanho(faisca - aspirador));
  }
}
```

```bash
g++ -std=c++23 persegue.cpp -o persegue && ./persegue
```

```text saída
direção (0.8, 0.6), tamanho 1.0
passo 1: ( 9.6,  7.2), faltam 38.0
passo 2: (19.2, 14.4), faltam 26.0
passo 3: (28.8, 21.6), faltam 14.0
passo 4: (38.4, 28.8), faltam 2.0
passo 5: (40.0, 30.0), faltam 0.0
passo 6: (40.0, 30.0), faltam 0.0
```

Veja o quinto passo: faltavam 2, e o passo é de 12. Sem a conferência `d <= passo`, ele passaria 10 do alvo, voltaria 12 no seguinte e **tremeria** em cima do Faísca para sempre.

## Comparar sem a raiz

"O Faísca está a menos de 100 do aspirador?" não pede a distância exata. Comparar quadrados dá a mesma resposta: se a distância é menor que 100, o quadrado dela é menor que 10.000.

```cpp
float tamanho2(V2 v) { return v.x * v.x + v.y * v.y; }      // sem raiz

if (tamanho2(faisca - aspirador) < 100 * 100) perseguir();
```

Uma raiz não pesa. Dez mil por quadro começam a aparecer. Use os quadrados quando for **comparar** (quem está mais perto, quem entrou no alcance) e a raiz quando precisar do **número** (mostrar "12 m" na tela).

| Quero | Uso |
| --- | --- |
| Saber se está no alcance | `tamanho2` contra o alcance ao quadrado |
| Achar o mais próximo | O menor `tamanho2` |
| Mostrar a distância | `tamanho` |
| Andar com rapidez fixa | `normalizar` ou `irAte` |

Em três dimensões nada muda: entra o z² na soma, e `std::hypot` aceita três números.

## O vetor que não aponta para lugar nenhum

Se o aspirador está **exatamente** em cima do Faísca, o caminho é (0, 0). Dividir por zero em `float` não derruba o programa: produz `nan`, "não é um número". A posição vira `nan`, tudo que toca nela vira `nan`, e o inimigo some da tela sem nenhum aviso. Daí o `t > 0` em `normalizar`.

> [!nao] Vizinho de bairro
>
> Existem outras distâncias. Em uma grade sem diagonais conta-se |x| + |y|, a distância "de quarteirão". Ela é a usada na [busca de caminho](/conceitos/busca-de-caminho-em-jogos).

> [!atencao] Normalizar a entrada do direcional
>
> Normalizar sempre o direcional do controle faz um toque leve virar corrida. Encolha só se o tamanho **passar de 1**, como fizemos em [Mover com delta time](/conceitos/mover-com-delta-time).
