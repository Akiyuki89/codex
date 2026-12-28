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
