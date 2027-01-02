> [!definicao]
>
> Um **protótipo** é uma versão mínima, feita em horas ou poucos dias, para responder a **uma pergunta**: "empurrar caixas com o ímã é divertido?". O **teste com jogadores** (*playtest*) é pôr essa versão na mão de gente que não a fez e **olhar**.

> [!analogia] O carrinho de papelão
>
> Seu Tião teve a ideia de um carrinho que vira barco. Antes de serrar madeira, montou um de **papelão e fita**, em vinte minutos. Deu na mão de duas crianças e ficou quieto. Elas nem ligaram para o barco: usaram o carrinho como **chapéu** e depois como rampa. O papelão foi para o lixo no fim da tarde. A madeira, economizada, virou o brinquedo certo na semana seguinte.

```animacao
carrinho-de-papelao-cpp
```

## Uma pergunta por protótipo

| Pergunta boa | Pergunta ruim |
| --- | --- |
| Dá vontade de pular de novo depois de errar? | O jogo é bom? |
| As pessoas entendem sozinhas que o ímã puxa baterias? | Ficou bonito? |
| Dois minutos disso cansam? | Vai vender? |

Uma pergunta boa pode ser respondida **olhando alguém jogar**. Escreva-a em um papel antes de programar. Ela também diz o que **não** fazer: se a dúvida é o pulo, não precisa de menu, de som nem de segunda fase.

## Feio de propósito

Use retângulos coloridos, a chamada **caixa cinza** (*greybox*). Há três ganhos: é rápido, dá pouca pena de jogar fora, e as pessoas comentam o jogo em vez do desenho. A exceção é quando a pergunta é sobre a sensação: aí a [resposta ao botão](/conceitos/resposta-ao-jogador-game-feel) precisa estar lá desde o começo.

O código também pode ser feio. Números fixos, tudo no `main`, sem testes. Há uma condição, e ela é séria: **jogue fora**. O protótipo que vira produto carrega os atalhos por anos. Se a ideia passou, comece o projeto de verdade com o que aprendeu. Uma exceção razoável são os ajustes que deram certo, que já podem estar em um [arquivo de dados](/conceitos/balanceamento-guiado-por-dados).

## Robôs antes das pessoas

Gente é preciosa: cada uma só vê o jogo pela primeira vez **uma vez**. Gaste robôs primeiro. Este roda cem partidas de uma corrida com buracos. O robô pula quase na hora certa, com um erro de reação sorteado, e o programa marca onde caiu:

```cpp robos.cpp
#include <algorithm>
#include <array>
#include <print>
#include <random>
#include <string>

int main() {
  const std::string fase = "__________   _______  ________     _____  __    ____________";
  std::array<int, 64> quedas{};
  std::mt19937 g(5);
  int chegaram = 0, tentativas = 0;
  for (int robo = 0; robo < 100; ++robo) {
    bool chegou = false;
    for (int vez = 0; vez < 10 && !chegou; ++vez) {          // dez vidas cada
      ++tentativas;
      int erro = int(g() % 5) - 2;                           // reage de 2 casas antes a 2 depois
      int noAr = 0;
      size_t x = 0;
      for (; x < fase.size(); ++x) {
        if (noAr > 0) { --noAr; continue; }
        if (fase[x] == ' ') { ++quedas[x]; break; }
        const size_t olha = size_t(std::max(0, int(x) + 3 + erro));
        if (olha < fase.size() && fase[olha] == ' ') { noAr = 6; erro = int(g() % 5) - 2; }       // pulo de 6 casas
      }
      chegou = x >= fase.size();
    }
    chegaram += chegou;
  }
  for (int altura = 4; altura >= 1; --altura) {
    std::string linha;
    for (size_t x = 0; x < fase.size(); ++x) linha += quedas[x] * 4 >= altura * 100 ? '#' : quedas[x] > 0 && altura == 1 ? '.' : ' ';
    std::println("{}", linha);
  }
  std::println("{}", fase);
  std::println("{} de 100 chegaram, {:.1f} tentativas por robô", chegaram, tentativas / 100.0);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra robos.cpp -o robos && ./robos
```

```text saída
            #                    ##                         
            #                    ##                         
            #                   ###                         
            #                   ###         ###             
__________   _______  ________     _____  __    ____________
68 de 100 chegaram, 6.3 tentativas por robô
```

Cada `#` vale 25 quedas, até o teto de quatro: é um **mapa de calor**. O buraco de cinco casas concentra as derrotas, e o de duas não derrubou ninguém. Você soube disso antes de uma única pessoa ter sofrido. O mesmo mapa, com dados de gente, mostra o que a fase faz de verdade.

## Com pessoas

Cinco por rodada já mostram os tropeços principais. Corrija e chame **outras** cinco. Amigos e parentes servem para achar defeitos, e não para dizer se é bom: eles gostam de você.

**Uma sessão de trinta minutos**

```fluxo
Antes | "Estou testando o jogo, e não você. Pode falar em voz alta o que pensa."
Jogar | 15 minutos, sem ajuda. Anote a hora e o que aconteceu
Perguntar | "O que você estava tentando fazer ali?"
Fechar | "O que contaria a um amigo sobre este jogo?"
Depois | No mesmo dia, junte as notas e escolha três coisas para mudar
```

A parte difícil é o **silêncio**. Quando a pessoa fica presa, a vontade de dizer "aperta o E" é enorme. Cada explicação sua é uma que o jogo não deu. Conte até trinta antes de ajudar, e anote que precisou.

## Ler o que aconteceu

| O que se ouve | O que costuma ser |
| --- | --- |
| "O controle é ruim" | Falta [coyote time](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer), ou a resposta chega tarde |
| "É difícil demais" | Não entendeu a regra |
| "Podia ter uma espada" | Falta algo para fazer ali |
| "Legal!" e para de jogar | Não gostou |

As pessoas acertam quase sempre **onde** está o problema, e quase nunca **a solução**. Acredite no incômodo e desconfie da receita. E valorize mais o que se vê: inclinar o corpo para a frente, tentar de novo sem ninguém pedir, perder a noção da hora.

> [!nao] Cuide de quem testa
>
> Peça licença para gravar, diga para que serve e quando será apagado. Com crianças, a autorização é dos responsáveis, e eles ficam por perto. Não junte nome com gravação se não precisar.

> [!atencao] Testar tarde
>
> "Ainda não está pronto para mostrar" é a frase que mais encarece um jogo. Com três quadrados já dá para testar. O que se descobre na segunda semana custa uma tarde; a mesma coisa no segundo ano custa meses.
