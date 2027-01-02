> [!definicao]
>
> **Hitbox** é a área invisível que **machuca**: a ponta da espada, o punho. **Hurtbox** é a área que **pode ser machucada**: a cabeça, o corpo. Um golpe acerta quando a hitbox de um toca a hurtbox do outro, durante os poucos quadros em que ela está ligada.

> [!analogia] O pega-pega da fitinha
>
> Na educação física, cada um prende uma **fitinha na cintura**. Para pegar alguém, é preciso puxar a fitinha com a **mão**. Esbarrar com o ombro não vale. Encostar a mão na cabeça também não. Há uma coisa que pega, a mão, e uma coisa que é pega, a fitinha. E quem já foi pego naquela corrida não é pego de novo.

```animacao
fitinha-na-cintura-cpp
```

## As três partes de um golpe

| Parte | Em inglês | O que acontece | O que ela controla |
| --- | --- | --- | --- |
| Preparar | *startup* | O braço vai para trás | Quanto tempo o outro tem para reagir |
| Acertar | *active* | A hitbox está ligada | Quão fácil é acertar |
| Recuperar | *recovery* | O braço volta | Quanto custa errar |

Um tapinha tem 4, 3 e 8 quadros. Uma marretada, 20, 5 e 30. Com três números você descreve a diferença entre os dois, antes de existir qualquer animação.

```cpp golpe.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Caixa { float x, y, l, a; };
bool tocam(Caixa p, Caixa q) { return p.x < q.x + q.l && q.x < p.x + p.l && p.y < q.y + q.a && q.y < p.y + p.a; }

struct Golpe { const char* nome; int preparar, acertar, recuperar, dano; Caixa area; };        // área a partir do herói
struct Inimigo { const char* nome; Caixa corpo; int vida; };

class Ataque {
 public:
  explicit Ataque(const Golpe& g) : g_(&g) {}

  bool passo(float heroiX, std::vector<Inimigo>& inimigos) {             // devolve false quando acabou
    const bool ligada = quadro_ >= g_->preparar && quadro_ < g_->preparar + g_->acertar;
    linha += ligada ? 'X' : quadro_ < g_->preparar ? '-' : '.';
    if (ligada) {
      const Caixa hitbox{heroiX + g_->area.x, g_->area.y, g_->area.l, g_->area.a};
      for (Inimigo& i : inimigos) {
        if (!tocam(hitbox, i.corpo) || std::ranges::contains(jaAcertou_, &i)) continue;
        jaAcertou_.push_back(&i);                                        // uma vez por golpe
        i.vida -= g_->dano;
        std::println("  quadro {:>2}: {} acertou {}, sobra {}", quadro_, g_->nome, i.nome, i.vida);
      }
    }
    return ++quadro_ < g_->preparar + g_->acertar + g_->recuperar;
  }
  std::string linha;

 private:
  const Golpe* g_;
  int quadro_ = 0;
  std::vector<const Inimigo*> jaAcertou_;
};

int main() {
  const Golpe tapa{"tapa", 4, 3, 8, 5, {0.5f, 0.8f, 0.7f, 0.4f}}, marreta{"marreta", 20, 5, 30, 30, {0.3f, 0, 2.0f, 2.0f}};
  for (const Golpe* g : {&tapa, &marreta}) {
    std::vector<Inimigo> perto{{"aspirador", {1.0f, 0, 0.8f, 1}, 40}, {"drone", {2.0f, 1.5f, 0.5f, 0.3f}, 40}};
    Ataque a(*g);
    while (a.passo(0, perto)) {}
    std::println("{:<8} {}", g->nome, a.linha);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra golpe.cpp -o golpe && ./golpe
```

```text saída
  quadro  4: tapa acertou aspirador, sobra 35
tapa     ----XXX........
  quadro 20: marreta acertou aspirador, sobra 10
  quadro 20: marreta acertou drone, sobra 10
marreta  --------------------XXXXX..............................
```

O traço é preparação, o `X` é a hitbox ligada e o ponto é recuperação. A marreta ficou ligada por cinco quadros e acertou cada um **uma vez**. Sem a lista `jaAcertou_`, tiraria 150 de cada.

## Várias caixas

Um personagem pode ter mais de uma hurtbox: cabeça com dano maior, corpo, escudo que não sofre nada. Elas seguem os ossos da animação. Aqui entram as [camadas](/conceitos/camadas-de-colisao-e-gatilhos): hitbox do herói só procura hurtbox de inimigo, e nenhuma das duas empurra ninguém.

Mantenha a hurtbox **menor** que o desenho para o herói e **do tamanho** do desenho para os inimigos. Uma hitbox um pouco maior que a espada também ajuda: a pessoa julga pelo brilho do golpe, que é mais largo que a lâmina.

## Espada rápida pula alvos

Entre dois quadros a ponta da lâmina anda 1 metro. Um inimigo magro no meio passa ileso. Guarde onde a lâmina estava no quadro anterior e confira a **faixa** entre as duas posições, com alguns pontos ao longo dela. É a mesma ideia da [colisão contínua](/conceitos/objetos-rapidos-colisao-continua).

## Combinar golpes

Um **combo** nasce de uma regra: durante a recuperação, existe uma janela em que apertar de novo **cancela** o resto e começa o próximo.

**Um combo de três golpes**

```fluxo
Golpe 1 | Aperto durante a recuperação é guardado no buffer
Janela | Do quadro 8 ao 14, o pedido guardado vira o golpe 2
Golpe 2 | O mesmo, com janela própria
Golpe 3 | Recuperação longa, sem janela: aqui a sequência termina
```

Sem o [buffer](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer), só quem aperta no quadro exato consegue, e combo vira teste de relógio.

## Defesa também são quadros

- **Esquiva:** a hurtbox some durante alguns quadros do movimento.
- **Bloqueio:** o dano é reduzido e o adversário recupera mais devagar.
- **Aparar** (*parry*): um bloqueio que só vale nos primeiros 6 a 10 quadros e deixa o outro aberto.

Se a preparação do inimigo é curta demais para um ser humano ver, nenhuma dessas defesas existe de verdade. Uma pessoa leva perto de um quarto de segundo, cerca de 15 quadros, para reagir a algo que vê. Contra um golpe de chefe com 8 quadros de preparação, só a sorte ajuda.

> [!nao] Ligar pela animação
>
> Guarde os quadros de início e fim junto com a animação, como [eventos](/conceitos/eventos-dentro-da-animacao), ou em uma tabela ao lado dela. O que importa é que o animador possa mudar o desenho sem descobrir tarde demais que o dano ficou em outro momento.

> [!atencao] Programar às cegas
>
> Hitbox errada não aparece no jogo, só na sensação de que "às vezes não pega". Crie uma tecla que desenhe as caixas: vermelho para hitbox ligada, verde para hurtbox. É o primeiro código a escrever neste assunto, e o [desenho de depuração](/conceitos/desenho-de-depuracao-na-tela) que mais compensa.
