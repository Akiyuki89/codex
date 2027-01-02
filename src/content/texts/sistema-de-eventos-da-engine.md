> [!definicao]
>
> O **sistema de eventos** da engine é um conjunto de **canais**, um por tipo de aviso: bateu, pegou bateria, morreu. Quem descobre algo escreve no canal. Quem se interessa lê quando chega a sua vez no quadro. Ninguém chama ninguém.

> [!analogia] O alto-falante da rodoviária
>
> "Ônibus para Campinas, plataforma 7." A moça do guichê fala **uma vez**, para todos. Quem vai para Campinas se levanta. O carregador pega o carrinho. Quem vai para Santos nem ergue a cabeça. Ela não conhece ninguém ali, e o aviso fica no painel por um tempo, para quem estava no banheiro.

```animacao
alto-falante-da-rodoviaria-cpp
```

## Na hora ou na vez

O [Observer](/conceitos/observer-e-sistema-de-eventos-em-cpp) chama os interessados **imediatamente**: a física descobre a batida, e no meio da conta dela já rodam som, placar e explosão. Se a explosão apaga um corpo, a física continua andando em uma lista que mudou.

Dentro da engine, prefere-se **escrever e seguir em frente**:

| | Chamar na hora | Deixar no canal |
| --- | --- | --- |
| Quando o outro reage | No meio do seu trabalho | Na vez dele, na ordem combinada |
| Risco de mexer no que você percorre | Sim | Não |
| Descobrir quem causou | Está na pilha de chamadas | Precisa estar escrito no evento |
| Vários núcleos ao mesmo tempo | Difícil | Cada sistema lê quando roda |

## O canal

Cada leitor tem um **marcador**: o número do próximo evento que ainda não leu. Assim dois sistemas leem o mesmo canal sem um roubar do outro.

E quanto tempo um evento dura? Se fosse apagado no fim do quadro, um sistema que roda **antes** de quem escreve nunca o veria. Por isso ele fica por dois quadros, em duas listas que se revezam:

```cpp canal.h
#pragma once
#include <cstddef>
#include <utility>
#include <vector>

template <class E>
class Canal {
  std::vector<E> velhos, novos;
  std::size_t primeiro = 0;                     // número do primeiro evento de `velhos`
public:
  struct Marcador { std::size_t proximo = 0; };

  void escrever(E e) { novos.push_back(std::move(e)); }

  template <class F>
  void ler(Marcador& m, F f) const {
    const std::size_t total = primeiro + velhos.size() + novos.size();
    for (std::size_t i = m.proximo < primeiro ? primeiro : m.proximo; i < total; ++i) {
      std::size_t k = i - primeiro;
      f(k < velhos.size() ? velhos[k] : novos[k - velhos.size()]);
    }
    m.proximo = total;
  }

  void fimDoQuadro() {                          // os velhos somem; os novos envelhecem
    primeiro += velhos.size();
    velhos = std::move(novos);
    novos.clear();
  }
};
```

```cpp jogo.cpp
#include <print>
#include <string>
#include "canal.h"

struct Bateu { std::string quem, emQue; int forca; };
struct PegouBateria { int total; };

struct Mundo {
  int quadro = 0, baterias = 0, vida = 3;
  Canal<Bateu> bateu;
  Canal<PegouBateria> pegou;
};

struct Som {                                     // roda ANTES da física
  Canal<Bateu>::Marcador m;
  void rodar(const Mundo& w) {
    w.bateu.ler(m, [](const Bateu& e) { std::println("   som: toc, {} em {}", e.quem, e.emQue); });
  }
};

void fisica(Mundo& w) {
  if (w.quadro == 1) w.bateu.escrever({"faisca", "aspirador", 5});
  if (w.quadro == 2) { w.bateu.escrever({"faisca", "parede", 1}); w.pegou.escrever({++w.baterias}); }
}

struct Regras {                                  // roda DEPOIS da física
  Canal<Bateu>::Marcador m;
  void rodar(Mundo& w) {
    w.bateu.ler(m, [&](const Bateu& e) {
      if (e.forca > 3) std::println("   regras: vida {}", --w.vida);
    });
  }
};

struct Placar {
  Canal<PegouBateria>::Marcador m;
  void rodar(const Mundo& w) {
    w.pegou.ler(m, [](const PegouBateria& e) { std::println("   placar: {} bateria", e.total); });
  }
};

int main() {
  Mundo w;
  Som som;
  Regras regras;
  Placar placar;
  for (w.quadro = 1; w.quadro <= 3; ++w.quadro) {
    std::println("quadro {}", w.quadro);
    som.rodar(w);
    fisica(w);
    regras.rodar(w);
    placar.rodar(w);
    w.bateu.fimDoQuadro();
    w.pegou.fimDoQuadro();
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
quadro 1
   regras: vida 2
quadro 2
   som: toc, faisca em aspirador
   placar: 1 bateria
quadro 3
   som: toc, faisca em parede
```

As regras reagiram no mesmo quadro da batida. O som, que roda antes, reagiu no quadro seguinte, e cada leitor viu cada evento **uma vez só**. Um som 16 ms atrasado ninguém nota. Uma vida tirada tarde pode mudar a partida, e por isso as regras ficam depois da física na [ordem dos sistemas](/conceitos/ordem-dos-sistemas-em-jogos).

Repare que a parede também gerou um `Bateu`, e as regras o ignoraram por ser fraco. Quem decide o que importa é o leitor.

## O que escrever no evento

Um evento é lido mais tarde, quando o mundo já mudou. Ele precisa carregar o que o leitor vai querer saber:

| Ruim | Melhor |
| --- | --- |
| Ponteiro para o inimigo | O número da entidade, que pode ser conferido |
| "Alguém bateu" | Quem, em quê, onde e com que força |
| `tipo = 7` e um `void*` | Uma struct por tipo: o compilador confere |

E use o passado no nome: `Bateu`, `PegouBateria`. Um evento conta o que **aconteceu**. Se o nome é uma ordem, como `TocarSom`, quem escreve já está mandando em outro sistema, e isso é um comando, com outras regras.

## Evento ou dado?

Nem tudo merece um canal. Se o aspirador está perto **o tempo todo**, isso é estado: um campo que se consulta. Evento é o instante em que algo muda: **chegou** perto, **saiu** de perto. Um canal que recebe a mesma coisa todo quadro está no lugar de uma variável.

> [!nao] Um barramento para tudo
>
> Algumas engines têm um único canal geral, com nomes em texto. É prático para scripts e ferramentas. No código do jogo, ele vira uma caixa-preta: ninguém sabe quem escreve nem quem lê, e um erro de digitação no nome não aparece. Prefira canais com tipo.

> [!atencao] O leitor que dormiu
>
> Com duração de dois quadros, um sistema que só roda de dez em dez **perde** eventos. Ou ele lê em todo quadro e acumula o que interessa, ou guarda-se o dado em outro lugar.
