> [!definicao]
>
> Este **glossário** junta os termos que aparecem em tutoriais, mensagens de erro e conversas de quem trabalha com 3D. Cada um tem uma explicação curta. Os que têm artigo próprio levam a ele.

> [!analogia] As palavras da feira
>
> Na primeira vez, "dúzia de treze", "xepa" e "na bacia" soam estranhos. Ninguém estuda antes de ir. Você ouve, pergunta uma vez, e na semana seguinte **já está usando**.

## A cena

| Termo | Em uma linha |
| --- | --- |
| Cena (*scene*) | O mundo: tudo o que está nela pode ser desenhado |
| Câmera | De onde se olha. Só decide o que aparece, e de que ângulo |
| Renderizador (*renderer*) | Quem transforma a cena em imagem |
| Quadro (*frame*) | Uma imagem. Sessenta por segundo dão movimento |
| Laço (*loop*) | A função que roda a cada quadro |
| Delta | O tempo desde o quadro anterior |
| Malha (*mesh*) | Forma mais aparência: o objeto que se vê |
| [Grupo](/conceitos/group-no-threejs) | Uma caixa invisível para mover várias coisas juntas |
| Grafo de cena | A árvore de pais e filhos |
| Espaço local e do mundo | Posição em relação ao pai, e em relação a tudo |
| Pivô | O ponto em torno do qual o objeto gira |

## A forma

| Termo | Em uma linha |
| --- | --- |
| Vértice | Um ponto, com posição e outras informações |
| Face | Um triângulo entre três vértices |
| Aresta (*edge*) | A linha entre dois vértices |
| [Geometria](/conceitos/buffergeometry) | A lista de vértices e faces |
| Topologia | O jeito como as faces se ligam |
| Low poly | Forma com poucas faces |
| [Normal](/conceitos/normais-no-threejs) | A seta que diz para onde a superfície está virada |
| [UV](/conceitos/uv-no-threejs) | O endereço de cada vértice na imagem |
| Índice | A lista que deixa vértices serem reaproveitados |
| Morph target | Outra versão da mesma forma, para misturar |
| Primitiva | Forma pronta: caixa, esfera, cilindro |

## A aparência

| Termo | Em uma linha |
| --- | --- |
| Material | A regra de como a superfície reage à luz |
| Textura | A imagem colada na forma |
| Texel | Um ponto da textura |
| [Mipmap](/conceitos/filtros-e-mipmaps) | Cópias menores da textura, para usar de longe |
| PBR | Material que imita a física da luz, com metal e rugosidade |
| Rugosidade (*roughness*) | De 0, espelho, a 1, giz |
| Mapa de normais (*normal map*) | Relevo de mentira, feito na luz |
| Oclusão ambiente (AO) | O escurinho dos cantos |
| Emissivo | Que parece aceso |
| Alfa (*alpha*) | O quanto é opaco |
| Sprite | Um retângulo que sempre olha para a câmera |

## A luz e a cor

| Termo | Em uma linha |
| --- | --- |
| HDR, HDRI | Imagem com claridade de verdade, usada como luz |
| Mapa de ambiente | O que está em volta, para refletir |
| IBL | Iluminar usando uma imagem |
| [Tone mapping](/conceitos/tone-mapping) | Encaixar claridade forte no que a tela mostra |
| sRGB e linear | Cor para a tela, e cor para fazer contas |
| Mapa de sombra | Foto da cena tirada pela luz |
| Lightmap | Luz calculada antes e gravada em imagem |
| Assar (*bake*) | Calcular uma vez e guardar em textura |
| Fresnel | O brilho maior nas bordas de uma superfície |

## A placa de vídeo

| Termo | Em uma linha |
| --- | --- |
| GPU | A placa: milhares de contas pequenas ao mesmo tempo |
| WebGL e WebGPU | As portas do navegador para a placa: a antiga e a nova |
| [Shader](/conceitos/o-que-e-um-shader) | Programa que roda na placa |
| Vertex shader | Decide onde fica cada vértice |
| Fragment shader | Decide a cor de cada pixel |
| Uniform | Valor igual para todos: tempo, cor |
| Attribute | Valor de cada vértice |
| Varying | Valor que vai do vértice ao pixel, misturado no caminho |
| GLSL, WGSL, TSL | As linguagens: do WebGL, do WebGPU, e a do Three.js |
| [Draw call](/conceitos/draw-calls) | Um pedido de desenho |
| Instância | Uma cópia barata, no mesmo pedido |
| Buffer | Um pedaço de memória |
| Mapa de profundidade | A distância de cada pixel |
| Render target | Uma imagem em que se desenha, em vez da tela |
| Passada (*pass*) | Uma volta de desenho sobre a imagem |
| Compute shader | Programa da placa que não desenha: só calcula |
| Overdraw | Pintar o mesmo pixel várias vezes |

## A câmera

| Termo | Em uma linha |
| --- | --- |
| Campo de visão (FOV) | A abertura, em graus |
| Near e far | A distância mínima e a máxima visíveis |
| Frustum | O tronco de pirâmide que a câmera enxerga |
| Culling | Não desenhar o que não aparece |
| [LOD](/conceitos/lod-no-threejs) | Versão mais simples quando está longe |
| Z-fighting | Duas superfícies no mesmo lugar, piscando |
| NDC | A tela de -1 a 1, sem pixels |

## O movimento

| Termo | Em uma linha |
| --- | --- |
| Interpolação (*lerp*) | Um ponto entre dois valores |
| Easing | A curva de aceleração |
| [Quaternion](/conceitos/quaternions) | Um giro guardado em quatro números |
| Rig, esqueleto | Os ossos que mexem a malha |
| Skinning | A pele que segue os ossos |
| Clipe | Uma animação gravada |
| IK | A mão vai ao alvo, e o braço se ajeita |
| Raycast | Uma linha reta que pergunta no que bateu |

## Arquivos e mundo real

| Termo | Em uma linha |
| --- | --- |
| glTF e GLB | O formato padrão da web: aberto em partes, ou em um arquivo só |
| Draco e Meshopt | Compressão da forma |
| KTX2 | Textura que continua comprimida dentro da placa |
| USDZ | O formato da AR do iPhone |
| Fotogrametria | Modelo feito a partir de fotos |
| Gaussian splatting | Cena feita de manchas coloridas, a partir de fotos |
| VR e AR | Entrar na cena, e trazer a cena para a sala |

> [!atencao] Pergunte com exemplo
>
> "O que é normal?" rende uma resposta vaga. "Por que a esfera de 8 lados parece facetada?" leva à mesma palavra, e você **não esquece** mais.
