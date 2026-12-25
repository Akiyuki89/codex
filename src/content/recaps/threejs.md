## cena-camera-e-renderizador
- A cena guarda o que existe, a câmera define de onde se olha, e o renderizador desenha.
- Um objeto visível é uma malha: geometria (formato) mais material (aparência).
- Tela preta costuma ser falta de luz, câmera dentro do objeto ou `render` esquecido.

## animacao-no-threejs
- Animar é mudar a cena um pouco e desenhar de novo, a cada quadro, com `setAnimationLoop`.
- A 60 Hz, cada quadro tem cerca de 16 ms.
- Respeite quem prefere menos movimento, e chame `dispose` para liberar a memória de vídeo.
