> [!definicao]
>
> São duas formas de organizar a conta da luz. No **forward**, o shader de cada objeto calcula a cor final na hora. No **deferred** (adiado), a primeira passada só **anota** as propriedades de cada ponto em várias imagens, o **G-buffer**. Depois, uma segunda passada lê as anotações e calcula a luz.

> [!analogia] As medidas da costureira
>
> Chega uma família para fazer roupa. Uma costureira atende o pai do começo ao fim: mede, corta, costura, chama o próximo. Outra **tira todas as medidas primeiro**, anota em uma ficha e libera a família. Depois costura olhando as fichas. Se o filho desistiu, ela nem cortou o pano dele.

```animacao
medidas-da-costureira-cpp
```

## O desperdício

Uma parede é pintada com vinte luzes. Em seguida, um armário é pintado **na frente dela**. Todo o cálculo das vinte luzes naqueles pontos foi para o lixo. Pintar duas vezes o mesmo lugar se chama *overdraw*.

O deferred evita isso porque a luz só é calculada no fim, quando já se sabe quem ganhou cada ponto.

## Contando as contas

Uma tela de 160 × 90, 40 objetos em posições sorteadas e luzes de alcance limitado. O programa conta quantas vezes a conta de luz é feita em cada método:

```cpp conta.cpp
#include <print>
#include <vector>

struct Sorteio {                                            // sempre a mesma sequência
  unsigned s = 12345;
  int ate(int n) { s = s * 1664525u + 1013904223u; return int((s >> 16) % unsigned(n)); }
};
struct Caixa { int x, y, l, a, z; };
struct Luz { int x, y, raio; };

constexpr int L = 160, A = 90, Bloco = 10;

bool alcanca(const Luz& l, int x, int y) { return (x - l.x) * (x - l.x) + (y - l.y) * (y - l.y) <= l.raio * l.raio; }

bool tocaBloco(const Luz& l, int bx, int by) {              // o ponto do bloco mais perto da luz
  auto prende = [](int v, int a, int b) { return v < a ? a : v > b ? b : v; };
  return alcanca(l, prende(l.x, bx, bx + Bloco - 1), prende(l.y, by, by + Bloco - 1));
}

void contar(int quantasLuzes) {
  Sorteio r;
  std::vector<Caixa> caixas{{0, 0, L, A, 1000}};            // o fundo
  for (int i = 0; i < 40; ++i) caixas.push_back({r.ate(140), r.ate(75), 15 + r.ate(40), 15 + r.ate(30), r.ate(900)});
  std::vector<Luz> luzes;
  for (int i = 0; i < quantasLuzes; ++i) luzes.push_back({r.ate(L), r.ate(A), 12});

  std::vector<int> z(L * A, 1 << 30);
  long fragmentos = 0;
  for (const Caixa& c : caixas)
    for (int y = c.y; y < std::min(A, c.y + c.a); ++y)
      for (int x = c.x; x < std::min(L, c.x + c.l); ++x)
        if (c.z < z[y * L + x]) { z[y * L + x] = c.z; ++fragmentos; }   // passou no teste: foi pintado

  long adiado = 0, blocos = 0;
  for (int by = 0; by < A; by += Bloco)
    for (int bx = 0; bx < L; bx += Bloco) {
      int noBloco = 0;
      for (const Luz& l : luzes) noBloco += tocaBloco(l, bx, by);
      blocos += long(noBloco) * Bloco * Bloco;
    }
  for (const Luz& l : luzes)
    for (int y = 0; y < A; ++y)
      for (int x = 0; x < L; ++x) adiado += alcanca(l, x, y);

  std::println("luzes: {:>3} | forward {:>8} | deferred {:>7} | forward+ {:>7}", quantasLuzes, fragmentos * quantasLuzes, adiado,
               blocos * fragmentos / (L * A));
}

int main() { for (int n : {1, 20, 200}) contar(n); }
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra conta.cpp -o conta && ./conta
```

```text saída
luzes:   1 | forward    33839 | deferred     441 | forward+    2114
luzes:  20 | forward   676780 | deferred    8018 | forward+   39948
luzes: 200 | forward  6767800 | deferred   80881 | forward+  405363
```

O forward ingênuo testa todas as luzes em todos os pontos pintados, inclusive nos que foram cobertos. Com duzentas, passa de seis milhões. O deferred só calcula onde a luz alcança e só para quem ficou visível.

A coluna **forward+** fica no meio, umas dezesseis vezes abaixo da primeira. O método divide a tela em blocos e descobre antes, com um [compute shader](/conceitos/compute-shaders-em-jogos), quais luzes tocam cada um. Depois pinta como no forward, com a lista curta.

## O que vai no G-buffer

| Imagem | Conteúdo | Bytes por ponto |
| --- | --- | --- |
| 1 | Cor e oclusão | 4 |
| 2 | Normal | 4 |
| 3 | Rugosidade, metal, tipo de material | 4 |
| Profundidade | Distância, de onde sai a posição | 4 |

Em 1920 × 1080 são 16 bytes vezes dois milhões de pontos: uns **32 MB**, escritos e lidos a cada quadro. Em 4K, quatro vezes isso. Esse vaivém pesa, sobretudo em celulares.

## Comparando

| | Forward | Deferred | Forward+ |
| --- | --- | --- | --- |
| Muitas luzes | Ruim | Bom | Bom |
| Transparência | Natural | Precisa de uma passada à parte, em forward | Natural |
| MSAA | Funciona | Caro e complicado | Funciona |
| Memória | Pouca | Muita | Média |
| Materiais muito diferentes | Um shader para cada | Todos têm de caber na mesma ficha | Um shader para cada |

Há um bônus no deferred: com normais e profundidade prontas, ficam à mão a [oclusão de ambiente](/conceitos/oclusao-de-ambiente-e-luz-global) e os reflexos em espaço de tela.

## Qual usar

- Poucas luzes, celular, realidade virtual ou visual de desenho: **forward**.
- Cena fechada com muitas lâmpadas: **deferred** ou **forward+**.
- Primeiro motor: forward, com até umas oito luzes por objeto. Troque quando a conta apertar.

A Unreal usa deferred por padrão no computador e oferece forward. Quase toda engine tem os dois, e a troca é uma opção do projeto.

> [!nao] Passada de profundidade
>
> O forward tem um remédio barato para o desperdício: desenhar antes a cena inteira **só com profundidade**. Na segunda vez, apenas o fragmento vencedor de cada ponto passa no teste, e a luz é calculada uma vez.

> [!atencao] Comparar sem medir na sua cena
>
> Os números acima são de contas de luz, e não de tempo. O deferred paga um preço fixo pelas imagens, mesmo com uma lâmpada só. Meça com a sua fase e no aparelho mais fraco que você quer atender.
