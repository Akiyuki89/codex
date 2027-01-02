> [!definicao]
>
> **Nanite** é o sistema de geometria da Unreal que escolhe sozinho **quanto detalhe desenhar** em cada pedaço do modelo. **Lumen** é o sistema de iluminação que calcula, com o jogo rodando, **a luz que rebate** de uma superfície para outra e os reflexos.

> [!analogia] A renda e a parede amarela
>
> De longe, a toalha de **renda** é uma mancha clara: ninguém conta os pontos. Chegue perto, e cada laço aparece, mas só no canto que você olha. Na mesma sala, a **parede é amarela**. A toalha branca fica amarelada do lado de lá, e ninguém pintou nada: a luz bateu na parede antes.

```animacao
renda-e-parede-cpp
```

## Nanite: detalhe por pedaço

No jeito clássico, o artista faz três ou quatro versões do modelo, e o jogo [troca conforme a distância](/conceitos/culling-e-nivel-de-detalhe-lod). A troca é do objeto **inteiro**, e às vezes dá para ver o pulo.

O Nanite corta o modelo em grupos pequenos de triângulos, com vários níveis de cada um. A cada quadro, decide grupo por grupo. Uma estátua grande tem o pé detalhado, se você está perto do pé, e a cabeça leve. O alvo é um triângulo ter mais ou menos o tamanho de um ponto da tela. O que não aparece nem sai do disco.

Para ligar, marque **Enable Nanite Support** ao abrir a malha, ou selecione várias no *Content Browser* e use **Nanite, Enable**.

| Combina com Nanite (5.9) | Não combina |
| --- | --- |
| Malhas paradas, com muitos triângulos | Material transparente, como vidro e fumaça |
| Malhas com esqueleto | Rosto com *morph targets* |
| Folhas e recortes (*Masked*), com custo maior | Renderização *Forward* e VR |
| Muitas cópias do mesmo modelo | O plano gigante do céu |

Ele traz uma liberdade: usar o modelo detalhado sem fazer as versões à mão. O preço aparece em outro lugar, no tamanho do jogo no disco.

## Lumen: a luz que rebate

Acenda uma lâmpada sobre um tapete vermelho. O teto fica avermelhado. Isso é [luz global](/conceitos/oclusao-de-ambiente-e-luz-global), e antes era calculado durante horas e gravado em imagens. Se a porta abria, a luz gravada não mudava. O Lumen refaz a conta o tempo todo, um pouco por quadro.

Em projetos novos ele já vem ligado. A opção fica em **Project Settings, Rendering, Dynamic Global Illumination Method**. Há dois caminhos por dentro:

| | Por software | Por hardware |
| --- | --- | --- |
| Como | Uma versão simplificada da cena | Raios contra os triângulos de verdade |
| Pede | Placa com Shader Model 6 | Placa com ray tracing: RTX 2000, RX 6000 ou mais novas |
| Ponto forte | Custo menor com muitos objetos sobrepostos | Reflexos nítidos e personagens animados |
| Cuidado | Paredes com menos de 10 cm vazam luz | Custa mais em cenas grandes |

A documentação da Epic dá a ordem de grandeza nos consoles da geração atual: a qualidade **Epic** mira 30 quadros por segundo, com uns 8 ms para luz e reflexos em 1080p internos; a **High** mira 60. Compare com o seu [orçamento de 16,6 ms](/conceitos/orcamento-de-tempo-por-quadro-em-cpp): é muita coisa.

## Ligo ou não ligo?

```ramos
Como é o seu jogo?
Cenários realistas, PC e console novos -> Use os dois e acompanhe o custo
Desenho chapado, poucas cores -> Provavelmente nenhum dos dois
Celular ou VR -> Não; luz gravada e LOD comum
Computadores antigos no público -> Ofereça qualidade sem Lumen e teste nela
```

O "quem não pode" precisa ser planejado. Sem Lumen, a mesma cena fica escura nos cantos, porque faltam os rebatimentos. Confira cada nível de qualidade com os próprios olhos, mudando em **Settings, Engine Scalability Settings**.

## Ver por dentro

No canto da janela da fase, em **View Mode**, há visualizações do Nanite (triângulos, grupos) e do Lumen (a cena como ele a enxerga). Um buraco preto na visão do Lumen explica uma sala escura melhor do que uma tarde mexendo em lâmpadas.

Para o custo, o console ajuda: `stat unit` mostra o tempo do jogo e da placa, e `stat gpu` separa por etapa. Os valores dependem da sua máquina, e por isso não há número medido nesta página.

> [!nao] E as sombras e as luzes?
>
> Dois parentes costumam vir juntos. **Virtual Shadow Maps** dá sombras nítidas que acompanham o detalhe do Nanite. **MegaLights** permite muitas luzes com sombra ao mesmo tempo, e desde a 5.8 a Epic o trata como pronto para produção.

> [!atencao] A tecnologia como desculpa
>
> Ligar tudo e torcer não substitui cuidado. Mil malhas com materiais diferentes, folhas recortadas umas sobre as outras e uma luz em cada poste derrubam qualquer placa. Meça na máquina **mais fraca** que você quer atender, cedo, com a fase mais cheia.
