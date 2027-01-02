> [!definicao]
>
> **ECS** é um jeito de organizar o jogo em três partes separadas. A **entidade** é só um número. O **componente** é um pacote de dados preso a esse número. O **sistema** é uma função que passa por todas as entidades que têm os componentes que ela pede.

> [!analogia] O mutirão de saúde da escola
>
> Cada criança recebe uma **senha** com um número. Em cada sala há uma pilha de **fichas de um assunto só**: visão, dentes, vacina. A dentista pega a pilha dos dentes e atende do começo ao fim. Ela não precisa saber quem usa óculos. Criança sem ficha de dentes nem passa por ali.

```animacao
mutirao-de-saude-cpp
```

## O que muda em relação às peças

No modelo de [entidades e componentes](/conceitos/entidades-e-componentes-em-jogos), cada peça tem dados **e** comportamento, e mora dentro da sua dona. No ECS, tudo isso se separa:

| | Peças na entidade | ECS |
| --- | --- | --- |
| A entidade é | Um objeto com uma lista | Um número |
| O componente tem | Dados e métodos | Só dados |
| Quem faz andar | Cada peça, uma por uma | Um sistema, para todos de uma vez |
| Na memória | Cada peça em um canto | Os do mesmo tipo, lado a lado |

A pergunta também muda de lugar. Antes: "aspirador, o que você faz agora?". No ECS: "quem tem posição e velocidade? Todos vocês, andem".

## Um ECS de papel

Comece pela forma mais direta: uma lista para cada tipo de componente, todas com o mesmo tamanho. O número da entidade é a posição na lista. Uma marca diz quem tem o quê:

```cpp mundo.cpp
#include <cstdint>
#include <print>
#include <vector>

// Componentes: só dados.
struct Posicao { float x = 0; };
struct Velocidade { float vx = 0; };
struct Vida { int pontos = 0; };
struct Veneno { int porPasso = 0; };

enum : std::uint8_t { TemPosicao = 1, TemVelocidade = 2, TemVida = 4, TemVeneno = 8 };

struct Mundo {
  std::vector<std::uint8_t> tem;             // uma marca por entidade
  std::vector<Posicao> posicao;
  std::vector<Velocidade> velocidade;
  std::vector<Vida> vida;
  std::vector<Veneno> veneno;

  int criar() {                              // a entidade é só este número
    tem.push_back(0);
    posicao.emplace_back(); velocidade.emplace_back(); vida.emplace_back(); veneno.emplace_back();
    return int(tem.size()) - 1;
  }
  bool com(int e, int marca) const { return (tem[e] & marca) == marca; }
};

// Sistemas: funções que passam por quem tem o que elas pedem.
void mover(Mundo& m, float dt) {
  for (int e = 0; e < int(m.tem.size()); ++e)
    if (m.com(e, TemPosicao | TemVelocidade)) m.posicao[e].x += m.velocidade[e].vx * dt;
}

void envenenar(Mundo& m) {
  for (int e = 0; e < int(m.tem.size()); ++e)
    if (m.com(e, TemVida | TemVeneno)) m.vida[e].pontos -= m.veneno[e].porPasso;
}

void mostrar(const Mundo& m) {
  for (int e = 0; e < int(m.tem.size()); ++e) {
    std::print("  entidade {}: x {:>3}", e, m.posicao[e].x);
    if (m.com(e, TemVida)) std::print(", vida {}", m.vida[e].pontos);
    std::println("");
  }
}

int main() {
  Mundo m;
  int faisca = m.criar();
  m.tem[faisca] = TemPosicao | TemVelocidade | TemVida;
  m.velocidade[faisca] = {20};
  m.vida[faisca] = {5};

  int caixa = m.criar();                     // não anda
  m.tem[caixa] = TemPosicao | TemVida;
  m.posicao[caixa] = {50};
  m.vida[caixa] = {2};

  int bala = m.criar();                      // não tem vida
  m.tem[bala] = TemPosicao | TemVelocidade;
  m.velocidade[bala] = {100};

  mostrar(m);
  for (int passo = 0; passo < 2; ++passo) { mover(m, 0.5f); envenenar(m); }
  std::println("depois de dois passos:");
  mostrar(m);

  m.tem[faisca] |= TemVeneno;                // pisou na poça
  m.veneno[faisca] = {1};
  for (int passo = 0; passo < 2; ++passo) { mover(m, 0.5f); envenenar(m); }
  std::println("envenenado, mais dois passos:");
  mostrar(m);
}
```

```bash
g++ -std=c++23 -Wall -Wextra mundo.cpp -o mundo && ./mundo
```

```text saída
  entidade 0: x   0, vida 5
  entidade 1: x  50, vida 2
  entidade 2: x   0
depois de dois passos:
  entidade 0: x  20, vida 5
  entidade 1: x  50, vida 2
  entidade 2: x 100
envenenado, mais dois passos:
  entidade 0: x  40, vida 3
  entidade 1: x  50, vida 2
  entidade 2: x 200
```

O Faísca ficou envenenado porque ganhou um **dado**. Nenhuma classe foi avisada. Quando o antídoto chegar, tira-se a marca, e o sistema passa direto por ele.

## Por que é rápido

Para mover mil objetos, o sistema lê só posições e velocidades, uma atrás da outra. O processador traz a memória em blocos e, quando pede a primeira, as vizinhas já vêm junto. É o assunto de [Cache da CPU e localidade](/conceitos/cache-da-cpu-e-localidade-em-cpp) e de [AoS e SoA](/conceitos/aos-e-soa-em-cpp).

No modelo de peças, cada objeto traz consigo nome, modelo, som e mais o que tiver, mesmo que o passo só queira o `x`.

Há um segundo ganho: cada sistema **declara** o que lê e o que muda. Dois que não mexem nos mesmos dados podem rodar ao mesmo tempo, em núcleos diferentes. Veja [Ordem dos sistemas](/conceitos/ordem-dos-sistemas-em-jogos).

## O que essa versão tem de ruim

Ela gasta espaço: a bala tem um lugar reservado para a vida que nunca terá. Com cinquenta tipos de componente e dez mil entidades, sobra muito buraco. E os laços olham todas as entidades, mesmo que só duas interessem.

As bibliotecas resolvem isso de duas formas, os [arquétipos e os conjuntos esparsos](/conceitos/arquetipos-e-conjuntos-esparsos). No fim do módulo você escreve um [ECS pequeno](/conceitos/pratica-um-ecs-pequeno-em-cem-linhas) sem esse desperdício.

## Quando vale a pena

| Situação | Sugestão |
| --- | --- |
| Milhares de coisas parecidas: balas, unidades, partículas | ECS brilha |
| Vinte objetos, cada um com regra própria | Peças ou classes comuns são mais diretas |
| Menus e diálogos | ECS atrapalha; use uma árvore |
| Combinações que mudam durante a partida | ECS ajuda: pôr e tirar dados é natural |

Nada obriga o jogo inteiro a usar a mesma forma. É comum ter as entidades em ECS e a interface em objetos comuns.

> [!nao] E os nomes?
>
> A Unity chama de *Entities* (parte do DOTS), a Unreal tem o *Mass*, e em C++ avulso as bibliotecas mais conhecidas são [EnTT](/conceitos/ecs-na-pratica-com-entt) e flecs. As palavras entidade, componente e sistema são as mesmas em todas.

> [!atencao] Um componente chamado "Jogador" com vinte campos
>
> Se todo sistema precisa dele, você voltou à classe gigante. Divida pelos sistemas que leem cada pedaço: se o movimento não usa o inventário, os dois não deveriam estar na mesma struct.
