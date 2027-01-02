> [!definicao]
>
> Um **portfólio** é a página que mostra o que você sabe fazer. Para quem programa jogos, são poucos projetos, cada um com vídeo, código e uma explicação curta das escolhas. Quem avalia tem muitas páginas para ver e pouco tempo. A sua precisa responder rápido: **o que esta pessoa faz bem?**

> [!analogia] A vitrine da costureira
>
> Ela tem quarenta peças na oficina: bainhas, remendos, vestidos pela metade. Na vitrine pendura **três**, prontas e passadas. Uma mostra o corte, outra o bordado, outra o caimento. Um vestido sem manga na vitrine não diz "em andamento". Diz que ela **não termina**.

```animacao
vitrine-da-costureira-cpp
```

## Escolher pela vaga

As [áreas](/conceitos/as-areas-gameplay-engine-graficos-rede-ia-e-ferramentas) procuram coisas diferentes. Os projetos deste módulo servem de ponto de partida:

| Você quer | Mostre | Destaque |
| --- | --- | --- |
| Gameplay | [Plataforma](/conceitos/projeto-plataforma-2d) ou o [jogo em Unreal](/conceitos/projeto-jogo-em-unreal-com-cpp) | Como o controle responde, regras testadas |
| Engine | [Mini engine](/conceitos/projeto-mini-game-engine), [física](/conceitos/projeto-motor-de-fisica-2d) | Divisão das peças, medições |
| Gráficos | [Renderizador](/conceitos/projeto-renderizador-por-software), depois um na GPU | Imagens antes e depois |
| Rede | [Multiplayer](/conceitos/projeto-jogo-multiplayer-com-servidor) | Vídeo com a [rede ruim](/conceitos/simular-rede-ruim-em-jogos) ligada |
| IA | [Tower defense](/conceitos/projeto-tower-defense), [roguelike](/conceitos/projeto-roguelike-com-masmorra-gerada) | O desenho de depuração na tela |
| Ferramentas | Editor de fases, [hot reload](/conceitos/recarregar-assets-com-o-jogo-aberto-hot-reload) | Quanto tempo alguém economiza |

Não copie o projeto da trilha e publique. Quem avalia reconhece projeto de curso. Mude a regra, acrescente o que faltava, conte o que deu errado no caminho. A parte sua é a que interessa.

## A página de um projeto

**De cima para baixo, na ordem em que a pessoa lê**

```fluxo
Vídeo | de 30 a 60 segundos, já com o jogo andando no primeiro
Uma frase | "Plataforma 2D em C++ e raylib, feita em 5 semanas, sozinho"
O que você fez | três itens, com verbo: escrevi, medi, corrigi
Uma dificuldade | o problema, o que tentou, o que resolveu, com número
Links | código, versão para jogar
```

O item que mais pesa é a **dificuldade**. "Fiz um sistema de física" não diz nada. Compare com um fato que dá para conferir, como este do nosso motor de física: "com vinte caixas, a pilha caía em dez segundos; guardei os empurrões do passo anterior e ela ficou de pé".

Em trabalho de equipe, separe: "éramos quatro; fiz a rede e o placar". Os outros estarão em outras entrevistas.

## O repositório que monta de primeira

Um `README.md` curto, com quatro partes:

```text
# Faísca: plataforma 2D
Um robô foge de aspiradores. C++23 e raylib.
![um segundo do jogo](foto.gif)

## Montar
cmake -B montagem && cmake --build montagem

## Onde olhar primeiro
src/jogo.h: as regras, sem janela. testes/: um robô joga a fase.

## Créditos
Som dos passos: autor, licença, link.
```

"Onde olhar primeiro" é gentileza que quase ninguém faz: a pessoa tem poucos minutos e precisa escolher onde abrir. Nos créditos, só entra arquivo cuja [licença](/conceitos/direitos-autorais-licencas-e-marcas) permite.

Agora o teste que pega a maioria dos problemas: **copiar para uma pasta limpa** e seguir o próprio README. Este exemplo tem um defeito comum, e a saída mostra só a linha do erro:

```bash
git clone -q jogo limpo && cd limpo
cmake -B montagem > /dev/null && cmake --build montagem
```

```text saída
limpo/main.cpp:1:10: fatal error: fase.h: No such file or directory
```

Na pasta de quem escreveu, tudo montava, porque `fase.h` estava lá. No `.gitignore` havia uma linha a mais. Para quem clonou, o projeto não existe. Melhor ainda é deixar a [integração contínua](/conceitos/integracao-continua-para-cpp) fazer esse teste a cada envio.

## Onde deixar

- **Uma página sua** com os três projetos, seu nome e como falar com você. Pode ser gratuita e sem enfeite.
- **O código** em um repositório público, sem senhas e sem arquivos que não são seus.
- **O jogo** no [itch.io](/conceitos/publicar-no-itch-io-e-em-outras-lojas), de preferência em versão que abre no [navegador](/conceitos/webassembly-com-emscripten-em-jogos).

Participar de uma [game jam](/conceitos/game-jams-aprender-com-prazo) rende um projeto com prazo, equipe e fim: três coisas que contam.

## Antes de mandar o link

- O vídeo começa no jogo, e não em um logotipo.
- Alguém que não programa entendeu do que se trata.
- Os links abrem em uma janela anônima.
- O repositório montou em uma pasta limpa.
- Você sabe explicar **cada linha** que está lá. É o assunto da [entrevista](/conceitos/entrevistas-para-programador-de-jogos).

> [!atencao] O eterno quase pronto
>
> Falta sempre um detalhe para publicar. Marque uma data, mostre para três pessoas e publique assim. Um portfólio no ar com dois projetos recebe resposta. O perfeito, guardado na sua máquina, não recebe nenhuma.
