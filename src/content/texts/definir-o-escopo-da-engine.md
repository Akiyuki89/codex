> [!definicao]
>
> O **escopo** de uma engine é a lista do que ela faz e do que ela **não** faz. Ele nasce de um **jogo-alvo**: o jogo pequeno e concreto que a primeira versão precisa rodar. Tudo que esse jogo não usa fica para depois.

> [!analogia] A casinha do cachorro
>
> Um vizinho encomenda uma casinha. Seu Tião não pergunta que madeira ele quer. Ele pega a trena e **mede o cachorro**. Porta da altura do bicho, fundo para ele se virar, telhado para a chuva da rua onde mora. Uma casinha "para qualquer cachorro" ficaria grande demais para o pequeno, baixa para o grande e cara para os dois.

```animacao
casinha-do-cachorro-cpp
```

## Comece pelo que você já repetiu

Neste módulo você vai montar uma engine pequena, a **Bancada**. Ela vai rodar o Faísca: um robô que anda, pula, junta baterias e foge de aspiradores.

O que vai dentro dela? A pergunta "o que uma engine deveria ter?" leva a uma lista sem fim. Uma pergunta melhor é: **o que eu já escrevi duas vezes?** Este programa faz a conta com três jogos feitos ao longo da trilha:

```cpp escopo.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Peca { std::string nome; std::vector<std::string> usada; int dias; };

int main() {
  const std::vector<Peca> pecas{
      {"laço com passo fixo", {"pong", "plataforma", "asteroides"}, 1},
      {"janela e teclado", {"pong", "plataforma", "asteroides"}, 2},
      {"desenhar retângulos e imagens", {"pong", "plataforma", "asteroides"}, 3},
      {"tocar som", {"pong", "plataforma", "asteroides"}, 1},
      {"entidades e componentes", {"plataforma", "asteroides"}, 4},
      {"carregar fase de arquivo", {"plataforma"}, 2},
      {"girar e empilhar corpos", {}, 15},
      {"rede", {}, 30},
      {"editor com janelas", {}, 40}};

  int dias = 0;
  for (const char* titulo : {"na engine", "no jogo", "fora"}) {
    std::println("{}:", titulo);
    for (const Peca& p : pecas) {
      const char* lugar = p.usada.size() >= 2 ? "na engine" : p.usada.size() == 1 ? "no jogo" : "fora";
      if (std::string(lugar) != titulo) continue;
      std::println("  {:<2} dias  {}", p.dias, p.nome);
      if (p.usada.size() >= 2) dias += p.dias;
    }
  }
  std::println("versão 0.1: uns {} dias de trabalho", dias);
}
```

```bash
g++ -std=c++23 -Wall -Wextra escopo.cpp -o escopo && ./escopo
```

```text saída
na engine:
  1  dias  laço com passo fixo
  2  dias  janela e teclado
  3  dias  desenhar retângulos e imagens
  1  dias  tocar som
  4  dias  entidades e componentes
no jogo:
  2  dias  carregar fase de arquivo
fora:
  15 dias  girar e empilhar corpos
  30 dias  rede
  40 dias  editor com janelas
versão 0.1: uns 11 dias de trabalho
```

Os dias são um **palpite**, escrito antes de começar. Ele serve para comparar tamanhos, e não para prometer uma data. Repare na parte de baixo: rede e editor, juntos, custariam mais de seis vezes a versão 0.1, e nenhum dos três jogos sentiu falta deles.

A carga de fase apareceu em um jogo só. Ela fica **no jogo**. Quando o segundo precisar, muda de lugar, e aí você já saberá o que os dois têm em comum.

## A folha de escopo

Uma página resolve. Guarde no projeto, ao lado do código:

| Pergunta | Bancada 0.1 |
| --- | --- |
| Jogo-alvo | Faísca: uma fase em 2D, três telas de largura, dez aspiradores |
| Onde roda | Linux e Windows, com teclado |
| Meta de tempo | Um passo inteiro em menos de 4 ms na máquina de quem desenvolve |
| Entra | Laço, plataforma, desenho 2D, som, recursos, entidades |
| Não entra | 3D, rede, editor, celular, física com rotação |
| Pronto quando | O Faísca roda do título ao fim, e um segundo jogo também |
| De fora para dentro | SDL para a janela, Box2D para a física, Lua para scripts |

A linha **Não entra** é a mais valiosa. Sem ela, a ideia boa de terça-feira vira uma semana de trabalho na quarta. Com ela, a ideia vai para uma lista de "depois", e ninguém precisa brigar.

A penúltima linha pede um **segundo jogo**. Com um jogo só, é comum a engine saber o nome dele: uma função `desenharBateria` aqui, um `if (fase == 3)` ali. O segundo mostra o que era geral de verdade.

## Escrever ou trazer pronto

Fazer a própria engine não obriga a fazer tudo. Para cada parte, decida:

```ramos
Esta parte é o motivo de eu fazer a engine?
É o que quero aprender, ou o que meu jogo tem de diferente -> Escreva você
É igual em todo jogo, e existe uma boa biblioteca -> Traga pronta e ponha uma camada fina em volta
Ninguém sabe ainda se vai precisar -> Deixe fora
```

Ler PNG, tocar OGG e falar com o Windows são trabalhos resolvidos há décadas. Já o jeito de descrever as fases do Faísca é só seu.

## O caminho deste módulo

| Versão | O que aparece | Artigos |
| --- | --- | --- |
| Alicerce | Pastas, registro, memória, tempo, janela | [Estrutura de pastas](/conceitos/estrutura-de-pastas-e-modulos), [Núcleo](/conceitos/nucleo-log-memoria-e-tempo), [Plataforma](/conceitos/camada-de-plataforma-em-jogos) |
| Mundo | Recursos e entidades | [Handles](/conceitos/gerenciador-de-recursos-com-handles), [ECS próprio](/conceitos/ecs-proprio-em-jogos) |
| Imagem | Desenho, grafo de quadro, materiais | [Renderizador](/conceitos/abstracao-do-renderizador-em-jogos), [Render graph](/conceitos/render-graph-em-jogos), [Materiais](/conceitos/materiais-e-shaders-na-engine) |
| Jogo | Física, som, scripts, editor | [Física e áudio](/conceitos/integracao-com-fisica-e-audio), [Scripting](/conceitos/scripting-na-engine), [Editor](/conceitos/editor-da-engine) |
| Cuidado | Testes, versões, quando parar | [Testes](/conceitos/testes-de-uma-engine), [Versões](/conceitos/documentar-e-versionar-a-engine) |

Você não precisa de todos. Render graph e editor, por exemplo, só fazem sentido para quem já passou da 0.1. Tudo montado junto, em um jogo que roda, está no [projeto da mini game engine](/conceitos/projeto-mini-game-engine).

> [!nao] Estudar também é motivo
>
> Nem toda engine nasce para vender jogo. Se a sua é para aprender, escreva isso na folha: "pronta quando eu entender como funciona X". Muda o que entra, e evita comparar a sua com a Unreal, que tem centenas de pessoas e mais de vinte e cinco anos de trabalho.

> [!atencao] O recurso que ninguém pediu
>
> O sinal de perigo é a frase "já que estou mexendo aqui". Antes de começar qualquer peça nova, aponte a linha do jogo-alvo que precisa dela. Se não houver, anote em "depois" e volte ao que estava fazendo.
