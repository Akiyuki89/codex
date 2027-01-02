> [!definicao]
>
> Em um estúdio, "programador" se divide em **áreas**. Ninguém sabe todas a fundo. Conhecer o mapa ajuda a escolher o que estudar e a entender os anúncios de vaga.

> [!analogia] A oficina por dentro
>
> Um corta a madeira, outro faz a **engrenagem**, outro pinta, outro ensina o boneco a andar. E há um, no fundo, que só faz **martelos melhores** para os outros. Tire esse, e todos ficam lentos.

```animacao
oficina-por-dentro-cpp
```

## O mapa

| Área | Faz | Estude |
| --- | --- | --- |
| **Gameplay** | Pulo, armas, missões, câmera | Estados, vetores, sentir o controle |
| **Engine** | O chão de tudo: memória, arquivos, tempo | Memória, concorrência, medição |
| **Gráficos** | Luz, sombra, efeitos | Álgebra linear, shaders, GPU |
| **Física** | Colisão, veículos, tecido | Cálculo, integração, otimização |
| **Rede** | Partidas à distância | Latência, predição, segurança |
| **IA** | Inimigos, aliados, multidões | Busca de caminho, decisões |
| **Áudio** | Som no espaço, mistura | Sinais, threads |
| **Ferramentas** | Editor, importadores, automação | Interfaces, ouvir os colegas |
| **Interface** | Menus, telas, idiomas | Layout, acessibilidade |
| **Build e servidores** | Compilar, testar, publicar | CMake, integração contínua |

## Experimente antes de escolher

Um fim de semana para cada uma que chamar atenção:

| Área | Tarefa de fim de semana |
| --- | --- |
| Gameplay | Um pulo gostoso, com [tolerância na beirada](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer) |
| Gráficos | Um [raycaster](/conceitos/projeto-raycaster-ao-estilo-dos-anos-90) |
| Engine | Um [alocador](/conceitos/alocadores-arena-pool-e-stack-em-cpp) medido contra o `new` |
| Rede | Dois quadradinhos em duas janelas |
| IA | Um inimigo que [acha o caminho](/conceitos/busca-de-caminho-em-jogos) |
| Ferramentas | Um editor de fases que salva em arquivo |

A que você terminar **sem perceber a hora** passar diz mais que qualquer teste.

## Quem procura quem

Gameplay, interface e ferramentas têm mais vagas de entrada. Gráficos, engine e rede têm menos gente e pedem mais estudo antes. Muita gente entra por gameplay e, dois anos depois, muda.

## Em forma de T

**Como crescer**

```fluxo
Um pouco de tudo -> Um jogo pequeno terminado -> Uma área a fundo -> Conversar bem com as vizinhas
```

Largura para entender os outros. Profundidade para ser chamado.

> [!nao] E C++?
>
> Gameplay pode ser quase todo em Blueprints, C# ou scripts. Engine, gráficos, física e consoles são o território do C++. Saber as duas pontas deixa você escolher.

> [!atencao] Não se case cedo
>
> Escolher "gráficos" antes de ter feito um jogo inteiro é escolher pelo brilho. Termine algo pequeno primeiro. Você vai descobrir de que parte gosta pela que **não** quis largar.
