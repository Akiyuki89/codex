> [!definicao]
>
> **Rollback** ("voltar atrás") é uma técnica para dois jogadores, cada um com a partida inteira na sua máquina. Elas trocam só os **botões**. Enquanto o botão do outro não chega, o jogo **adivinha** e segue. Se errou, restaura um estado guardado e refaz os quadros com o botão certo, tudo antes do próximo desenho.

> [!analogia] Escrever a lápis
>
> Você anota a reunião e perde uma palavra de quem está longe. Em vez de parar todo mundo, escreve **a lápis** o que parece ser e continua. Quase sempre acerta. Quando alguém corrige, você apaga **daquele ponto em diante** e reescreve depressa. O que já foi confirmado, passa a caneta.

```animacao
escrever-a-lapis-cpp
```

## Esperar ou adivinhar

Jogos de luta não toleram atraso: um golpe se decide em poucos quadros. A técnica antiga esperava o botão do adversário, e os dois sentiam o controle pesado. Com rollback, o **seu** botão vale na hora.

O palpite é mais certeiro do que parece. A 60 quadros por segundo, ninguém muda de botão 60 vezes. Quem está andando para a frente, no quadro seguinte provavelmente ainda está. **Repetir o último botão** acerta a grande maioria dos quadros.

## Uma luta em miniatura

Dois robôs, com números inteiros. O botão pode ser `D` (direita), `E` (esquerda), `S` (soco) ou `.` (nada). Estamos na máquina do jogador A. Os botões de B chegam três quadros depois:

```cpp rollback.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Luta {
  int xa = 0, xb = 8, vidaA = 10, vidaB = 10;
  bool operator==(const Luta&) const = default;
};

// A regra inteira: mesmo estado e mesmos botões dão sempre o mesmo resultado.
Luta passo(Luta l, char a, char b) {
  auto anda = [](char c) { return c == 'D' ? 1 : c == 'E' ? -1 : 0; };
  l.xa += anda(a);
  l.xb += anda(b);
  if (l.xa >= l.xb) { --l.xa; ++l.xb; }                       // não se atravessam
  const bool perto = l.xb - l.xa <= 2;
  if (a == 'S' && perto) --l.vidaB;
  if (b == 'S' && perto) --l.vidaA;
  return l;
}

int main() {
  const std::string botoesA = "DDDDSSSS....", botoesB = "EEEEE.SSDD..";
  const int atraso = 3, quadros = int(botoesA.size());

  std::vector<Luta> estado(1);                                // estado[q]: antes do quadro q
  std::string usadosB;                                        // o que supusemos ou soubemos de B
  for (int q = 0; q < quadros; ++q) {
    int refeitos = 0;
    if (const int chegou = q - atraso; chegou >= 0) {
      const char certo = botoesB[std::size_t(chegou)];
      if (usadosB[std::size_t(chegou)] != certo) {            // palpite errado: volta e refaz
        std::fill(usadosB.begin() + chegou, usadosB.end(), certo);
        for (int r = chegou; r < q; ++r, ++refeitos)
          estado[std::size_t(r) + 1] = passo(estado[std::size_t(r)], botoesA[std::size_t(r)], usadosB[std::size_t(r)]);
      }
    }
    usadosB += usadosB.empty() ? '.' : usadosB.back();        // palpite: repete o último
    estado.push_back(passo(estado.back(), botoesA[std::size_t(q)], usadosB.back()));
    const Luta& l = estado.back();
    std::println("quadro {:>2}: A em {}, B em {}, vidas {:>2} e {:>2}  refez {}", q, l.xa, l.xb, l.vidaA, l.vidaB, refeitos);
  }

  for (int q = quadros - atraso; q < quadros; ++q) usadosB[std::size_t(q)] = botoesB[std::size_t(q)];  // os últimos chegam
  Luta minha, perfeita;
  for (std::size_t q = 0; q < botoesA.size(); ++q) {
    minha = passo(minha, botoesA[q], usadosB[q]);
    perfeita = passo(perfeita, botoesA[q], botoesB[q]);
  }
  std::println("igual a uma partida sem atraso? {}", minha == perfeita ? "sim" : "não");
}
```

```bash
g++ -std=c++23 -Wall -Wextra rollback.cpp -o rollback && ./rollback
```

```text saída
quadro  0: A em 1, B em 8, vidas 10 e 10  refez 0
quadro  1: A em 2, B em 8, vidas 10 e 10  refez 0
quadro  2: A em 3, B em 8, vidas 10 e 10  refez 0
quadro  3: A em 3, B em 5, vidas 10 e 10  refez 3
quadro  4: A em 3, B em 4, vidas 10 e  9  refez 0
quadro  5: A em 2, B em 4, vidas 10 e  8  refez 0
quadro  6: A em 2, B em 3, vidas 10 e  7  refez 0
quadro  7: A em 1, B em 3, vidas 10 e  6  refez 0
quadro  8: A em 3, B em 4, vidas 10 e  6  refez 3
quadro  9: A em 3, B em 4, vidas  6 e  6  refez 3
quadro 10: A em 3, B em 4, vidas  5 e  6  refez 0
quadro 11: A em 3, B em 8, vidas  8 e  6  refez 3
igual a uma partida sem atraso? sim
```

B trocou de botão poucas vezes, e cada troca custou uma volta de três quadros. Nos outros, o palpite estava certo e nada foi refeito. Na tela, a correção aparece como um pequeno salto do adversário, e o seu personagem nunca deixou de obedecer.

Olhe a vida de A no quadro 11: ela **subiu** de 5 para 8. O jogo supôs que B continuava socando, e ele já tinha parado. Por isso a tela de vitória só aparece depois que o quadro decisivo foi confirmado.

## O que a técnica exige

| Exigência | Motivo |
| --- | --- |
| Regra [repetível](/conceitos/ponto-fixo-e-contas-repetiveis) | As duas máquinas precisam chegar ao mesmo estado, bit por bit |
| Estado pequeno, copiado de uma vez | Ele é salvo em todos os quadros |
| Regra separada do desenho | Refazer três quadros não pode tocar três sons |
| Passo muito rápido | Refazer 7 quadros precisa caber em um, junto com o atual |

A terceira pega muita gente. O som do soco e as faíscas devem ser **pedidos** em uma lista, com o número do quadro. Quem toca confere se aquele som já saiu.

## Os dois botões de ajuste

- **Atraso de entrada:** segurar o próprio botão por 1 ou 2 quadros, sempre. Quase não se sente, e reduz as voltas, porque o botão do outro tem mais tempo para chegar.
- **Volta máxima:** não adivinhe mais que 7 ou 8 quadros. Passou disso, o jogo espera. É melhor uma pausa do que um adversário que se teletransporta.

Um quadro dura 16,7 ms a 60 por segundo. Uma viagem de 50 ms em um sentido são três quadros, o caso do exemplo.

> [!nao] De onde veio
>
> A técnica ficou conhecida com a GGPO, biblioteca criada por Tony Cannon para jogos de luta e hoje de código aberto, sob a licença MIT. Muitos jogos do gênero usam versões próprias da mesma ideia.

> [!atencao] Muita gente na mesma partida
>
> Com dois jogadores há um palpite por quadro. Com dezesseis, quase sempre alguém muda de botão, e a partida vive refazendo. Para grupos grandes, use [servidor com autoridade](/conceitos/servidor-com-autoridade-em-jogos) e predição só do próprio personagem.
