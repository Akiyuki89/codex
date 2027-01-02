> [!definicao]
>
> **Dirty Flag** ("marca de sujo") é guardar o resultado de uma conta cara ao lado de um `bool` que diz se ele **ficou velho**. Quem muda um dado só levanta a marca. Quem precisa do resultado confere: se está limpo, usa o guardado; se está sujo, refaz a conta e abaixa a marca.

> [!analogia] A gaveta do caixa
>
> Contar o dinheiro do caixa leva cinco minutos. Dona Lúcia deixou um papel em cima: "**R$ 340, contado**". Se alguém abre a gaveta, **risca o papel**. Ninguém reconta na hora, porque logo vem outro freguês. Quando o dono pergunta quanto há, ela olha o papel: sem risco, responde na hora; riscado, conta uma vez e escreve de novo.

```animacao
gaveta-do-caixa-cpp
```

## No inventário

O peso total da mochila aparece na tela 60 vezes por segundo, e muda de vez em quando:

```cpp mochila.cpp
#include <print>
#include <vector>

class Mochila {
 public:
  void guardar(double peso) { itens_.push_back(peso); sujo_ = true; }        // só marca
  void largarTudo() { itens_.clear(); sujo_ = true; }

  double peso() const {
    if (sujo_) {
      total_ = 0;
      for (double p : itens_) total_ += p;
      sujo_ = false;
      ++contas;
    }
    return total_;
  }

  mutable int contas = 0;                     // só para o exemplo enxergar

 private:
  std::vector<double> itens_;
  mutable double total_ = 0;                  // mutable: o método const pode atualizar o guardado
  mutable bool sujo_ = false;
};

int main() {
  Mochila m;
  for (int quadro = 0; quadro < 600; ++quadro) {
    if (quadro == 100) for (int i = 0; i < 20; ++i) m.guardar(0.5);   // abriu um baú
    if (quadro == 400) m.guardar(3);
    m.peso();                                                          // a tela pergunta sempre
  }
  std::println("peso {}, em 600 quadros a conta foi feita {} vezes", m.peso(), m.contas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra mochila.cpp -o mochila && ./mochila
```

```text saída
peso 13, em 600 quadros a conta foi feita 2 vezes
```

Os vinte itens do baú levantaram a mesma marca vinte vezes e custaram **uma** conta. Somar na hora, a cada `guardar`, também funcionaria aqui. A marca ganha quando a conta é cara e as mudanças vêm em grupo.

O `mutable` permite que um método [`const`](/conceitos/encapsulamento-e-const-em-metodos-em-cpp) atualize o valor guardado. Por fora, perguntar o peso não muda a mochila; é esse o sentido que o `const` promete.

## Na cena: a marca que desce

O lugar mais famoso é a hierarquia. O braço está preso ao corpo, e a mão, ao braço. Girar o corpo suja **todos os de baixo**:

```cpp braco.cpp
#include <print>
#include <vector>

struct No {
  explicit No(float x, No* pai = nullptr) : local_(x), pai_(pai) { if (pai) pai->filhos_.push_back(this); }

  void mover(float x) { local_ = x; sujar(); }

  float mundo() {
    if (sujo_) { mundo_ = local_ + (pai_ ? pai_->mundo() : 0); sujo_ = false; ++contas; }
    return mundo_;
  }

  static inline int contas = 0;

 private:
  void sujar() {
    if (sujo_) return;                        // já sujo: os de baixo também já estão
    sujo_ = true;
    for (No* f : filhos_) f->sujar();
  }
  float local_, mundo_ = 0;
  No* pai_;
  std::vector<No*> filhos_;
  bool sujo_ = true;
};

int main() {
  No corpo(100), braco(10, &corpo), mao(5, &braco), chapeu(0, &corpo);
  std::print("mão em {}, chapéu em {}", mao.mundo(), chapeu.mundo());
  std::println(" ({} contas)", No::contas);

  No::contas = 0;
  braco.mover(20);
  std::print("mão em {}, chapéu em {}", mao.mundo(), chapeu.mundo());
  std::println(" ({} contas)", No::contas);

  No::contas = 0;
  corpo.mover(101); corpo.mover(102); corpo.mover(103);
  std::print("mão em {}, chapéu em {}", mao.mundo(), chapeu.mundo());
  std::println(" ({} contas)", No::contas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra braco.cpp -o braco && ./braco
```

```text saída
mão em 115, chapéu em 100 (4 contas)
mão em 125, chapéu em 100 (2 contas)
mão em 128, chapéu em 103 (4 contas)
```

Mexer no braço refez só o braço e a mão: o chapéu e o corpo continuaram limpos. Mover o corpo três vezes custou uma rodada de contas. No jogo de verdade, em vez de somar um número, cada conta multiplica duas [matrizes](/conceitos/matrizes-e-transformacoes-em-jogos), e a cena tem milhares de nós. A versão completa está em [Hierarquia de transformações](/conceitos/hierarquia-de-transformacoes-em-jogos).

## Onde mais aparece

| O que é caro | O que suja |
| --- | --- |
| Gravar o save | Mudou algo desde a última gravação |
| Mandar dados pela rede | O objeto mudou neste quadro |
| Montar a malha de um pedaço de mundo de blocos | Alguém quebrou um bloco ali |
| Recalcular caminhos | Uma porta fechou |
| Redesenhar um painel de menu | Um texto mudou |

## Quando não compensa

Se o dado muda em **todo** quadro, a marca está sempre levantada, e você paga a conta e a conferência. E se a conta é uma soma de três números, faça-a sempre. O `if` e o risco de esquecer a marca custam mais.

> [!atencao] O caminho que não marca
>
> Todo jeito de mudar o dado tem de levantar a marca. Um campo público, ou um método que devolve referência para a lista, abre uma porta sem aviso, e a tela mostra um número velho. Mantenha os dados `private` e mude-os por poucos métodos.
