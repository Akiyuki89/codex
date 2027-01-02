> [!definicao]
>
> **Proteger no servidor** é tratar cada mensagem do jogador como um **pedido**, e não como um fato. O servidor confere se ela é bem-formada, se chegou em um ritmo possível e se a regra do jogo permite. O que não passa é ignorado ou corrigido.

> [!analogia] A balança do caixa
>
> Na venda a quilo, você pesa as maçãs e cola a etiqueta. No caixa, a atendente põe o saco **na balança dela** e confere. Não é desconfiança de você em especial: **todo mundo** passa por ali. Uma diferença de cinco gramas ela deixa passar, porque balanças variam. Meio quilo, ela corrige. Três vezes na mesma tarde, chama o gerente.

```animacao
balanca-do-caixa-cpp
```

## Quatro perguntas, da mais barata para a mais cara

**Chega uma mensagem**

```fluxo
Tem o formato certo? | Tamanho, tipo, números finitos, limites
Está no ritmo? | Mensagens por segundo deste jogador
A regra permite agora? | Vivo, com munição, arma já recarregada
É possível no mundo? | Distância percorrida, parede no meio, alcance
```

A primeira já foi feita em [Mensagens, pacotes e serialização](/conceitos/mensagens-pacotes-e-serializacao-de-rede). A ordem importa: um lixo deve ser descartado antes de custar processamento.

## O ritmo, com um balde de fichas

"No máximo 60 mensagens por segundo" parece uma regra clara. Mas a rede engasga: nada chega por 200 ms, e depois vêm 12 mensagens juntas. Um limite seco puniria quem não fez nada.

O **balde de fichas** resolve. Ele enche devagar, até um teto. Cada mensagem gasta uma ficha. Quem ficou quieto juntou fichas e pode gastá-las de uma vez.

## A distância, com a mesma ideia

Alguns jogos deixam o cliente mandar a posição, para economizar contas. Nesse caso, o servidor confere se dava para chegar lá. O balde agora guarda **metros**: enche na velocidade máxima do personagem, e cada movimento gasta a distância andada.

```cpp conferir.cpp
#include <algorithm>
#include <cmath>
#include <print>

class Balde {
  double tem, teto, porSegundo, ultimaHora = 0;
 public:
  Balde(double teto_, double porSegundo_) : tem(teto_), teto(teto_), porSegundo(porSegundo_) {}
  bool gastar(double quanto, double agora) {
    tem = std::min(teto, tem + (agora - ultimaHora) * porSegundo);
    ultimaHora = agora;
    if (quanto > tem) return false;
    tem -= quanto;
    return true;
  }
};

struct Posicao { double x = 0, y = 0; };

class Fiscal {
  Balde mensagens{20, 60};                     // 60 por segundo, com rajada de até 20
  Balde metros{3, 6.6};                        // corre a 6 m/s, mais 10% de folga
  Posicao certa;
 public:
  int suspeitas = 0;
  const char* mover(Posicao p, double agora) {
    if (!std::isfinite(p.x) || !std::isfinite(p.y)) return "formato ruim";
    if (!mensagens.gastar(1, agora)) return "ritmo alto demais";
    if (!metros.gastar(std::hypot(p.x - certa.x, p.y - certa.y), agora)) {
      ++suspeitas;
      return "longe demais: volta para a posição certa";
    }
    certa = p;
    return "ok";
  }
  Posicao posicao() const { return certa; }
};

int main() {
  Fiscal f;
  auto testar = [&](const char* caso, Posicao p, double agora) {
    const char* r = f.mover(p, agora);
    std::println("{:<26} {:>4.1f} s  ({:>4.1f}, {:.1f})  {}", caso, agora, p.x, p.y, r);
  };
  testar("andando normal", {0.6, 0}, 0.1);
  testar("andando normal", {1.2, 0}, 0.2);
  testar("a rede engasgou 0,4 s", {3.6, 0}, 0.6);
  testar("salto de 40 metros", {43.6, 0}, 0.7);
  testar("segue do lugar certo", {4.2, 0}, 0.8);
  std::println("posição no servidor: {:.1f}; suspeitas: {}", f.posicao().x, f.suspeitas);

  int aceitas = 0;
  for (int i = 0; i < 100; ++i) aceitas += std::string_view(f.mover(f.posicao(), 1.0)) == "ok";
  std::println("100 mensagens no mesmo instante: {} aceitas", aceitas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra conferir.cpp -o conferir && ./conferir
```

```text saída
andando normal              0.1 s  ( 0.6, 0.0)  ok
andando normal              0.2 s  ( 1.2, 0.0)  ok
a rede engasgou 0,4 s       0.6 s  ( 3.6, 0.0)  ok
salto de 40 metros          0.7 s  (43.6, 0.0)  longe demais: volta para a posição certa
segue do lugar certo        0.8 s  ( 4.2, 0.0)  ok
posição no servidor: 4.2; suspeitas: 1
100 mensagens no mesmo instante: 20 aceitas
```

O terceiro movimento, de 2,4 metros de uma vez, veio de uma rede engasgada e **foi aceito**, porque o balde tinha juntado distância. O salto de 40 metros não. Ninguém foi expulso: a posição foi corrigida, e uma suspeita, anotada.

O teletransporte legítimo precisa avisar o fiscal. Quando o servidor leva o jogador a outro lugar, ele mesmo muda a `certa`.

## Uma suspeita não é uma prova

Conexão ruim, defeito do jogo e mapa com buraco produzem os mesmos sinais. Por isso se separa em degraus:

| Situação | Resposta |
| --- | --- |
| Um pedido impossível | Ignorar e corrigir |
| Vários em pouco tempo | Anotar com o número da partida e o replay |
| Padrão que se repete em várias partidas | Uma pessoa olha o caso |
| Confirmado | Punição proporcional, com motivo e direito de contestar |

Uma punição automática errada afasta um jogador honesto, e ele conta para os amigos. Registre o que levou à decisão.

## Não mande o que não deve ser visto

Conferir pedidos não impede alguém de **olhar** o que chegou à própria máquina. Para isso, o remédio é outro: não enviar. As cartas da mão alheia, o inimigo atrás da parede distante, o conteúdo do baú fechado ficam no servidor. Veja [Área de interesse](/conceitos/area-de-interesse-em-jogos).

Da mesma forma, sorteios, preços e prêmios são calculados no servidor. Chave de acesso a banco de dados nunca vai dentro do jogo instalado.

## Programas vigia

Existem produtos que rodam na máquina do jogador e procuram alterações, como Easy Anti-Cheat e BattlEye. Eles dificultam, e não substituem nada do que está acima. Antes de adotar um, pese três coisas: ele funciona nos sistemas que você apoia, inclusive no Linux? O que ele coleta, e isso está na sua [política de dados](/conceitos/dados-dos-jogadores-e-lgpd)? O seu público aceita um programa com esse nível de acesso?

> [!nao] Nem todo jogo precisa
>
> Um cooperativo entre amigos pode aceitar quase tudo: se alguém quer vida infinita na própria sala, é a festa dele. Guarde o rigor para o que afeta estranhos: ranking, itens com valor, partidas públicas.

> [!atencao] Esconder não protege
>
> Embaralhar nomes ou inventar um formato secreto só atrasa quem quer olhar. Projete supondo que o outro lado conhece o formato inteiro. Se a regra está no servidor, conhecer o formato não dá vantagem.
