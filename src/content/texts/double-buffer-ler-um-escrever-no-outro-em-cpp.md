> [!definicao]
>
> **Double Buffer** é manter **duas** cópias de um estado: uma que todos **leem** e outra em que todos **escrevem**. Terminado o passo, as duas trocam de papel. Assim, ninguém enxerga o mundo no meio da mudança.

> [!analogia] O quadro de avisos de duas faces
>
> Na porta da oficina há um quadro que **gira**. De um lado, os avisos de hoje. Seu Tião escreve os de amanhã **nas costas**, com calma, apagando e corrigindo. Quem passa na rua vê sempre um quadro inteiro. À meia-noite, ele gira. Se escrevesse na frente, alguém leria "a oficina estará fecha".

```animacao
quadro-de-duas-faces-cpp
```

## O problema da ordem

Fogo em um corredor de madeira. A regra: uma casa pega fogo se a vizinha da esquerda **estava** queimando. Em um passo, o fogo deveria andar uma casa:

```cpp fogo.cpp
#include <print>
#include <string>

std::string comUmSo(std::string s) {
  for (std::size_t i = 1; i < s.size(); ++i)
    if (s[i - 1] == '*') s[i] = '*';                 // lê o que acabou de escrever
  return s;
}

std::string comDois(const std::string& atual) {
  std::string proximo = atual;
  for (std::size_t i = 1; i < atual.size(); ++i)
    if (atual[i - 1] == '*') proximo[i] = '*';       // lê um, escreve no outro
  return proximo;
}

int main() {
  std::string madeira = "*.........";
  std::println("antes:            {}", madeira);
  std::println("um passo, com um:   {}", comUmSo(madeira));
  std::println("um passo, com dois: {}", comDois(madeira));
}
```

```bash
g++ -std=c++23 -Wall -Wextra fogo.cpp -o fogo && ./fogo
```

```text saída
antes:            *.........
um passo, com um:   **********
um passo, com dois: **........
```

Com uma cópia só, o corredor inteiro queimou em um passo: cada casa leu uma vizinha **já atualizada**. Se o laço fosse da direita para a esquerda, daria outro resultado. Com duas, a ordem não importa.

O mesmo defeito aparece com inimigos. Se o inimigo 1 anda e o 2 decide olhando a posição **nova** do 1, a formação se deforma, e quem está no começo da lista leva vantagem.

## Trocar sem copiar

Com dois vetores, `std::swap` troca só os endereços. Um milhão de casas trocam de papel tão depressa quanto dez:

```cpp vida.cpp
#include <print>
#include <utility>
#include <vector>

class Mundo {
 public:
  Mundo(int l, int a) : l_(l), a_(a), atual_(l * a, 0), proximo_(l * a, 0) {}
  void acender(int x, int y) { atual_[y * l_ + x] = 1; }

  void passo() {                                        // o Jogo da Vida
    for (int y = 0; y < a_; ++y)
      for (int x = 0; x < l_; ++x) {
        int n = vizinhos(x, y);
        bool viva = atual_[y * l_ + x];
        proximo_[y * l_ + x] = n == 3 || (viva && n == 2);
      }
    std::swap(atual_, proximo_);                        // gira o quadro
  }

  void mostrar() const {
    for (int y = 0; y < a_; ++y) {
      for (int x = 0; x < l_; ++x) std::print("{}", atual_[y * l_ + x] ? '#' : '.');
      std::println("");
    }
  }

 private:
  int vizinhos(int x, int y) const {
    int n = 0;
    for (int dy = -1; dy <= 1; ++dy)
      for (int dx = -1; dx <= 1; ++dx)
        if (dx || dy) n += atual_[(y + dy + a_) % a_ * l_ + (x + dx + l_) % l_];
    return n;
  }
  int l_, a_;
  std::vector<unsigned char> atual_, proximo_;
};

int main() {
  Mundo m(8, 6);                                        // um planador, que anda na diagonal
  for (auto [x, y] : {std::pair{1, 0}, {2, 1}, {0, 2}, {1, 2}, {2, 2}}) m.acender(x, y);
  m.mostrar();
  for (int i = 0; i < 8; ++i) m.passo();
  std::println("oito passos depois:");
  m.mostrar();
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra vida.cpp -o vida && ./vida
```

```text saída
.#......
..#.....
###.....
........
........
........
oito passos depois:
........
........
...#....
....#...
..###...
........
```

O desenho se moveu inteiro, duas casas na diagonal, sem se deformar. Com um vetor só, ele viraria um borrão no primeiro passo.

O `proximo_` ainda guarda o passo retrasado quando recebe as escritas. Por isso **toda** casa precisa ser escrita. Se a regra só escreve em algumas, copie o atual para o próximo antes.

## Onde já existe

| Lugar | Os dois |
| --- | --- |
| [Tela](/conceitos/o-laco-do-jogo-na-pratica) | A imagem mostrada e a que está sendo pintada. `EndDrawing` troca |
| [Duas threads](/conceitos/a-thread-do-jogo-e-a-thread-de-desenho) | O quadro em cálculo e o quadro em desenho |
| [Simulação em paralelo](/conceitos/semaforos-latch-e-barrier-em-cpp) | Todos leem o passo anterior sem trava |
| [Som](/conceitos/audio-sem-falhas-a-thread-de-som) | O pedaço que toca e o que está sendo misturado |

## O preço

Duas cópias ocupam o dobro. Para mil inimigos, não é nada; para um mapa enorme, duplique só os campos que os **outros leem**, como posição e estado. O nome de cada um não precisa de duas versões.

E há um atraso: cada um reage ao que os outros faziam no passo anterior. Em jogos, a 60 passos por segundo, ninguém nota.

> [!atencao] Apontar para o lado errado
>
> Depois da troca, uma referência guardada para "o atual" continua presa ao mesmo vetor, que agora é o próximo. Não guarde referências de um passo para o outro: peça o atual de novo.
