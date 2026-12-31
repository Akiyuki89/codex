## o-que-e-o-threejs
- Three.js é uma biblioteca de JavaScript para desenhar 3D em uma página.
- Você descreve objetos, luzes e câmera; ela conversa com a placa de vídeo.
- Uma cena é uma árvore de objetos comuns de JavaScript.
- Física, regras de jogo e modelagem não vêm no pacote.
- É gratuita, de código aberto e usa a licença MIT.

## como-o-3d-vira-pixels
- Toda forma é feita de triângulos, e cada triângulo, de três pontos.
- A câmera transforma cada ponto 3D em uma posição na tela.
- Rasterizar é descobrir quais pixels cada triângulo cobre.
- Cada pixel recebe uma cor conforme o material e a luz.
- O pixel mais perto da câmera vence o que está atrás.

## cpu-e-gpu
- A CPU roda o seu JavaScript e decide o que desenhar.
- A GPU calcula pontos e pixels, milhares ao mesmo tempo.
- Cada pedido de desenho da CPU para a GPU se chama draw call.
- Muitos pedidos pequenos cansam a CPU; muitos pixels cansam a GPU.
- Enviar dados uma vez e reutilizá-los é o caminho rápido.

## webgl-e-webgpu
- WebGL e WebGPU são as APIs do navegador que falam com a placa de vídeo.
- WebGL 2 funciona em praticamente todo navegador atual.
- WebGPU é mais nova, prepara o trabalho antes e também faz cálculos gerais.
- No Three.js, cada uma tem o seu renderizador.
- O renderizador de WebGPU volta sozinho para WebGL 2 quando precisa.

## threejs-babylon-playcanvas-e-spline
- Three.js é uma biblioteca de desenho, a mais livre das quatro.
- Babylon.js é um motor de jogos completo em código.
- PlayCanvas junta um motor aberto e um editor na nuvem.
- Spline é uma ferramenta visual, para quem desenha mais do que programa.
- O formato glTF permite levar modelos de um para outro.

## quando-usar-3d
- 3D vale quando girar, medir ou explorar ajuda a entender.
- Para enfeite, CSS, SVG, foto ou vídeo costumam bastar.
- Uma cena mínima soma cerca de 139 kB comprimidos de JavaScript.
- Modelos e texturas pesam muito mais que a biblioteca.
- Toda cena precisa de um plano para quem não consegue vê-la.

## threejs-com-vite
- Vite serve os arquivos no seu computador e junta tudo para publicar.
- Dois comandos instalam o Three.js e o Vite.
- Modelos e imagens ficam na pasta public.
- O arquivo palco.js guarda câmera, luz, renderizador e o laço de animação.
- npx vite build gera a pasta que vai para o servidor.

## threejs-com-import-map
- Import map é uma lista que liga um nome curto a um endereço.
- Ele precisa vir antes de qualquer script de módulo.
- Biblioteca e addons devem ter a mesma versão.
- three.min.js não existe mais desde a versão r161.
- É bom para estudar e mostrar; para um projeto, prefira o Vite.

## threejs-com-typescript
- Os tipos vêm em um pacote separado, o @types/three.
- As versões de three e @types/three precisam combinar.
- O Vite roda TypeScript, mas não confere os tipos; quem confere é o tsc.
- instanceof transforma um objeto genérico em uma malha conhecida.
- Declarar a geometria e o material da malha evita conversões depois.

## addons-do-threejs
- Addons são extras oficiais que vêm junto com o pacote three.
- Importe de three/addons, com o caminho completo e o final .js.
- Cada um entra no projeto só quando você importa.
- Eles mudam mais que o núcleo e podem sair de uma versão para outra.
- Pacotes de terceiros são instalados à parte.

## versoes-do-threejs
- r188 e 0.188.0 são a mesma versão.
- Qualquer número novo pode mudar nomes e aparências.
- O npm trava em 0.188 mesmo com o acento circunflexo.
- Avisos de função antiga duram dez versões; depois ela some.
- O guia de migração lista o que mudou, versão por versão.

## canvas-na-pagina-no-threejs
- O renderizador desenha em um canvas, um elemento comum do HTML.
- Você pode deixar que ele crie o canvas ou entregar um que já está na página.
- O CSS manda no espaço ocupado; setSize manda na quantidade de pixels.
- alpha true deixa ver o que está atrás da cena.
- Dê ao canvas um papel e uma descrição para leitores de tela.

## tela-responsiva-no-threejs
- Ao mudar o tamanho, atualize a proporção da câmera e os pixels do renderizador.
- Depois de mexer na câmera, chame updateProjectionMatrix.
- ResizeObserver percebe mudanças no elemento, e não só na janela.
- O campo de visão é vertical: em tela estreita, os lados são cortados.

## pixel-ratio
- devicePixelRatio diz quantos pixels reais há em cada pixel do CSS.
- O custo cresce com o quadrado: razão 3 pede nove vezes mais pixels.
- Limitar a 2 quase não muda a imagem e alivia muito a placa.
- Chame setPixelRatio antes de setSize.

## orbitcontrols
- OrbitControls move a câmera em volta de um ponto, o target.
- Os objetos ficam parados; quem anda é a câmera.
- Com enableDamping, chame update a cada quadro.
- Limite distância e ângulo para ninguém entrar no objeto ou no chão.
- Ele captura a rolagem e o toque sobre o canvas.

## eixos-grade-e-ajudantes
- Helpers são desenhos de apoio que entram na cena como qualquer objeto.
- Nos eixos, vermelho é X, verde é Y e azul é Z.
- A grade mostra o chão e dá noção de tamanho.
- Alguns precisam de update quando o objeto muda.
- Tire todos antes de publicar.

## tela-preta-no-threejs
- Comece pelo console; um erro ali encerra a investigação.
- Troque a cor do fundo para saber se o desenho está acontecendo.
- Um material que não depende de luz separa os problemas.
- Câmera dentro do objeto e objeto gigante são causas comuns.
- Modelos carregam depois; a cena pode ter sido desenhada antes.

## espaco-3d
- X cresce para a direita, Y para cima e Z na sua direção.
- O centro do mundo é (0, 0, 0), chamado de origem.
- Negativo não é errado: é o outro lado.
- O Blender usa Z para cima, e a exportação em glTF converte.

## unidades-no-threejs
- A unidade do Three.js é um número sem nome.
- Por convenção, 1 vale um metro, como no glTF e na realidade virtual.
- Física, luzes e óculos de VR esperam metros.
- Números muito grandes perdem precisão e tremem.
- Ângulos são em radianos, e tempo, em segundos ou milissegundos.

## vector3
- Vector3 guarda x, y e z.
- O mesmo tipo serve para um ponto, uma direção ou uma escala.
- Quase todo método muda o próprio vetor.
- Use clone para ter uma cópia e copy para passar os valores.
- Não crie vetores dentro do laço de animação.

## somar-e-normalizar-vetores-no-threejs
- Destino menos origem dá o vetor que liga os dois.
- length diz o tamanho; distanceTo mede direto entre dois pontos.
- normalize mantém a direção e deixa o tamanho em 1.
- Direção vezes velocidade vezes tempo é o passo do quadro.
- Sem normalizar, andar na diagonal fica 41% mais rápido.

## produtos-de-vetores-no-threejs
- dot devolve um número: 1 mesmo lado, 0 de lado, -1 oposto.
- Os dois vetores precisam estar normalizados para essa leitura.
- Com dot se sabe quem está na frente e quanta luz bate.
- cross devolve um vetor perpendicular aos outros dois.
- Trocar a ordem do cross inverte o resultado.

## graus-e-radianos-no-threejs
- As rotações do Three.js são em radianos.
- Meia volta é π, e um quarto de volta é π dividido por 2.
- degToRad converte graus em radianos.
- O fov da câmera é a exceção: ele é em graus.

## angulos-de-euler
- Euler guarda três giros: em X, em Y e em Z.
- A ordem dos giros muda o resultado; o padrão é XYZ.
- Para câmera em primeira pessoa, use a ordem YXZ.
- Com um eixo a 90 graus, dois giros viram o mesmo: é o gimbal lock.

## quaternions
- Um quaternion guarda um giro como eixo e ângulo misturados em quatro números.
- Você nunca escreve os quatro à mão; usa métodos que os calculam.
- setFromAxisAngle cria um giro em volta de qualquer eixo.
- Multiplicar combina giros, e a ordem importa.
- rotation e quaternion do objeto andam sempre juntos.

## lookat
- lookAt vira o objeto uma vez; para seguir, chame a cada quadro.
- Malhas viram o lado +Z para o alvo; câmeras e luzes viram o -Z.
- O alvo é um ponto do mundo, e não uma direção.
- A propriedade up decide onde fica o lado de cima.
- Dentro de um pai com escala diferente por eixo, o resultado sai errado.

## lerp-e-slerp
- lerp acha um valor entre dois, conforme uma fração de 0 a 1.
- Funciona com números, posições e cores.
- slerp faz o mesmo com giros, em velocidade constante.
- A fração muda com o tempo; se ela for fixa, nada anda.
- Curvar a fração cria aceleração e freada.

## suavizar-sem-depender-do-fps
- Um lerp fixo por quadro corre mais em telas de 120 ou 144 Hz.
- damp usa o tempo do quadro e dá o mesmo resultado em qualquer tela.
- O terceiro número do damp é a pressa: maior chega antes.
- Para posição, use a fração 1 menos exponencial de menos pressa vezes delta.
- Limite o delta para a aba que ficou em segundo plano.

## matrizes-no-threejs
- Uma Matrix4 guarda posição, giro e escala em 16 números.
- O Three.js monta a matriz a cada quadro a partir de position, quaternion e scale.
- matrix vale em relação ao pai; matrixWorld, em relação ao mundo.
- compose junta as três partes, e decompose separa.
- A ordem da multiplicação importa e é lida da direita para a esquerda.

## espaco-local-e-do-mundo
- position é sempre em relação ao pai.
- getWorldPosition diz onde o objeto está no mundo.
- localToWorld e worldToLocal convertem pontos de um espaço para o outro.
- Chame updateWorldMatrix antes de converter, se algo acabou de mudar.

## project-e-unproject
- project leva um ponto do mundo para uma caixa que vai de -1 a 1.
- Uma conta curta transforma esse valor em pixels.
- z maior que 1 indica que o ponto está fora do alcance ou atrás da câmera.
- unproject faz o caminho de volta, mas precisa de uma profundidade.
- Para clicar em objetos, use o Raycaster.

## mathutils
- clamp prende um valor entre um mínimo e um máximo.
- mapLinear converte uma faixa de valores em outra.
- randFloat e randInt sorteiam entre dois números.
- seededRandom sorteia sempre igual para a mesma semente.
- euclideanModulo e pingpong servem para ciclos.

## posicao-rotacao-e-escala
- Todo objeto da cena herda position, rotation e scale de Object3D.
- position é em relação ao pai, rotation é em radianos e scale é um multiplicador.
- translateX e rotateY agem nos eixos do próprio objeto.
- Escala negativa espelha; escala zero esmaga e dá problema.

## mesh-line-points-e-sprite
- Mesh preenche triângulos e é o que você usa quase sempre.
- Line liga os pontos em sequência; LineSegments liga de dois em dois.
- Points desenha um quadradinho em cada ponto.
- Sprite é uma imagem plana que sempre encara a câmera.
- A espessura de linha comum fica em um pixel.

## group-no-threejs
- Group não tem forma nem material; ele só segura filhos.
- Mover, girar, escalar ou esconder o grupo afeta todos os filhos.
- As posições dos filhos são contadas a partir do grupo.
- Agrupar organiza o código, mas não reduz os pedidos de desenho.

## pais-e-filhos-no-threejs
- Um filho segue a posição, o giro e a escala do pai.
- Cada objeto tem um pai só; adicionar a outro pai o retira do primeiro.
- Eixos vazios separam a órbita do giro do planeta.
- attach troca de pai sem mudar o lugar no mundo.

## ponto-de-giro
- Um objeto gira em volta do ponto (0, 0, 0) da própria geometria.
- Mover a geometria com translate muda esse ponto para sempre.
- Um grupo como dobradiça funciona com qualquer modelo.
- A propriedade pivot, de 2026, muda o ponto sem criar grupo.

## percorrer-a-cena
- traverse chama a sua função para o objeto e todos os descendentes.
- children é só a primeira geração.
- getObjectByName devolve o primeiro com aquele nome, ou undefined.
- Confira isMesh antes de mexer no material.
- Não remova objetos durante o traverse.

## clonar-objetos-no-threejs
- clone copia o objeto e os filhos, com posição, giro e escala.
- Geometria e material são os mesmos do original, e não cópias.
- Para uma cor própria, clone também o material.
- Personagens com esqueleto pedem SkeletonUtils.clone.
- Para centenas de cópias iguais, use InstancedMesh.

## visibilidade-e-camadas
- visible false esconde o objeto e todos os filhos.
- Há 32 camadas, de 0 a 31; todos nascem na 0.
- Uma câmera vê os objetos que têm pelo menos uma camada em comum com ela.
- Camadas não passam de pai para filho.
- Um objeto invisível ainda pode ser encontrado pelo Raycaster.

## ordem-de-desenho
- Sólidos são desenhados antes dos transparentes.
- Transparentes vão do mais longe para o mais perto.
- renderOrder menor é desenhado antes.
- Ele muda a fila, e não a profundidade: sozinho, não põe nada na frente.
- depthTest false ignora o que já foi desenhado.

## nomear-e-remover-objetos
- name serve para achar; userData guarda o que você quiser.
- remove tira da cena, mas a memória da placa continua ocupada.
- Geometria, material e textura têm cada um o seu dispose.
- Só descarte o que mais ninguém usa.
- renderer.info mostra se a limpeza funcionou.

## classes-para-objetos-3d
- Uma classe junta a forma, os dados e o comportamento de um objeto.
- Três métodos bastam: construir, atualizar e descartar.
- Ela pode estender Group ou ter um grupo dentro.
- O laço de animação só chama atualizar em cada um.
- As medidas e regras puras podem ser testadas sem tela.

## matrizes-na-mao
- O Three.js atualiza as matrizes sozinho no momento de desenhar.
- Chame updateMatrixWorld se precisar do valor antes disso.
- matrixAutoUpdate false poupa conta em objetos que nunca se movem, se os pais também estiverem parados.
- Se você escrever na matriz, marque matrixWorldNeedsUpdate.
- Os ajustes gerais em Object3D estão obsoletos desde a r188.

## caixa-esfera-cilindro-e-plano
- BoxGeometry recebe largura, altura e profundidade.
- SphereGeometry e CylinderGeometry recebem raio, e não diâmetro.
- PlaneGeometry nasce em pé; deite com -90° em X para virar chão.
- Toda forma pronta nasce com o centro na origem.
- Para apoiar no chão, suba a peça metade da altura.

## geometrias-prontas
- O núcleo traz formas redondas, planas, com poucas faces e as que nascem de um desenho.
- CapsuleGeometry pede o raio e a altura só da parte reta.
- Os sólidos de poucas faces aceitam detalhe: icosaedro com detalhe vira esfera.
- A caixa de cantos arredondados é um addon: RoundedBoxGeometry.
- Os números usados ficam guardados em geometry.parameters.

## segmentos-da-geometria
- Toda forma curva é aproximada por triângulos planos.
- Segmentos demais pesam; de menos deixam a borda quadrada.
- Dobrar os dois números da esfera multiplica os triângulos por quatro.
- O contorno denuncia a falta de segmentos antes do meio.
- Só divida a caixa e o plano se for dobrar ou ondular a forma.

## texto-3d
- TextGeometry transforma letras em malha com espessura.
- Ela pede uma fonte em arquivo, carregada com FontLoader ou TTFLoader.
- O tamanho padrão é 100 unidades: passe size e depth.
- Confira se a fonte tem os acentos do português.
- Para rótulos e textos longos, HTML ou textura custam bem menos.

## contornos-e-arestas
- wireframe: true mostra todos os triângulos, com as diagonais.
- EdgesGeometry guarda só as quinas de verdade.
- O segundo número é o ângulo mínimo entre as faces, em graus.
- O contorno por fora se faz com uma cópia maior, vista pelo avesso.
- Linhas comuns têm sempre 1 pixel de espessura.

## buffergeometry
- Uma geometria é um conjunto de listas chamadas atributos.
- position guarda três números por ponto: x, y e z.
- Sem índice, cada três pontos formam um triângulo.
- Depois de mudar os números, marque needsUpdate = true.
- Mudou a forma, recalcule a esfera de limite, ou o objeto some.

## faces-e-indices
- A placa de vídeo só desenha triângulos, linhas e pontos.
- O índice é uma lista que diz quais pontos formam cada triângulo.
- A frente é o lado em que os pontos giram no sentido anti-horário.
- A caixa tem 24 pontos porque cada canto vale para três faces diferentes.
- Dividir o ponto alisa a quina; repetir o ponto deixa a quina viva.

## normais-no-threejs
- A normal é um vetor de tamanho 1, perpendicular à superfície.
- Quanto mais a normal aponta para a luz, mais claro o ponto.
- computeVertexNormals calcula as normais a partir dos triângulos.
- flatShading dá a cada face uma cor só.
- Sem normais, materiais com luz ficam pretos ou errados.

## uv-no-threejs
- UV são dois números por ponto: u na horizontal, v na vertical.
- (0, 0) é o canto de baixo à esquerda; (1, 1) é o de cima à direita.
- A placa estica a imagem entre os pontos.
- Mudar as UV escolhe um pedaço da imagem sem criar outra.
- Forma feita à mão nasce sem UV e mostra uma cor só.

## shape-e-extrudegeometry
- Shape é um contorno desenhado com moveTo, lineTo e curvas.
- ExtrudeGeometry dá espessura ao contorno, no sentido do eixo Z.
- Furos são outros contornos, guardados em shape.holes.
- O chanfro vem ligado e engorda a peça para fora.
- Um SVG pode virar Shape com o addon SVGLoader.

## curvas-e-tubegeometry
- CatmullRomCurve3 passa por todos os pontos que você der.
- t vai de 0 a 1, do começo ao fim da curva.
- getPointAt anda em passos iguais de distância; getPoint, não.
- getTangentAt diz para onde a curva aponta ali.
- TubeGeometry veste a curva com um cano.

## lathegeometry
- LatheGeometry gira um perfil em volta do eixo Y.
- O perfil é uma lista de Vector2: x é o raio, y é a altura.
- Só se desenha a metade direita, com x nunca negativo.
- Um perfil de baixo para cima deixa a frente para fora.
- A peça é uma casca sem espessura, a não ser que o perfil volte por dentro.

## deformar-vertices
- Deformar é ler cada ponto, calcular o novo lugar e escrever de volta.
- Só existe dobra onde existe ponto: divida a forma antes.
- Parta sempre da posição original, e não da já deformada.
- Depois de escrever, marque needsUpdate e refaça as normais.
- Com muitos pontos a cada quadro, a conta deve ir para o shader.

## terreno-com-ruido
- Ruído é um sorteio em que vizinhos têm valores parecidos.
- A altura de cada ponto do plano vem do ruído na posição dele.
- Camadas menores e mais fracas acrescentam os detalhes.
- A cor pode sair da altura: água, grama, pedra e neve.
- Uma semente fixa gera sempre o mesmo terreno.

## csg-no-threejs
- CSG cria formas somando, subtraindo e cruzando sólidos.
- O Three.js não traz isso; a biblioteca é three-bvh-csg.
- As peças viram Brush e a conta é feita por um Evaluator.
- Chame updateMatrixWorld depois de mover cada peça.
- As duas formas precisam ser fechadas, sem buracos.

## juntar-geometrias
- Cada malha custa um pedido de desenho; juntar reduz os pedidos.
- mergeGeometries recebe uma lista e devolve uma geometria.
- Mova cada geometria antes de juntar, com translate ou applyMatrix4.
- Todas precisam ter os mesmos atributos e todas ter índice, ou nenhuma.
- Depois de juntas, as peças não se mexem mais sozinhas.

## morph-targets
- Morph target é uma segunda posição para os mesmos pontos.
- morphTargetInfluences diz quanto de cada alvo entra na mistura.
- Todas as versões precisam da mesma quantidade de pontos, na mesma ordem.
- A mistura roda na placa de vídeo, e não no JavaScript.
- No Blender o nome é shape key, e o glTF já traz os alvos prontos.

## qual-material-usar
- O material decide a cor, o brilho e como a peça reage à luz.
- Comece pelo MeshStandardMaterial; ele é o padrão do mercado.
- MeshBasicMaterial ignora a luz e é o mais leve.
- MeshPhysicalMaterial faz vidro, verniz e tecido, e custa mais.
- Matcap e Basic funcionam em uma cena sem luz nenhuma.

## meshbasicmaterial
- MeshBasicMaterial mostra a cor pura, sem calcular luz.
- Funciona em cena sem nenhuma luz.
- É o material mais leve para a placa de vídeo.
- Sem sombreado, uma esfera parece um círculo.
- Com a luz já pintada na imagem, serve até para cenas realistas.

## lambert-e-phong
- Lambert é fosco: só importa o ângulo entre a superfície e a luz.
- Phong soma um ponto de brilho, que depende de onde você olha.
- shininess aperta o brilho; specular dá a cor dele.
- Os dois são mais leves que o Standard e menos realistas.
- Não misture os dois modelos na mesma cena sem motivo.

## meshstandardmaterial
- roughness vai de 0, espelho, a 1, fosco.
- metalness diz se é metal: use 0 ou 1, quase nunca o meio.
- O metal quase não tem cor própria: ele mostra o que está em volta.
- Sem mapa de ambiente, metal liso fica escuro e sem graça.
- Os mesmos dois valores existem no Blender e no glTF.

## meshphysicalmaterial
- É o MeshStandardMaterial com camadas que você liga uma a uma.
- transmission faz vidro; thickness e ior entortam o que está atrás.
- clearcoat põe um verniz por cima, como na lataria do carro.
- sheen dá o contorno claro do veludo e do pano.
- Vidro obriga a cena a ser desenhada mais de uma vez.

## toon-normal-e-matcap
- MeshToonMaterial pinta a luz em degraus, como em um desenho.
- O gradientMap define quantos degraus e quais tons.
- MeshNormalMaterial pinta a direção da superfície e serve para conferir.
- MeshMatcapMaterial tira a luz pronta de uma imagem de bola.
- Matcap é leve e bonito, mas a luz gira junto com a câmera.

## materiais-de-linhas-pontos-e-sprites
- LineBasicMaterial desenha linhas de 1 pixel, seja qual for o linewidth.
- Para linha grossa, use Line2 com LineMaterial, dos addons.
- Linha tracejada precisa de computeLineDistances.
- PointsMaterial tem size em unidades; sizeAttenuation diminui o que está longe.
- SpriteMaterial pinta uma placa que sempre olha para a câmera.

## cor-e-espaco-de-cor
- A cor pode ser escrita como nome, #hex, hsl ou número.
- As imagens e o CSS usam sRGB; a conta de luz usa valores lineares.
- O Three.js converte sozinho as cores que você escreve.
- Textura de cor precisa de colorSpace = SRGBColorSpace.
- Texturas de dados, como normal e aspereza, ficam sem isso.

## transparencia-no-threejs
- opacity só funciona com transparent: true.
- Os transparentes são desenhados por último, do mais longe ao mais perto.
- A distância é medida até o centro do objeto, e daí vêm os erros.
- depthWrite: false resolve partículas e vidros que se escondem.
- Folha e grade não precisam de mistura: use alphaTest.

## lados-da-face
- Por padrão, só a frente de cada triângulo é desenhada.
- Isso economiza metade do trabalho em objetos fechados.
- DoubleSide desenha os dois lados; BackSide, só o verso.
- BackSide serve para ver por dentro: céu, sala, contorno.
- O Raycaster respeita o lado: um clique no verso não acerta.

## z-fighting
- Cada pixel guarda a profundidade do que foi pintado nele.
- Duas faces na mesma profundidade empatam, e o vencedor muda a cada pixel.
- A precisão é boa perto da câmera e ruim longe.
- Aumentar o near ajuda muito mais que diminuir o far.
- Afastar as peças um pouco resolve a maioria dos casos.

## blending-no-threejs
- Blending é a conta entre a cor nova e a que já está na tela.
- NormalBlending cobre conforme a opacidade.
- AdditiveBlending soma: fogo, laser, faísca, estrela.
- MultiplyBlending escurece, como vidro colorido ou sombra.
- Somar e multiplicar não dependem da ordem dos objetos.

## recorte-com-planos
- Um plano de recorte esconde tudo o que fica de um dos lados.
- Ele não muda a geometria: só deixa de pintar.
- renderer.clippingPlanes corta a cena inteira.
- material.clippingPlanes corta uma peça e exige localClippingEnabled.
- O corte mostra uma casca oca, sem tampa.

## stencil-no-threejs
- O stencil é um número inteiro guardado em cada pixel da tela.
- Um objeto escreve o número; outro só pinta onde o número combina.
- Peça stencil: true ao criar o renderizador; vem desligado.
- A máscara tem de ser desenhada antes, com renderOrder.
- Portal, mira, tampa de corte e contorno usam essa ideia.

## carregar-textura
- Textura é uma imagem entregue à placa de vídeo para cobrir uma forma.
- TextureLoader baixa o arquivo; load não espera, loadAsync espera.
- Foto de cor pede colorSpace = SRGBColorSpace.
- O arquivo fica na pasta public, e o endereço começa com barra.
- Sem tratar o erro, a peça fica preta e ninguém avisa o usuário.

## repetir-e-girar-texturas
- repeat diz quantas vezes a imagem cabe em cada direção.
- Sem RepeatWrapping, a borda da imagem se estica em riscos.
- offset desloca; rotation gira em radianos, em volta de center.
- Cada textura do material tem os seus próprios valores.
- Só emenda bem a imagem feita para se repetir (seamless).

## filtros-e-mipmaps
- magFilter age quando a imagem está ampliada; minFilter, quando está reduzida.
- LinearFilter suaviza; NearestFilter mostra os pixels, bom para pixel art.
- Mipmaps são cópias menores da imagem, prontas para a distância.
- Anisotropia deixa nítido o chão visto de lado.
- Mipmaps gastam um terço a mais de memória.

## mapas-de-cor-normal-e-metal
- map é a cor, sem sombra nenhuma pintada.
- normalMap finge relevo mudando a direção da superfície.
- roughnessMap e metalnessMap dizem onde brilha e onde é metal.
- Só o mapa de cor leva SRGBColorSpace.
- Aspereza é lida do canal verde e metal, do azul: um arquivo serve aos dois.

## oclusao-relevo-e-deslocamento
- aoMap escurece as frestas onde a luz do ambiente não chega.
- bumpMap finge relevo a partir de uma imagem de altura em cinza.
- displacementMap move os pontos da malha de verdade.
- Deslocamento sem muitos segmentos não aparece.
- aoMap não muda a luz direta do sol, só a do ambiente.

## transparencia-por-imagem
- Um PNG guarda um quarto valor por pixel, o alfa.
- Com alphaTest, o pixel é jogado fora ou fica sólido.
- Com transparent, ele se mistura com o fundo.
- alphaMap usa uma segunda imagem, em cinza, só para o recorte.
- A borda clara vem da cor escondida nos pixels invisíveis.

## texturas-livres
- Poly Haven e ambientCG oferecem materiais em CC0.
- CC0 deixa usar, mudar e vender, sem obrigação de citar.
- Baixe em 1K para a web; 4K e 8K são para filme.
- Prefira JPG, e o mapa de normais do tipo OpenGL.
- Imagem de busca na internet tem dono: não use.

## canvas-como-textura
- Todo canvas 2D pode virar textura com CanvasTexture.
- Serve para texto, placar, gráfico e desenho gerado.
- Mudou o desenho, marque needsUpdate = true.
- Desenhe em tamanho maior que o da tela para o texto ficar nítido.
- Atualizar a cada quadro custa: só redesenhe quando algo mudar.

## video-como-textura
- VideoTexture recebe um elemento video e se atualiza sozinha.
- Vídeo com som só começa depois de um clique.
- Com muted e playsInline, ele pode começar sozinho.
- A webcam funciona do mesmo jeito, com a permissão da pessoa.
- Pause o vídeo que ninguém está vendo.

## texturas-de-dados
- DataTexture é montada com um array, sem imagem nenhuma.
- O padrão são quatro números por ponto: vermelho, verde, azul e alfa.
- A primeira linha da lista fica embaixo.
- Já nasce com NearestFilter e sem mipmaps.
- Serve também para levar números a um shader.

## atlas-de-texturas
- Atlas é uma imagem grande com muitas pequenas dentro.
- Peças com o mesmo material podem virar um pedido de desenho.
- Cada peça escolhe o seu pedaço pelas UV.
- Deixe uma folga entre os desenhos, ou um vaza no outro.
- Uma folha de quadros faz animação, trocando o offset.

## ktx2
- JPG e PNG são abertos por inteiro antes de ir para a placa.
- KTX2 fica comprimido na memória da placa, de 4 a 8 vezes menor.
- O KTX2Loader converte para o formato que cada aparelho entende.
- ETC1S gera arquivo pequeno; UASTC preserva detalhe.
- Mapas de normais pedem UASTC.

## tamanho-e-memoria-de-texturas
- A memória na placa depende dos pixels, e não do peso do arquivo.
- A conta: largura x altura x 4 bytes, mais um terço dos mipmaps.
- Dobrar o lado quadruplica a memória.
- Potência de dois deixou de ser obrigatória, e continua útil.
- Chame dispose nas texturas que saíram de cena.

## luz-ambiente-e-hemisferio
- AmbientLight soma a mesma luz em todo lugar.
- Sozinha, ela apaga o volume e deixa a cena chapada.
- HemisphereLight mistura a cor do céu e a do chão conforme a face.
- As duas são baratas e não fazem sombra.
- Use pouco, para o lado escuro não virar preto.

## luz-direcional
- Os raios da DirectionalLight são paralelos, como os do sol.
- A direção vai da position até o target.
- Longe ou perto dá o mesmo resultado: não há enfraquecimento.
- Se o target sair da origem, ele precisa estar na cena.
- É a luz mais usada para cenas abertas.

## luz-pontual
- PointLight ilumina em todas as direções a partir de um ponto.
- A luz cai com o quadrado da distância: o dobro longe, um quarto da luz.
- distance é o alcance máximo; 0 quer dizer sem limite.
- Muitas luzes pesam: cada uma entra na conta de cada pixel.
- Sombra de PointLight é cara, porque desenha seis vistas.

## luz-spot
- SpotLight ilumina dentro de um cone que aponta para o target.
- angle é a metade da abertura, em radianos, até 90 graus.
- penumbra vai de 0, borda dura, a 1, borda bem macia.
- A força cai com o quadrado da distância, como na PointLight.
- map projeta uma imagem, como um projetor de slides.

## luz-de-area
- RectAreaLight emite luz de um retângulo, e não de um ponto.
- Precisa de RectAreaLightUniformsLib.init() antes de usar.
- Só ilumina MeshStandardMaterial e MeshPhysicalMaterial.
- Não faz sombra.
- Aumentar a área com a mesma intensidade aumenta a luz total.

## unidades-de-luz
- Lúmen é toda a luz que sai da lâmpada; está na caixa.
- Candela é a força em uma direção: é a intensity da PointLight.
- Lux é o que chega na superfície: é a intensity da DirectionalLight.
- power converte lúmens para você.
- Valores reais pedem ajuste de exposição, como em uma câmera.

## mapa-de-ambiente-e-hdri
- HDRI é uma foto em 360 graus que guarda a força real da luz.
- scene.environment ilumina e reflete em todos os materiais PBR.
- HDRLoader é o nome atual do antigo RGBELoader.
- Um arquivo de 1K basta para iluminar.
- O mapa não faz sombra: some uma luz direcional.

## fundo-da-cena
- background aceita cor, imagem comum, foto em 360 graus ou seis fotos.
- Fundo e iluminação são ajustes separados.
- backgroundBlurriness desfoca e disfarça uma foto pequena.
- alpha: true deixa a página aparecer por trás.
- O fundo nunca é atingido por luz nem por neblina.

## tone-mapping
- A tela só mostra de 0 a 1; a cena passa disso fácil.
- Sem tone mapping, tudo acima de 1 vira branco chapado.
- ACES dá contraste de cinema; AgX e Neutral respeitam mais a cor.
- toneMappingExposure clareia ou escurece tudo.
- toneMapped: false tira um material da conta.

## reflexos-no-threejs
- O mapa de ambiente reflete o cenário, e não os vizinhos.
- Reflector é um espelho plano perfeito e desenha a cena de novo.
- CubeCamera fotografa em volta e serve para objetos curvos.
- Atualize a câmera cúbica só quando algo mudar.
- Um reflexo aproximado quase sempre convence.

## neblina-no-threejs
- Fog mistura a cor do objeto com a da neblina conforme a distância.
- Fog usa começo e fim; FogExp2 usa uma densidade.
- A cor da neblina e a do fundo devem ser iguais.
- Ela disfarça o ponto em que a câmera para de ver.
- Material com fog: false fica de fora.

## como-a-sombra-e-calculada
- A cena é desenhada antes do ponto de vista da luz.
- Essa imagem guarda distâncias, e não cores: é o mapa de sombra.
- Um ponto mais longe que o valor guardado está na sombra.
- O mapa tem pixels, e por isso a borda pode sair em degraus.
- Cada luz com sombra é pelo menos um desenho a mais por quadro.

## ligar-sombras-no-threejs
- Ligue renderer.shadowMap.enabled.
- Ligue castShadow na luz.
- Ligue castShadow em quem faz a sombra.
- Ligue receiveShadow em quem recebe a sombra.
- Em modelos, percorra as peças: o grupo não repassa o ajuste.

## camera-da-sombra
- A luz direcional enxerga uma caixa de 10 por 10 no começo.
- Fora da caixa não existe sombra.
- Os pixels do mapa se espalham pela caixa inteira.
- Caixa justa dá sombra nítida sem gastar mais.
- CameraHelper desenha a caixa na cena.

## tipos-de-sombra
- PCFShadowMap é o padrão e já dá borda macia.
- BasicShadowMap é o mais leve, com borda em degraus.
- VSMShadowMap borra mais e pode vazar luz.
- shadow.radius controla a largura do borrão.
- PCFSoftShadowMap saiu de uso: o PCF comum tomou o lugar.

## bias-da-sombra
- As listras são a superfície fazendo sombra em si mesma.
- bias afasta a comparação; use valores negativos e minúsculos.
- Bias demais solta a sombra do objeto.
- normalBias desloca pela direção da face e ajuda em curvas.
- Ajuste a caixa e o mapa antes do bias.

## sombra-falsa
- Uma mancha redonda e macia basta para o olho aceitar o contato.
- Ela é um plano com um degradê transparente.
- Quando o objeto sobe, a mancha cresce e clareia.
- Levante o plano um pouco do chão para não piscar.
- Combine com sombra de verdade ou use sozinha no celular.

## lightmap
- Assar é gravar a luz em uma textura antes de publicar.
- A placa só lê uma imagem: não há conta de luz nem de sombra.
- Serve para o que não se mexe e luz que não muda.
- lightMap guarda só a luz; a cor continua no map.
- Cada ponto da peça precisa de um lugar só seu na imagem.

## camera-perspectiva-e-ortografica
- PerspectiveCamera imita o olho: longe fica pequeno.
- OrthographicCamera mantém o tamanho em qualquer distância.
- A ortográfica serve para plantas, jogos de tabuleiro e gráficos.
- Na ortográfica, aproximar a câmera não aumenta nada: use zoom.
- As duas precisam de updateProjectionMatrix depois de mudar.

## campo-de-visao-near-e-far
- fov é o ângulo de abertura na vertical, em graus.
- Ângulo grande mostra mais e entorta as bordas.
- near e far são o começo e o fim do que se desenha.
- Um near pequeno demais faz superfícies piscarem.
- Mudou qualquer um deles: updateProjectionMatrix.

## varias-cameras
- setViewport escolhe em que retângulo da tela desenhar.
- setScissor protege o resto da tela.
- Cada câmera é um render a mais no mesmo quadro.
- Layers escondem peças de uma câmera e mostram em outra.
- Para trocar de câmera, basta mudar a que vai no render.

## camera-que-segue
- Defina o lugar da câmera em relação ao personagem.
- Leve esse lugar para o mundo com a rotação dele.
- Aproxime a câmera aos poucos, com amortecimento.
- Olhe um pouco à frente e acima dele.
- Use a suavização que respeita o delta.

## camera-em-trilho
- O trilho é uma curva que passa pelos seus pontos.
- getPointAt recebe de 0 a 1 e anda em ritmo constante.
- O olhar pode ter o próprio trilho.
- Curvas de aceleração tiram o tranco do começo e do fim.
- Mostre o trilho em linha enquanto ajusta.

## enquadrar-objeto
- Meça o objeto com uma caixa e uma esfera em volta.
- A distância sai do raio e do ângulo da câmera.
- Em tela estreita, vale o ângulo da largura.
- Ajuste também o alvo dos controles, o near e o far.
- Uma folga de 10% a 20% deixa o quadro respirar.

## orbitcontrols-a-fundo
- Limite a altura do giro para a câmera não entrar no chão.
- Limite também a distância mínima e a máxima.
- zoomToCursor aproxima do ponto em que está o mouse.
- saveState e reset fazem o botão de voltar ao começo.
- Ele emite start, change e end para você reagir.

## map-trackball-e-fly-controls
- MapControls desliza no chão com o botão esquerdo.
- TrackballControls gira em qualquer direção, sem topo nem base.
- FlyControls voa com W, A, S, D e o mouse.
- Todos moram nos addons e dividem o mesmo formato.
- Fly pede o delta no update; Trackball pede handleResize.

## pointerlockcontrols
- O navegador só prende o ponteiro depois de um clique.
- Esc sempre solta, e você não pode impedir.
- O controle cuida do olhar; andar é código seu.
- Normalize a direção para a diagonal não ficar mais rápida.
- No celular não existe: ofereça controles na tela.

## transformcontrols
- attach prende as alças em um objeto; detach solta.
- São três modos: translate, rotate e scale.
- getHelper devolve o desenho, que você põe na cena.
- Desligue o OrbitControls enquanto a pessoa arrasta.
- Os encaixes fazem o objeto andar de passo em passo.

## dragcontrols
- Passe a lista do que pode ser arrastado.
- A peça anda em um plano de frente para a câmera.
- Para arrastar no chão, corrija a altura no evento drag.
- hoveron e hoveroff servem para destacar.
- Pare o OrbitControls durante o arraste.

## camera-guiada-pela-rolagem
- O canvas fica fixo atrás, e a página rola na frente.
- A rolagem vira um número de 0 a 1.
- Esse número escolhe o ponto do trilho.
- Um amortecimento tira os saltos da rodinha.
- O texto continua sendo HTML de verdade.

## raycaster
- O raio tem uma origem, uma direção e um alcance.
- setFromCamera monta o raio a partir do ponteiro.
- A resposta vem em ordem: o mais perto primeiro.
- Cada acerto traz o ponto, a distância e a face.
- Um raio serve também para parede, chão e tiro.

## passar-o-mouse-e-clicar-no-3d
- Guarde quem está aceso agora: entrou, saiu, clicou.
- Só mexa quando o objeto muda, e não a cada pixel.
- Troque o cursor para a pessoa saber que dá para clicar.
- Um arraste não é um clique: compare o começo e o fim.
- Teste o raio uma vez por quadro, no laço.

## pointer-events-no-threejs
- pointerdown, pointermove e pointerup valem para tudo.
- Cada dedo tem o seu pointerId.
- touch-action none impede a página de roubar o gesto.
- setPointerCapture segura o arraste fora do canvas.
- pointercancel também encerra: trate igual ao pointerup.

## picking-na-gpu
- O raio testa os triângulos um a um.
- Uma BVH organiza os triângulos em caixas dentro de caixas.
- Na escolha por cor, cada objeto vira um número pintado.
- Basta desenhar um pixel, o que está sob o ponteiro.
- Ler da placa é lento: use a versão assíncrona.

## teclado-e-gamepad
- keydown liga, keyup desliga, e o laço lê o estado.
- Não mova dentro do keydown: a repetição engasga.
- Use code para posição da tecla, e key para a letra.
- O gamepad não avisa: pergunte a ele em todo quadro.
- Alavancas nunca param no zero exato: use uma zona morta.

## css2drenderer
- CSS2DObject embrulha um elemento HTML.
- Ele entra na cena como qualquer objeto, até dentro de um grupo.
- Um segundo renderizador posiciona o HTML sobre o canvas.
- O tamanho não muda com a distância.
- A etiqueta não some atrás das coisas: isso é com você.

## css3drenderer
- O HTML ganha posição, rotação e tamanho de verdade.
- Um pixel de CSS vale uma unidade: reduza a escala.
- Ele não recebe luz, sombra nem reflexo.
- Para ficar atrás de objetos, abra um buraco no canvas.
- Bom para poucas telas grandes, e ruim para muitas.

## cena-como-fundo-da-pagina
- position fixed e z-index -1 põem o canvas atrás.
- pointer-events none devolve o clique para a página.
- O texto precisa de contraste em todos os momentos.
- Limite a densidade de pixels: fundo não pede nitidez.
- Pare de desenhar quando a cena sai de vista.

## varios-canvas-e-cenas
- Cada renderizador é um contexto, e há um limite por página.
- Passou do limite, o navegador apaga o mais antigo.
- Um canvas fixo pode desenhar em vários quadros da página.
- Cada quadro tem a própria cena e a própria câmera.
- Só desenhe os quadros visíveis.

## lil-gui
- add liga um controle a uma propriedade.
- O tipo do valor decide o controle: número, cor, liga e desliga.
- onChange roda quando algo mais precisa mudar junto.
- save devolve os valores para você copiar no código.
- É ferramenta de trabalho: tire antes de publicar.

## som-3d
- O ouvido fica na câmera: é o AudioListener.
- PositionalAudio é um som preso a um objeto.
- refDistance diz até onde ele soa cheio.
- O navegador só toca depois de um clique.
- Sempre ofereça um botão de silêncio.

## acessibilidade-em-cenas-3d
- Um canvas não conta nada a quem não o vê.
- Cena parada: role img e um aria-label que diga o essencial.
- Cena com opções: controles em HTML ao lado, ligados à cena.
- Mudou algo importante? Escreva em uma área aria-live.
- Só enfeite: aria-hidden, e o leitor pula.

## teclado-em-cenas-3d
- Tudo que o mouse faz precisa de um caminho pelo teclado.
- Botões em HTML ganham foco, Enter e nome sem esforço.
- Ligue o foco do botão ao destaque do objeto.
- O foco precisa aparecer na tela, sempre.
- Nunca prenda o Tab dentro da cena.

## menos-movimento-no-3d
- prefers-reduced-motion diz o que a pessoa escolheu no sistema.
- Movimento de câmera é o que mais enjoa.
- Menos movimento não é cena vazia: mostre o resultado parado.
- Ouça a mudança: a escolha pode ser feita com a página aberta.
- Ofereça também um botão de pausa para todos.

## plano-b-sem-3d
- Nem todo aparelho consegue abrir um contexto 3D.
- Pergunte antes e mostre uma imagem com texto.
- O contexto também pode cair no meio do uso.
- Escute webglcontextlost e webglcontextrestored.
- Preço, texto e botão de compra nunca moram na cena.

## formatos-de-modelos-3d
- glTF foi feito para a web: leve e pronto para a placa.
- GLB é o mesmo glTF em um arquivo só.
- OBJ e STL guardam forma, sem animação.
- FBX vem de programas de animação e dá mais trabalho.
- USDZ abre em realidade aumentada no iPhone.

## carregar-gltf
- GLTFLoader vem dos addons e devolve uma promessa.
- O modelo está em gltf.scene; os clipes, em gltf.animations.
- O arquivo fica em public e é pedido com barra no começo.
- Trate o erro: a rede falha.
- Não apareceu? Quase sempre é tamanho, luz ou caminho.

## loadingmanager
- Um gerente para todos os carregadores da cena.
- onProgress conta arquivos prontos, e não bytes.
- onLoad avisa quando todos chegaram.
- A barra fala com o leitor de tela pelo elemento progress.
- Mostre a cena só depois de preparar os materiais.

## centralizar-modelo-3d
- Box3 mede largura, altura e profundidade.
- Escale para um tamanho que você escolheu.
- Mova dentro de um grupo, para o centro ficar no lugar.
- Alinhe pela base, e não pelo meio, o que fica no chão.
- Se puder, corrija no arquivo de origem.

## pecas-do-modelo-3d
- Imprima a árvore para conhecer os nomes.
- getObjectByName acha uma peça.
- Vários lugares podem dividir o mesmo material.
- Clone o material antes de mudar uma peça só.
- add em um osso prende um acessório ao corpo.

## modelos-3d-livres
- Grátis para baixar não é livre para usar.
- CC0 não pede nada; CC BY pede o crédito.
- NC proíbe uso comercial; ND proíbe mudar.
- Guarde o link, o autor e a licença no dia em que baixou.
- Marcas e personagens famosos têm dono, mesmo em CC0.

## do-blender-para-o-threejs
- Aplique a escala e a rotação antes de exportar.
- Dê nome às peças que o código vai usar.
- Só o material Principled BSDF passa bem.
- O Blender usa Z para cima; o exportador troca para Y.
- A aparência muda por causa da luz, e não do modelo.

## exportar-gltf
- Confira escala, origem, nomes, materiais, texturas e animações.
- O validador aponta o que foge do padrão.
- inspect mostra triângulos, materiais e peso das texturas.
- Cada material é um pedido de desenho a mais.
- Combine os limites com quem modela antes de começar.

## draco-e-meshopt
- Os dois guardam menos casas decimais e embalam melhor.
- Draco: só geometria, com um decodificador à parte.
- Meshopt: geometria e animação, e abre muito rápido.
- O carregador precisa saber abrir: ligue antes do load.
- Nenhum deles encolhe as texturas.

## gltf-transform
- inspect mostra onde está o peso.
- optimize faz a lavagem completa.
- Alguns passos juntam peças e apagam nomes.
- Compare antes e depois, lado a lado.
- O roteiro em JavaScript repete tudo em muitos arquivos.

## simplificar-malhas
- Áreas planas perdem triângulos primeiro.
- ratio diz quanto manter; error, quanto pode mudar.
- O erro máximo manda: o programa para quando chega nele.
- O contorno denuncia mais que o meio.
- Um mapa de normal devolve o detalhe perdido.

## exportar-cena-do-threejs
- GLTFExporter grava forma, material e animação.
- STLExporter grava só a forma, para impressão 3D.
- Um link com download entrega o arquivo.
- Deixe luzes de teste e ajudantes fora do grupo.
- Shader próprio não passa: vira um material comum.

## nuvens-de-pontos
- Escâneres e celulares com LiDAR geram nuvens de pontos.
- Cada ponto tem lugar e, quase sempre, cor.
- PLYLoader e PCDLoader devolvem a geometria pronta.
- Muita coisa: sorteie pontos ou divida em blocos.
- Um ponto não tem lado, e por isso não recebe luz bem.

## gaussian-splatting
- Cada mancha tem lugar, tamanho, giro, cor e transparência.
- Um programa ajusta as manchas até baterem com as fotos.
- Fica ótimo com folhas, cabelo, vidro e reflexo.
- No Three.js, a classe GaussianSplat pede o WebGPURenderer.
- A luz já vem na cena: não dá para acender outra.

## timer-e-delta
- Delta é o tempo, em segundos, desde o quadro anterior.
- Multiplique por ele tudo o que se move.
- Timer substituiu o Clock, que saiu de uso.
- setTimescale faz câmera lenta e pausa.
- Um limite no delta evita saltos depois de uma travada.

## gsap-com-threejs
- gsap.to leva um valor até outro em um tempo dado.
- Ele anima números: posição, rotação, cor, opacidade.
- Aponte para position, e não para o objeto.
- A timeline encadeia e sobrepõe movimentos.
- Com o Three.js, você continua chamando render.

## curvas-de-aceleracao-no-3d
- A curva recebe de 0 a 1 e devolve de 0 a 1.
- ease-out começa rápido e freia: bom para o que chega.
- ease-in acelera: bom para o que sai de cena.
- Elástico e quique pedem moderação.
- Movimentos curtos parecem melhores: menos de meio segundo.

## seguir-caminho-no-threejs
- getPointAt dá o lugar; getTangentAt dá a direção.
- lookAt vira a frente do objeto para adiante.
- Para vários vagões, use o mesmo caminho com atraso.
- Divida a velocidade pelo comprimento da curva.
- Em voltas completas, cuide de quem é para cima.

## animar-com-rolagem-no-threejs
- ScrollTrigger liga uma animação a um trecho da página.
- scrub prende o tempo da animação à rolagem.
- pin segura a seção enquanto a cena acontece.
- Um número no scrub amortece os saltos da roda.
- Quem pede menos movimento recebe a cena pronta.

## animationmixer
- As animações do modelo chegam em gltf.animations.
- Crie um mixer para cada personagem.
- clipAction devolve o controle daquele clipe.
- mixer.update(delta) em todo quadro, ou nada se mexe.
- Dá para criar clipes por código, sem modelo nenhum.

## controlar-acoes-de-animacao
- LoopOnce toca uma vez; LoopRepeat, para sempre.
- clampWhenFinished segura a última pose.
- reset antes de tocar de novo.
- timeScale negativo toca de trás para a frente.
- mudar action.time leva a um ponto exato.

## crossfade-de-animacoes
- Cada ação tem um peso, de 0 a 1.
- fadeOut baixa o peso; fadeIn sobe.
- Guarde qual é a ação atual.
- Use reset no clipe que entra.
- Andar e correr trocam melhor com os passos em sincronia.

## misturar-animacoes
- Pesos parciais fazem a média entre dois movimentos.
- Para dividir o corpo, tire do clipe as trilhas que não quer.
- Animação aditiva soma por cima, sem substituir.
- Filtre pelo nome do osso.
- Copie o clipe antes de cortar trilhas.

## esqueleto-e-ossos
- Ossos são objetos comuns, um dentro do outro.
- Cada ponto da pele segue até quatro ossos.
- O peso diz quanto cada osso puxa aquele ponto.
- SkeletonHelper mostra os ossos em linhas.
- Quem faz a conta é a placa, a cada quadro.

## expressoes-do-rosto
- Cada expressão é uma forma alternativa do rosto.
- A influência vai de 0 a 1.
- O dicionário liga o nome da expressão ao número.
- Duas ao mesmo tempo se somam: cuidado com o exagero.
- Piscar fora de hora fixa dá vida.

## cinematica-inversa
- Direta: gire o ombro e veja onde a mão foi parar.
- Inversa: escolha onde a mão fica e calcule os ângulos.
- CCDIKSolver resolve cadeias de ossos em malhas com pele.
- Limite os ângulos, ou o cotovelo dobra ao contrário.
- Rode depois da animação e antes do desenho.

## reaproveitar-animacoes
- Clipes acham os ossos pelo nome.
- Personagem com pele se copia com SkeletonUtils.clone.
- Um mixer por cópia, e todos usam os mesmos clipes.
- Comece cada um em um ponto diferente.
- Corpos diferentes pedem adaptação: retarget.

## points-no-threejs
- Points desenha um ponto em cada vértice da geometria.
- Dez mil pontos em um Points são uma chamada de desenho.
- Cada ponto pode ter a sua cor, com vertexColors.
- Uma imagem redonda no map tira a cara de quadradinho.
- Mexeu nas posições? Avise com needsUpdate.

## chuva-neve-e-poeira
- Um número fixo de partículas basta: quem cai volta ao topo.
- O resto da divisão faz a volta sem nenhum if.
- Neve balança; chuva é risco; poeira quase não se move.
- A caixa de chuva acompanha a câmera.
- Neblina e luz fazem metade do trabalho.

## fogo-e-fumaca
- Toda partícula tem uma idade, de 0 a 1.
- Tamanho, cor e transparência saem da idade.
- Fogo soma luz; fumaça cobre.
- Quem morre volta ao começo e nasce de novo.
- Uma luz que treme vende a fogueira.

## galaxia-de-particulas
- Sorteie a distância do centro e escolha um braço.
- Quanto mais longe, maior o giro: nasce a espiral.
- O espalhamento concentra as estrelas perto do braço.
- A cor vai do miolo quente à borda fria.
- Ao gerar de novo, descarte a geometria antiga.

## particulas-na-gpu
- Mover pontos no JavaScript custa a conta e o envio da lista.
- Se o lugar sai de uma fórmula, ela cabe no vertex shader.
- Aí o programa envia um número por quadro: o tempo.
- Se depende do quadro anterior, use um compute shader.
- Compute precisa do WebGPURenderer.

## agua-e-ondas
- Uma função diz a altura da água em cada lugar e hora.
- Some duas ou três ondas de tamanhos diferentes.
- Tudo o que flutua pergunta a altura à mesma função.
- O addon Water faz um mar com reflexo de verdade.
- As ondinhas pequenas são desenho na luz, e não na malha.

## ceu-e-sol
- O Sky calcula a cor do céu pela posição do sol.
- A luz direcional precisa vir do mesmo lugar.
- Use tone mapping: o céu é claro demais para a tela.
- Do céu também sai o mapa de ambiente.
- Refaça o mapa só quando o sol andar.

## grama-e-arvores
- InstancedMesh desenha milhares de cópias em um pedido.
- Cada cópia tem o seu lugar, giro, tamanho e cor.
- O vento mexe a ponta e deixa a raiz parada.
- Sorteio com distância mínima evita árvore dentro de árvore.
- Grama só perto da câmera; longe, a cor do chão basta.

## nuvens-no-threejs
- Bolinhas juntas dão a nuvem de desenho animado.
- Manchas viradas para a câmera dão a nuvem macia.
- O Sky já traz nuvens que andam no tempo.
- Nuvem com volume é linda e pesa muito.
- Se ninguém passa por dentro, pinte no céu.

## rastro-raio-e-brilho
- Rastro: guarde os últimos lugares e ligue com uma fita.
- Raio: parta a linha no meio, empurre e repita.
- Brilho: um sprite macio com mistura aditiva.
- Preto, na mistura aditiva, é invisível.
- Evite piscar forte: pode fazer mal.

## motor-de-fisica
- O Three.js não tem gravidade nem colisão: só desenha.
- Uma bola que quica você faz em cinco linhas.
- O problema é o encontro de muitos corpos, com giro, atrito e empilhamento.
- O motor calcula lugares e giros; você copia para as malhas.
- Se nada precisa cair ou bater, não use.

## rapier-com-threejs
- Instale o pacote rapier3d-compat e chame init antes de tudo.
- O mundo guarda a gravidade e todos os corpos.
- O corpo se move; o colisor é a forma que bate.
- world.step anda um passo de 1/60 de segundo.
- Depois do passo, copie lugar e giro para as malhas.

## cannon-es
- cannon-es é JavaScript puro, pequeno e sem carregamento.
- Ele está parado desde 2022: funciona, mas não ganha novidades.
- Rapier é a escolha comum para projeto novo.
- Jolt vem dos jogos de console e é o mais completo.
- Trocar depois custa pouco se a física ficar em um arquivo só.

## corpos-e-formas-de-fisica
- Fixo não se mexe; dinâmico obedece à física; cinemático obedece a você.
- A forma de colisão é uma versão grosseira do desenho.
- Bola, caixa e cápsula são as mais rápidas.
- Trimesh serve só para o que não se mexe.
- Atrito, elasticidade e densidade ficam no colisor.

## sincronizar-fisica-e-desenho
- Um passo por quadro faz a física correr em telas rápidas.
- Um passo de tamanho variável deixa a física instável.
- Junte o tempo e gaste em passos de 1/60.
- O que sobra decide a mistura entre o passo anterior e o atual.
- Limite o tempo guardado, ou a página trava ao voltar.

## colisoes-e-sensores
- Uma colisão avisa quando começa e quando acaba.
- Um sensor percebe quem entra e não empurra ninguém.
- O aviso só sai se você pedir, colisor por colisor.
- A força do choque escolhe o volume do som.
- Grupos dizem quem pode bater em quem.

## juntas-na-fisica
- Junta é uma regra entre dois corpos.
- Revolute gira em um eixo: porta e roda.
- Prismatic corre em um trilho: gaveta e elevador.
- Spherical gira para todo lado: corrente e ombro.
- Limites e motor completam: abre até ali, com esta força.

## personagem-que-anda-e-pula
- Personagem é uma cápsula guiada por você, e não um corpo solto.
- Você diz aonde quer ir; o controlador devolve aonde dá para ir.
- Ele sobe degrau baixo, encara ladeira e desliza na parede.
- A gravidade e o pulo são por sua conta.
- Só pula quem está no chão.

## carro-no-threejs
- O corpo do carro é uma caixa solta; as rodas são raios.
- Cada raio mede a altura do chão e empurra como mola.
- Motor atrás, direção na frente, freio nas quatro.
- Peso baixo no centro evita capotar.
- As rodas desenhadas copiam giro, direção e altura.

## ciclo-de-um-jogo
- Todo jogo repete três passos: ler, atualizar e desenhar.
- Leia a tecla uma vez por quadro, e não no meio da conta.
- Menu, jogando e fim são telas diferentes do mesmo laço.
- Pausar é parar de atualizar, e seguir desenhando.
- Reaproveite objetos em vez de criar e apagar.

## octree-e-bvh
- Conferir todos os triângulos em todo quadro não cabe no tempo.
- Octree e BVH guardam triângulos em caixas, dentro de caixas maiores.
- Se a caixa grande não toca, nada dentro dela toca.
- O Octree dos addons devolve direção e profundidade do choque.
- O three-mesh-bvh acelera o Raycaster em modelos pesados.

## terceira-pessoa-no-threejs
- Para cima é na direção em que a câmera olha.
- O corpo gira até lá pelo caminho mais curto.
- A velocidade escolhe a animação: parado, andar ou correr.
- O mouse gira a câmera em volta, e não o personagem.
- Uma parede no meio puxa a câmera para perto.

## inimigos-que-perseguem
- O inimigo está sempre em um estado, e cada estado faz uma coisa.
- Ver depende de distância, ângulo e parede no meio.
- Perseguir é andar na direção do alvo com velocidade limitada.
- Dê a ele uma reação lenta e uma memória curta.
- Inimigos em grupo precisam se afastar uns dos outros.

## navmesh
- Navmesh é uma malha que cobre só o chão livre.
- O caminho é uma lista de pontos de um triângulo a outro.
- three-pathfinding usa uma navmesh pronta e acha a rota.
- Recast gera a navmesh a partir do cenário.
- Quem anda segue os pontos, um por um.

## mundo-de-blocos
- O mundo é uma lista de números: 0 é ar, 1 é terra.
- Um cubo por malha não funciona a partir de alguns milhares.
- Desenhe só a face cujo vizinho é ar.
- Divida o mundo em pedaços e refaça só o que mudou.
- O raio do mouse diz o bloco e a face clicada.

## estado-de-um-jogo
- Pontos, vidas e fase moram em um objeto, fora da cena.
- A cena lê o estado; ela não guarda nada.
- Mudou? Avise quem precisa, como placar e som.
- Fases são dados em uma lista, e não código repetido.
- Salvar é transformar o estado em texto.

## multijogador-com-websocket
- O navegador manda intenção: seta para a direita. Nunca o lugar.
- O servidor é quem move e quem decide.
- Ele envia o mapa inteiro de 15 a 30 vezes por segundo.
- Entre um envio e outro, a tela desliza até o novo lugar.
- Confira tudo o que chega: o outro lado pode mentir.

## o-que-e-um-shader
- Shader é um programa que roda na placa de vídeo.
- Ele roda uma vez por ponto e uma vez por pixel.
- Cada pixel faz a sua conta sem saber do vizinho.
- Os materiais prontos são shaders que alguém já escreveu.
- Escreva o seu quando nenhum material faz o que você quer.

## vertex-e-fragment-shader
- O vertex shader roda uma vez por vértice e devolve um lugar.
- O fragment shader roda uma vez por pixel e devolve uma cor.
- Entre os dois, a placa descobre quais pixels cada triângulo cobre.
- O que o primeiro anota chega misturado ao segundo.
- Mover forma é no vertex; pintar é no fragment.

## shadermaterial
- ShaderMaterial recebe os dois shaders como texto.
- Ele já declara position, normal, uv e as matrizes.
- RawShaderMaterial não declara nada: é tudo por sua conta.
- As opções comuns, como transparent e side, seguem valendo.
- Inclua o ajuste de cor no fim, ou a cor sai mais escura.

## uniforms-attributes-e-varyings
- Uniform vale igual para todos os pontos e pixels.
- Attribute é um valor diferente por vértice.
- Varying sai do vertex e chega misturado ao fragment.
- Do JavaScript, mude o value do uniform a cada quadro.
- Mudar um uniform é barato; mudar um attribute, não.

## glsl
- Número com casa decimal precisa do ponto: 1.0, e não 1.
- vec2, vec3 e vec4 guardam lugar, cor e direção.
- Contas com vetores valem para todas as partes de uma vez.
- mix, step, smoothstep e fract resolvem a maior parte.
- Toda variável tem tipo declarado.

## depurar-shader
- Erro de escrita aparece no console, com o número da linha.
- Para ver um valor, devolva-o como cor.
- Preto é zero ou menos; branco é um ou mais.
- Magenta forte no lugar suspeito mostra se o código chega ali.
- Volte ao último shader que funcionava e some uma linha por vez.

## padroes-com-shader
- Um círculo é: perto do centro, sim; longe, não.
- fract repete o espaço e faz mil cópias de graça.
- floor diz em qual casa você está.
- smoothstep amacia a borda e tira o serrilhado.
- Estampa por conta não perde nitidez de perto.

## ruido-em-shaders
- Sorteio puro é chiado; ruído é sorteio com vizinhos parecidos.
- Some camadas cada vez menores e mais fracas: isso é fbm.
- Mover o ruído no tempo dá nuvem e fogo.
- Entortar o ruído com outro ruído dá mármore.
- Cada camada custa: quatro ou cinco bastam.

## vertices-no-shader
- O deslocamento é uma conta com a posição e o tempo.
- Prenda uma parte multiplicando pela distância até ela.
- Poucos segmentos deixam a onda quebrada.
- A normal precisa ser refeita, ou a luz fica parada.
- Dois pontos vizinhos bastam para achar a normal nova.

## luz-e-fresnel
- Luz difusa é o encontro da normal com a direção da luz.
- O brilho depende também de onde você está.
- Fresnel é forte onde a superfície foge do olho.
- Com ele se faz holograma, bolha e atmosfera.
- Compare direções no mesmo espaço, ou o brilho gira com a câmera.

## onbeforecompile
- O Three.js entrega o shader pronto antes de compilar.
- Você troca pedaços do texto com replace.
- begin_vertex é onde se mexe na forma; color_fragment, na cor.
- Guarde os uniforms em um objeto seu.
- Funciona só com o WebGLRenderer.

## raymarching-e-sdf
- SDF é uma função que diz a distância até a superfície.
- O raio anda exatamente essa distância, sem risco de bater.
- Somar formas é pegar a menor distância.
- Uma mistura macia derrete uma forma na outra.
- É lindo e caro: o custo é por pixel.

## o-que-muda-com-webgpu
- O WebGL é de 2011 e copia uma ideia dos anos 1990.
- O WebGPU foi desenhado para as placas de hoje.
- Menos conversa por objeto desenhado.
- A placa pode calcular sem desenhar: são os compute shaders.
- Trocar não acelera tudo sozinho.

## webgpurenderer
- O import passa a ser three/webgpu.
- A classe se chama WebGPURenderer.
- A placa demora a responder: use await renderer.init().
- Sem WebGPU, ele usa WebGL 2 sozinho.
- Esse palco serve para todos os artigos de TSL.

## navegador-sem-webgpu
- O WebGPURenderer troca sozinho para WebGL 2.
- Materiais com nós funcionam nos dois.
- Contadores atômicos e textura de escrita não.
- Pergunte qual motor está ligado e ajuste a cena.
- Sem WebGL também, mostre uma imagem.

## migrar-para-webgpurenderer
- Cena, luz, modelo e material comum passam direto.
- ShaderMaterial e onBeforeCompile não passam.
- EffectComposer vira RenderPipeline.
- Migre em um ramo separado, com fotos de antes e depois.
- Dá para parar no meio do caminho, em uma cena por vez.

## nos-do-tsl
- TSL é shader escrito em JavaScript.
- Cada pedaço é um nó: um número, uma cor, uma soma.
- Os nós se ligam e formam uma árvore.
- O JavaScript monta a árvore uma vez só.
- A árvore vira WGSL ou GLSL, conforme o navegador.

## primeiro-material-tsl
- Todo material comum tem a versão com Node no nome.
- Cada propriedade tem um encaixe terminado em Node.
- O que você não encaixa continua igual.
- positionLocal, normalWorld e uv são os ingredientes.
- O nó ganha da propriedade comum.

## uniforms-no-tsl
- uniform(valor) cria um botão que o JavaScript gira.
- Mude a propriedade value, e o shader acompanha.
- attribute lê uma lista da geometria, ponto a ponto.
- varying calcula no vértice e entrega misturado ao pixel.
- onObjectUpdate dá um valor diferente a cada objeto.

## condicoes-e-lacos-no-tsl
- Fn agrupa passos e vira uma função do shader.
- toVar cria uma variável que pode mudar.
- If, com maiúscula, decide em cada pixel.
- if minúsculo decide uma vez, ao montar.
- Loop repete; Break sai antes.

## texturas-e-ruido-no-tsl
- texture(imagem, endereço) lê uma cor.
- Mexer no endereço repete, gira e entorta a imagem.
- A TSL já vem com os ruídos: suave, em camadas e em células.
- Um ruído serve de máscara para misturar duas texturas.
- triplanarTexture veste objetos sem UV.

## vertices-no-tsl
- positionNode recebe o lugar novo de cada vértice.
- A conta roda na placa: o JavaScript só manda a hora.
- A normal não se refaz sozinha.
- Compare com dois vizinhos para achar a normal nova.
- A sombra acompanha a forma nova.

## inspector-do-threejs
- Três linhas ligam o painel.
- Performance separa o tempo do processador e o da placa.
- toInspector mostra um pedaço da conta como imagem.
- createParameters cria botões, como no lil-gui.
- Só existe no WebGPURenderer.

## glsl-para-tsl
- O tradutor vem com o Three.js e roda até no Node.
- Ele traduz funções, e não o material inteiro.
- main, varying e gl_FragColor viram encaixes.
- wgslFn e glslFn aceitam código antigo, com limites.
- Compare a imagem antes e depois.

## compute-shaders
- Um compute shader calcula e não desenha.
- Você diz a conta e quantas vezes ela roda.
- Cada execução sabe o próprio número: instanceIndex.
- O resultado fica na placa, pronto para o desenho.
- Uma execução não vê o que a vizinha está fazendo.

## um-milhao-de-particulas
- Lugar e velocidade moram na placa de vídeo.
- Um compute cria; outro move, em todo quadro.
- O material lê o lugar direto da lista.
- Um Sprite com count desenha todas de uma vez.
- O limite passa a ser pintar pixels.

## storage-buffers
- instancedArray cria uma lista na placa.
- element(i) abre uma casa da lista.
- A lista se lembra: o valor de ontem continua lá.
- Cada um escreve na sua casa, para não brigar.
- toAtomic permite que muitos somem na mesma casa.

## simular-tecido-e-multidoes
- Tecido: cada ponto é puxado pelos vizinhos da grade.
- Primeiro calcula as forças, depois move: dois passos.
- Mola forte demais explode a simulação.
- Multidão: ir ao destino e desviar de quem está perto.
- Vários passos pequenos valem mais que um grande.

## effectcomposer
- O efeito mexe na imagem pronta, e não nos objetos.
- O primeiro passe desenha a cena.
- Cada passe recebe a imagem do anterior.
- O OutputPass acerta cor e brilho, e fica no fim.
- Cada passe custa a tela inteira em pixels.

## bloom
- Bloom espalha a luz das partes muito claras.
- Três botões: força, raio e limite.
- Limite 1 faz brilhar só quem passa do branco.
- Cor acima de 1 é permitida no material.
- Brilho em tudo é o erro mais comum.

## antialiasing-no-threejs
- Serrilhado é a escadinha nas bordas inclinadas.
- Sem efeitos, antialias: true resolve.
- Com efeitos, peça samples na imagem do compositor.
- FXAA e SMAA procuram bordas na foto pronta.
- Mais pixels por ponto suavizam tudo, e custam caro.

## oclusao-ambiente-no-threejs
- AO escurece cantos, frestas e encontros.
- Só tira luz ambiente: onde bate sol, não aparece.
- SSAO calcula pela imagem, a cada quadro.
- No WebGPU, use o nó ssao(); no WebGL, a biblioteca n8ao.
- Cena parada: asse na textura e economize.

## profundidade-de-campo
- Só uma distância fica nítida.
- focus é a distância, medida da câmera.
- Quanto maior a abertura, mais borrado o resto.
- Com um raio, o foco segue o que foi clicado.
- Desfoque em tudo dá enjoo: use em fotos e cenas paradas.

## contorno-em-objetos
- OutlinePass recebe uma lista de objetos.
- Mude a lista e o contorno muda de dono.
- Há uma cor para a parte visível e outra para a escondida.
- Contorno de desenho animado é outra técnica.
- Para poucos objetos simples, a casca invertida sai mais barata.

## efeito-proprio-no-threejs
- ShaderPass roda o seu shader sobre a imagem pronta.
- A imagem anterior chega em tDiffuse.
- Mexer no endereço entorta; mexer na cor tinge.
- Um uniform liga o efeito ao mouse ou ao tempo.
- Junte vários efeitos em um passe só.

## renderpipeline
- O EffectComposer não funciona no WebGPURenderer.
- pass(cena, camera) é a cena como um nó.
- Efeitos são funções que recebem um nó e devolvem outro.
- outputNode diz o que vai para a tela.
- A conversão de cor já vem embutida.

## mrt-no-threejs
- Muitos efeitos precisam de mais que a cor.
- Sem MRT, a cena seria desenhada de novo para cada dado.
- setMRT diz o que cada imagem recebe.
- getTextureNode busca a imagem pelo nome.
- Um material pode escrever um valor só dele.

## reflexos-e-gi-na-tela
- SSR procura o reflexo dentro da própria imagem.
- SSGI faz a cor de uma parede pintar a vizinha.
- O que está fora da tela não existe para eles.
- São caros: calcule em resolução menor.
- No r188, eles entram na luz da cena, e não por cima.

## upscaling-no-threejs
- Metade da largura e da altura é um quarto dos pixels.
- Esticar com o navegador é de graça, e borra.
- FSR 1 estica com cuidado e afia as bordas.
- TAAU junta vários quadros e recupera detalhe.
- Só ajuda se o gargalo for a placa de vídeo.

## render-target
- O alvo é uma imagem que mora na placa.
- setRenderTarget troca o destino do desenho.
- A textura do alvo serve em qualquer material.
- Volte o destino para null antes de desenhar a tela.
- Cada alvo é um desenho a mais por quadro.

## espelhos-e-portais
- Câmera de segurança: outra câmera, parada em outro canto.
- Espelho: a câmera do outro lado do vidro.
- Portal: a sua câmera, vista a partir de outro lugar.
- O Reflector já vem pronto no pacote.
- Cada um desenha a cena mais uma vez.

## foto-da-cena
- A foto preta é o canvas já apagado.
- Desenhe e tire a foto na mesma função.
- toBlob é melhor que toDataURL.
- Para mais resolução, aumente o renderizador por um instante.
- Fundo transparente pede alpha na criação.

## video-da-cena
- captureStream transforma o canvas em uma câmera.
- MediaRecorder grava e devolve um arquivo.
- Ele filma ao vivo: se a cena engasga, o vídeo também.
- Para qualidade, o tempo do vídeo não é o do relógio.
- Pergunte que formato o navegador aceita.

## fps-e-tempo-de-quadro
- A 60 quadros por segundo, cada um tem 16,7 ms.
- Passar um pouco do prazo custa um quadro inteiro.
- FPS não soma; tempo de quadro soma.
- A média esconde engasgos: olhe os piores 5%.
- Meça no aparelho mais fraco que você atende.

## renderer-info-e-stats
- renderer.info vem ligado, sem instalar nada.
- calls é o número de pedidos por quadro.
- triangles é o que foi enviado para a placa.
- memory mostra vazamento.
- Stats põe um gráfico de FPS no canto.

## spectorjs-e-devtools
- Spector.js congela um quadro e lista os pedidos.
- Dá para ver a imagem se formando, passo a passo.
- A aba Performance mostra o tempo do JavaScript.
- performance.mark dá nome aos seus trechos.
- No WebGPU, use o Inspector do Three.js.

## gargalo-de-cpu-ou-gpu
- O processador prepara, e a placa pinta.
- O quadro leva o tempo do mais lento dos dois.
- Teste rápido: encolha a janela.
- Acelerou? O problema são os pixels, na placa.
- Não mudou? Conte pedidos e olhe o seu JavaScript.

## draw-calls
- Draw call é um pedido de desenho à placa.
- Cada malha com cada material é um pedido.
- O custo é do processador, e quase fixo.
- Repetido: instâncias. Parado: juntar. Variado: lote.
- Luz com sombra repete os pedidos.

## instancedmesh
- Serve para muitos objetos com a mesma forma.
- Cada cópia tem uma matriz: lugar, giro e tamanho.
- Cada cópia pode ter a sua cor.
- Mudou uma matriz? Avise com needsUpdate.
- O raycaster diz qual cópia foi tocada.

## batchedmesh
- Junta formas diferentes que usam o mesmo material.
- Reserve o espaço ao criar: cópias, vértices e índices.
- addGeometry guarda a forma; addInstance põe uma na cena.
- Cada cópia se move, some e muda de forma.
- As que estão fora da tela nem são enviadas.

## lod-no-threejs
- LOD troca a versão do objeto conforme a distância.
- addLevel recebe a versão e a distância mínima.
- Uma folga evita que ele pisque entre dois níveis.
- O último nível pode ser uma imagem, ou nada.
- Só ajuda se o gargalo forem os vértices.

## frustum-culling
- Frustum é a pirâmide do que a câmera vê.
- Quem está fora dela não vira pedido.
- O teste usa uma esfera em volta da geometria.
- Uma malha gigante nunca é descartada.
- O que está atrás da parede é desenhado mesmo assim.

## desenhar-sob-demanda
- Cena parada não precisa de sessenta quadros por segundo.
- Troque o laço por uma função que pede um quadro.
- OrbitControls avisa com o evento change.
- Textura e modelo que chegam também pedem quadro.
- Pause o canvas que saiu da tela.

## dispose-no-threejs
- remove tira da vista, e não da memória da placa.
- Geometria, material e textura têm dispose.
- O material não apaga as texturas dele.
- Só libere o que ninguém mais usa.
- Confira com renderer.info.memory.

## orcamento-de-triangulos
- Orçamento é um limite combinado antes de começar.
- São cinco contas: arquivo, triângulos, pedidos, texturas e luzes.
- A textura costuma estourar primeiro.
- Gaste onde o olho para.
- Um programa confere cada arquivo que chega.

## threejs-no-celular
- O pixelRatio é a primeira coisa a limitar.
- O celular esquenta e fica mais lento sozinho.
- Memória demais fecha a aba, sem aviso.
- Efeito de tela inteira é o luxo mais caro.
- Teste no aparelho de verdade, por cinco minutos.

## offscreencanvas-no-threejs
- O JavaScript da página faz uma coisa de cada vez.
- Um worker é outra fila, ao lado.
- transferControlToOffscreen entrega o canvas ao worker.
- Mouse e tamanho chegam por mensagem.
- Vale quando a página é pesada, e não quando a cena é.

## compilar-shaders-antes
- Cada material diferente vira um programa a compilar.
- A compilação acontece no primeiro desenho.
- compileAsync adianta, sem travar a página.
- Textura também tem o primeiro envio: initTexture.
- Mudar o número de luzes recompila tudo.

## resolucao-adaptavel
- Meça alguns quadros antes de decidir.
- Lento: desce a resolução. Sobrando: sobe devagar.
- Desça rápido e suba com calma.
- Ponha uma zona morta para não ficar oscilando.
- Só ajuda se o gargalo forem os pixels.

## contexto-perdido
- Contexto é a ligação entre o canvas e a placa.
- Ele pode cair a qualquer momento.
- O Three.js refaz geometrias e texturas quando volta.
- O que foi desenhado em render target se perde.
- Teste com forceContextLoss.

## checklist-de-desempenho-do-threejs
- Meça antes, no aparelho mais fraco.
- Descubra se é pixel, pedido, vértice ou JavaScript.
- Comece pelo que custa uma linha.
- Uma mudança de cada vez, com o número anotado.
- Pare quando couber no prazo.

## react-three-fiber
- Cada tag minúscula cria um objeto do Three.js.
- As props viram propriedades do objeto; args vai para o new.
- Quando o componente some, a memória da placa é liberada.
- Não é uma versão menor do Three.js: tudo o que há lá funciona aqui.
- Vale quando o site já é React; fora disso, o Three.js puro basta.

## canvas-do-r3f
- O Canvas cria cena, câmera, renderizador e laço.
- Ele ocupa o elemento pai; quem define a altura é o CSS.
- Se o pai não tem altura, a cena sai com 150 pixels.
- shadows, dpr, camera e frameloop são props do Canvas.
- Fora dele é HTML; dentro dele é Three.js.

## useframe-e-usethree
- useFrame roda antes de cada desenho; useThree entrega o que o Canvas criou.
- Os dois só funcionam em componentes dentro do Canvas.
- Mova o objeto pelo ref, nunca pelo useState.
- Multiplique por delta para não depender do monitor.
- Em useThree, peça só o pedaço que você usa.

## eventos-no-r3f
- Qualquer malha aceita onClick, onPointerOver e companhia.
- O evento passa por todos os objetos na linha do mouse.
- stopPropagation faz o da frente segurar o clique.
- event.object diz a peça; event.point, o lugar.
- Arrastar a câmera também gera clique; confira event.delta.

## usegltf
- useGLTF devolve scene, nodes, materials e animations.
- O componente espera sozinho; o Suspense diz o que mostrar.
- O arquivo é baixado uma vez e fica guardado.
- Um mesmo scene não aparece em dois lugares; use Clone.
- Arquivo que falha vira erro do React, e pede uma barreira.

## drei
- O drei embrulha em componentes o que o Three.js e a comunidade já têm.
- OrbitControls, Environment e ContactShadows cobrem a maioria das cenas.
- Text escreve no 3D; Html prende um elemento da página a um ponto.
- Importe só o que usar; o resto fica fora do arquivo final.
- Alguns componentes baixam arquivos de outro site.

## react-three-rapier
- Physics é o mundo; RigidBody é o corpo; o colisor sai da malha.
- Para empurrar, use o ref do corpo, e não a posição da malha.
- fixed fica parado, dynamic cai, kinematicPosition obedece a você.
- onCollisionEnter avisa a batida; sensor detecta sem barrar.
- O motor é pesado: carregue só na página que precisa.

## react-postprocessing
- Os efeitos entram como tags dentro de EffectComposer.
- A ordem das tags é a ordem de aplicação.
- Vários efeitos leves são juntados em uma passada só.
- Para brilhar no bloom, a cor precisa passar de 1.
- ToneMapping vira uma tag, e fica no fim.

## zustand-no-r3f
- A loja fica fora da árvore: HTML e cena leem a mesma.
- Cada componente escolhe um campo e só roda quando ele muda.
- No useFrame, leia com getState, que não avisa o React.
- Posição de quadro a quadro não é estado; fica no ref.
- Regras do produto ou do jogo moram na loja, sem Three.js.

## desempenho-no-r3f
- O React monta a cena; quem anima é o useFrame, pelo ref.
- Geometria e material iguais devem ser criados uma vez só.
- Muitas cópias pedem Instances, e não um map de malhas.
- Mudar args recria a geometria inteira.
- Cena parada pode desenhar só sob demanda.

## nextjs-com-threejs
- A cena vai em um arquivo com "use client".
- No servidor, o Canvas vira um canvas vazio no HTML.
- Código que toca em document fora de um efeito quebra o build.
- next/dynamic com ssr false tira o 3D do primeiro pacote.
- Título, preço e texto ficam em HTML, para o buscador ler.

## tresjs
- TresCanvas prepara a cena; tags com Tres criam objetos.
- args vai para o new; as outras props viram propriedades.
- useLoop dá o gancho de cada quadro, e só em filhos do TresCanvas.
- Guarde objetos do Three.js em shallowRef, nunca em ref.
- O pacote cientos traz controles e peças prontas.

## threlte
- A tag T.Mesh cria um Mesh; vale para qualquer classe.
- Mudar uma variável $state muda a propriedade do objeto, sem árvore para comparar.
- useTask roda a cada quadro, e só dentro do Canvas.
- Eventos de mouse pedem interactivity, do pacote extras.
- No SvelteKit, a cena só monta no navegador.

## angular-com-threejs
- No Angular, o caminho mais firme é o Three.js puro em um componente.
- afterNextRender roda só no navegador, com o elemento já na página.
- effect leva o valor do signal para a cena.
- DestroyRef avisa a hora de limpar.
- O angular-three é a ponte com tags, e pode demorar a acompanhar o Three.js.

## react-native-com-threejs
- O expo-gl dá ao aplicativo uma área de WebGL.
- O import muda para @react-three/fiber/native.
- Os componentes da cena são os mesmos da web.
- O Metro precisa saber que .glb é um arquivo, e não código.
- Teste em aparelho de verdade; o simulador do iPhone falha.

## model-viewer
- É uma tag: src com o modelo, alt com a descrição.
- Câmera, luz, sombra e carregamento já vêm prontos.
- slot cria botões presos a pontos do modelo.
- O atributo ar abre o objeto na sala, em celular compatível.
- Para mais de um objeto, regras ou jogo, volte ao Three.js.

## vr-ar-e-webxr
- VR troca o mundo inteiro; AR acrescenta algo ao mundo real.
- WebXR é a API do navegador para as duas.
- Ela só existe em endereço https e depois de um toque da pessoa.
- Chrome no Android e óculos como o Quest aceitam; o Safari do iPhone, não.
- A cena é a mesma do Three.js, em metros de verdade.

## testar-webxr-sem-oculos
- A biblioteca IWER finge ser um par de óculos.
- Ela entra antes do Three.js, e só no desenvolvimento.
- Dá para mover a cabeça e apertar botões por código.
- Há também uma extensão de navegador, sem mexer no projeto.
- Enjoo, conforto e desempenho só aparecem no aparelho de verdade.

## primeira-cena-em-vr
- renderer.xr.enabled, VRButton e setAnimationLoop ligam a VR.
- requestAnimationFrame não serve dentro da sessão.
- O chão é y = 0, e a cabeça vem do aparelho.
- Um metro é uma unidade; confira a altura da mesa.
- Texto e botões ficam entre 1 e 2 metros da pessoa.

## controles-e-maos-em-vr
- getController dá a mira; getControllerGrip dá a mão.
- selectstart e selectend são apertar e soltar o gatilho.
- Para pegar, use attach; para soltar, attach de volta na cena.
- Com os dedos, a pinça gera os mesmos eventos.
- Aceite as duas mãos, porque há canhotos.

## locomocao-em-vr
- Quem se move é um grupo que carrega a câmera e os controles.
- O teleporte é o modo mais confortável.
- Gire em saltos de 30 ou 45 graus, com a tela piscando.
- Nunca mexa na cabeça da pessoa por conta própria.
- Ofereça os dois modos, e comece pelo confortável.

## primeira-cena-em-ar
- ARButton no lugar do VRButton, e o renderizador com alpha.
- Não ponha fundo na cena; ele taparia a sala.
- O zero fica onde o celular estava ao abrir.
- Tamanho real, sombra no chão e luz parecida dão a ilusão.
- O domOverlay mostra HTML por cima, no celular.

## movel-na-sala-em-ar
- O hit-test solta um raio e devolve o ponto da sala atingido.
- A mira mostra onde o objeto vai cair, antes do toque.
- O modelo precisa estar em metros e com a base no zero.
- A âncora segura o objeto quando o aparelho corrige o mapa.
- Mostre as medidas; é por elas que a pessoa veio.

## quick-look
- No iPhone, a AR da web é um link para um arquivo .usdz.
- O link leva rel ar e tem uma imagem dentro.
- O USDZExporter cria o arquivo no próprio navegador.
- Lá dentro não há o seu código: é só o modelo.
- Shader próprio e luz da cena não vão junto.

## desempenho-em-vr
- O aparelho pede 72 ou mais quadros por segundo, sem falha.
- Cada olho repete todos os pedidos de desenho.
- setFoveation borra a borda e alivia a placa.
- setFramebufferScaleFactor troca nitidez por folga.
- Efeito de tela, transmissão e sombra grande são os primeiros a sair.

## graficos-em-3d
- Um gráfico 3D só vale com três informações de verdade.
- A perspectiva faz a barra de trás parecer menor.
- Uma escala transforma o valor em altura; comece sempre do zero.
- InstancedMesh desenha milhares de barras em um pedido.
- Mostre o número exato ao passar o mouse, e ofereça a tabela.

## globo-com-dados
- Latitude e longitude viram x, y e z com seno e cosseno.
- O mapa é um desenho plano, enrolado na esfera.
- Confira a fórmula com cidades que você conhece.
- O arco sobe conforme a distância entre os pontos.
- Para ruas e bairros, use um mapa, e não um globo.

## threejs-com-mapas
- A biblioteca de mapa é dona da câmera e do canvas.
- Uma camada própria recebe a matriz e desenha com o Three.js.
- Longitude vem antes da latitude na maioria das bibliotecas.
- Um metro encolhe ou cresce conforme a latitude.
- Chame resetState antes de desenhar, porque o WebGL é dividido.

## cidades-com-3d-tiles
- 3D Tiles é um padrão para mundos grandes demais para um arquivo.
- O tileset.json é o índice, e cada pedaço é um glTF.
- O erro geométrico diz quando trocar por mais detalhe.
- A biblioteca baixa, mostra e joga fora sozinha.
- O Z aponta para cima; gire o grupo.

## bim-e-ifc
- BIM é o prédio com dados; IFC é o arquivo aberto dele.
- web-ifc lê o arquivo no navegador, com WebAssembly.
- O número da peça liga o desenho à ficha dela.
- Obra grande pede conversão antes, no servidor.
- Modelo de cliente tem dado sensível; trate como tal.

## configurador-de-produto
- A escolha é um objeto pequeno; a cena só a desenha.
- Preço e regras moram em funções sem Three.js.
- A escolha vai no endereço, para mandar a alguém.
- O servidor calcula o preço de novo antes de vender.
- Só mostre combinações que a fábrica consegue fazer.

## gemeo-digital
- O modelo é a parte fácil; o valor está nos dados ao vivo.
- Um mapa liga o nome do sensor ao nome da peça.
- Dado velho precisa parecer velho na tela.
- A cor muda aos poucos; o alarme muda na hora.
- Comandar a máquina de verdade é outro projeto, com outra segurança.

## cenas-3d-com-ia
- Diga a versão do Three.js e o que já existe no projeto.
- O erro mais comum é código de uma versão antiga.
- Um programa pequeno confere se os nomes existem.
- Modelo gerado vem pesado; meça e reduza antes de usar.
- Veja a licença e a origem antes de publicar.

## organizar-projeto-threejs
- Um só lugar cria o renderizador e roda o laço.
- Cada parte da cena segue o mesmo contrato de três passos.
- As partes conversam por eventos, e não uma pela outra.
- Quem cria é quem libera.
- Só divida quando o arquivo começar a atrapalhar.

## separar-regra-e-cena
- A regra guarda o que é verdade; a cena mostra.
- O arquivo da regra não importa three.
- A cena escuta o que aconteceu, e escolhe a animação.
- A regra é instantânea; a animação leva o tempo que quiser.
- O teste da regra roda em milésimos, sem navegador.

## carregamento-de-arquivos-3d
- Todo arquivo passa por um lugar só.
- Guarde a promessa, e não o resultado, para não baixar em dobro.
- Entregue clones; o original fica no armário.
- Conte quem está usando, e libere quando chegar a zero.
- Separe o que é para já do que pode esperar.

## editor-de-cena
- O editor muda uma lista; a cena é o desenho dela.
- TransformControls move; o Raycaster escolhe.
- Salve dados próprios e pequenos, e não a cena inteira.
- Desfazer é guardar a lista anterior.
- Antes de fazer o seu, veja se o Blender não resolve.

## testar-codigo-3d
- Vetor, matriz, malha e Raycaster rodam no Node.
- Só o renderizador precisa de navegador.
- Compare números com folga, nunca com igualdade.
- Teste o que já quebrou, e o que daria prejuízo.
- Um teste de navegador confere que a página abre sem erro.

## comparar-imagens-da-cena
- Guarde uma foto de referência, aprovada por alguém.
- Trave tempo, sorteio, tamanho e câmera antes de fotografar.
- Aceite uma diferença pequena; placas arredondam de jeitos diferentes.
- A imagem da diferença mostra onde olhar.
- Trocar a referência é uma decisão, e não um conserto.

## cdn-para-modelos-3d
- Uma CDN guarda cópias do arquivo perto das pessoas.
- Modelo não muda: pode ficar guardado por um ano.
- Mudou o conteúdo, muda o nome do arquivo.
- Uma lista liga o nome comum ao nome com código.
- Arquivo que já é comprimido não ganha com gzip.

## cors-e-csp-no-3d
- CORS é a permissão de quem guarda o arquivo.
- CSP é a lista do que a sua página aceita.
- Textura de outro domínio sem CORS não chega ao WebGL.
- Draco e KTX2 usam WebAssembly e worker, e a CSP precisa saber.
- Libere endereços exatos, e nunca tudo.

## atualizar-threejs
- Trave a versão exata no package.json.
- Um aviso de obsoleto dá algumas versões de prazo.
- Suba de poucas em poucas, lendo o guia de migração.
- Recolha os avisos com setConsoleFunction.
- three e @types/three sobem juntos.

## erros-do-threejs-em-producao
- Tela preta não manda mensagem; a página precisa contar.
- Escute quatro coisas: erro, promessa, shader e contexto perdido.
- Junte a placa, a resolução e a versão.
- Mande pouco, uma vez, e nada que identifique a pessoa.
- Quando falhar, mostre a foto do produto.

## portfolio-3d
- Três projetos prontos valem mais que dez começados.
- Cada um mostra uma habilidade diferente.
- O texto e o contato são HTML, e abrem sem esperar o 3D.
- A cena vem em um arquivo separado, depois.
- Conte o problema, a decisão e o resultado medido.

## glossario-do-3d
- Consulte quando travar em uma palavra; não precisa decorar.
- Quase tudo existe em inglês nos exemplos; os dois nomes estão aqui.
- Uma malha é forma com aparência.
- Um shader é um programa que roda na placa de vídeo.
- Um draw call é um pedido de desenho.

## cheat-sheet-da-cena-3d
- Copie o esqueleto e troque o miolo.
- Medidas em metros, ângulos em radianos.
- Multiplique o movimento por delta.
- Mudou a câmera por propriedade, atualize a projeção.
- Todo código daqui rodou na versão r188.

## cheat-sheet-de-materiais-e-luzes
- Comece com MeshStandardMaterial e um mapa de ambiente.
- Cor e emissivo em sRGB; os outros mapas, sem espaço de cor.
- Metal é 0 ou 1; quem varia é a rugosidade.
- Direcional se mede em lux; pontual e spot, em candela.
- Sombra precisa de quatro coisas ligadas.

## cheat-sheet-de-tsl-e-glsl
- GLSL com WebGLRenderer; TSL com WebGPURenderer.
- Em GLSL, número com ponto; em TSL, conta com palavras.
- Os encaixes trocam só uma parte do material pronto.
- Valor que muda depois precisa ser uniform.
- Em TSL, If e Loop só funcionam dentro de Fn.

## cheat-sheet-de-desempenho-3d
- Meça antes de mudar qualquer coisa.
- Encolher a janela separa pixels do resto.
- Muitas cópias iguais pedem InstancedMesh.
- Textura pesa pela dimensão, não pelo arquivo.
- O que sai da cena precisa de dispose.

## erros-comuns-do-threejs
- Leia a primeira mensagem, não a última.
- Vermelho para o programa; amarelo avisa e segue.
- Página HTML no lugar do modelo é endereço errado.
- NaN na forma vem de uma conta com undefined.
- Sem mensagem nenhuma, o problema é a cena.

## cena-camera-e-renderizador
- A cena guarda o que existe, a câmera define de onde se olha, e o renderizador desenha.
- Um objeto visível é uma malha: geometria (formato) mais material (aparência).
- Tela preta costuma ser falta de luz, câmera dentro do objeto ou `render` esquecido.

## animacao-no-threejs
- Animar é mudar a cena um pouco e desenhar de novo, a cada quadro, com `setAnimationLoop`.
- A 60 Hz, cada quadro tem cerca de 16 ms.
- Respeite quem prefere menos movimento, e chame `dispose` para liberar a memória de vídeo.

## vitrine-3d-com-threejs
- A foto aparece em menos de meio segundo. O 3D entra por cima, quando chega.
- Cinco perigos guiam o projeto: espera, aparelho sem 3D, desenhos demais, memória que vaza e bateria.
- A luminária é modelada por código, em três níveis de detalhe.
- Os tempos daqui foram medidos sem placa de vídeo. As contagens valem em qualquer máquina.

## vitrine-3d-com-threejs-arquitetura
- O núcleo sabe quais cores existem e onde a câmera pode ir. Não importa o Three.js.
- A página é completa sem 3D: escolher cor troca a foto.
- O Three.js pesa 163 KB comprimidos e só é baixado na hora de abrir a cena.
- Todo problema com o 3D termina no mesmo lugar: a foto.

## vitrine-3d-com-threejs-carregamento
- A mesma função modela a luminária com 16, 48 ou 192 fatias.
- O arquivo é glTF, o formato comum de 3D na web.
- A versão simples aparece primeiro. A completa entra quando estiver pronta.
- Uma peça modelada do avesso engana o olho. Um teste mede o volume.

## vitrine-3d-com-threejs-luz
- O metal só parece metal quando tem o que refletir.
- A sombra é uma foto tirada do lugar da luz. Área grande pede foto grande.
- Trocar de cor muda valores de um material que já existe.
- Fosco e metálico são dois números: aspereza e metalicidade.

## vitrine-3d-com-threejs-gestos
- Mouse, dedo e teclado viram o mesmo pedido: girar, subir ou aproximar.
- A câmera anda em volta da peça. A peça fica parada.
- O deslize depende do tempo, e não da quantidade de quadros.
- Quem pede menos movimento vai direto ao ponto, sem deslizar.

## vitrine-3d-com-threejs-loja
- Cada malha separada custa uma ordem de desenho. Quatrocentas luminárias deram 803.
- Com instâncias, foram 8 ordens. E ficou mais lento, porque tudo era desenhado.
- Tirar da fila quem está fora da tela é trabalho nosso agora.
- Quem está longe usa o modelo simples. No fim, 12 ordens e menos da metade do tempo.

## vitrine-3d-com-threejs-desempenho
- Sem descarte, 50 trocas deixaram 202 formas na placa. Com descarte, 6.
- Parada, a página desenha zero quadros. O laço comum desenha 180 em três segundos.
- A nitidez cai sozinha quando os quadros demoram, e não fica indo e voltando.
- A peça simples primeiro cortou a espera de 14,7 para 4,7 segundos.

## vitrine-3d-com-threejs-testes-e-entrega
- As contas da câmera e da nitidez são testadas sem navegador.
- As falhas são provocadas de verdade: modelo que não chega, navegador sem WebGL, contexto perdido.
- Um contador por fora vigia desenhos e memória, sem mexer no código da página.
- Seis defeitos plantados de propósito foram todos acusados.
