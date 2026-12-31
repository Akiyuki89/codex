> [!definicao]
>
> Um **shader** é um programa pequeno que roda **dentro da placa de vídeo**. Ele responde a uma pergunta: "que cor tem **este** pixel?". A placa faz a mesma pergunta para todos os pixels, **ao mesmo tempo**.

> [!analogia] O mutirão dos pintores
>
> Um muro enorme, dividido em quadradinhos, e um pintor para cada um. Todos recebem a **mesma** folha: "se você está à esquerda, use azul; quanto mais à direita, mais vermelho". Ninguém fala com o vizinho. Cada um olha o próprio lugar, pinta e pronto. O degradê aparece.

```animacao
mutirao-de-pintores-threejs
```

## O primeiro

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const material = new THREE.ShaderMaterial({
  uniforms: { tempo: { value: 0 } },
  vertexShader: `
    varying vec2 lugar;
    void main() {
      lugar = uv; // de 0 a 1: esquerda a direita, baixo a cima
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform float tempo;
    varying vec2 lugar;
    void main() {
      float onda = sin(lugar.x * 12.0 + tempo * 2.0) * 0.5 + 0.5;
      gl_FragColor = vec4(lugar.x, lugar.y, onda, 1.0); // vermelho, verde, azul, opacidade
    }`,
});
cena.add(new THREE.Mesh(new THREE.PlaneGeometry(5, 3), material));
camera.position.set(0, 0, 4);

aCadaQuadro((segundos) => { material.uniforms.tempo.value = segundos; });
```

Uma placa em que o vermelho cresce para a direita, o verde cresce para cima, e faixas azuis passam andando. Nenhuma imagem foi carregada. A cor de cada pixel é uma **conta** sobre o lugar dele.

O texto entre crases não é JavaScript. É **GLSL**, a linguagem dos shaders no WebGL. O Three.js entrega esse texto à placa, que o traduz para si.

## Um pixel por vez, em JavaScript

O jeito de pensar é o que mais estranha. Não existe "pinte uma linha daqui até ali". Existe "eu sou este pixel. Que cor eu tenho?". Dá para imitar no terminal:

```js imitar.js
const LARGURA = 48, ALTURA = 9;
const escala = " .:-=+*#%@";

// o "shader": recebe só o próprio lugar, de 0 a 1
function pixel(x, y) {
  const longe = Math.hypot((x - 0.5) * 2.4, y - 0.5);
  return Math.max(0, 1 - longe * 2); // claro no meio, escuro na borda
}

for (let j = 0; j < ALTURA; j++) {
  let linha = "";
  for (let i = 0; i < LARGURA; i++) linha += escala[Math.floor(pixel(i / LARGURA, j / ALTURA) * 9.99)];
  console.log(linha);
}
```

```bash
node imitar.js
```

```text saída
                                                
                    ...:::...                   
                 ..:--=====--:..                
                .:--=+*****+=--:.               
                .:-=+*#%%%#*+=-:.               
                .:-=+*#%%%#*+=-:.               
                .:--=+*****+=--:.               
                 ..:--=====--:..                
                    ...:::...                   
```

Um brilho redondo, e em nenhum lugar está escrito "círculo". A diferença para a placa: aqui os 432 pixels foram feitos em **fila**. Lá, saem milhares de cada vez.

## Você já usa

| Você escreve | O shader por baixo faz |
| --- | --- |
| `MeshBasicMaterial` | Devolve a cor, e só |
| `MeshStandardMaterial` | Luz, sombra, reflexo, textura, neblina |
| `PointsMaterial` | Desenha um quadradinho por ponto |

Um material pronto é um shader de centenas de linhas, testado em todas as placas. Trocar por um seu só vale quando ele não alcança o que você quer.

```ramos
O que você quer?
Plástico, metal, vidro, madeira -> material pronto
Onda, distorção, brilho na borda, transição -> shader
Mudar uma coisinha em um material pronto -> onBeforeCompile
Efeito que precise rodar também em WebGPU -> TSL
```

O **TSL** é outro jeito de escrever shaders, em JavaScript. Vale aprender GLSL primeiro: as ideias são as mesmas, e quase todo exemplo da internet está nele.

## O que um shader não faz

- **Não lembra** do quadro anterior. Cada quadro começa do zero.
- **Não enxerga** o vizinho nem o resto da cena.
- **Não avisa** com `console.log`. Você descobre os números pintando.

Parecem defeitos, e são o motivo da velocidade. Se ninguém depende de ninguém, todos trabalham juntos.

> [!nao] Tentar escrever um laço que percorre os pixels
>
> O laço já existe: é a própria placa. O seu código é o **miolo** dele, com o lugar do pixel já na mão. Toda vez que pensar "para cada pixel", apague essa parte da frase.

> [!atencao] Aprenda mexendo
>
> Troque o `12.0` por `40.0`. Troque o `sin` por `fract`. Inverta `x` e `y`. Shader se aprende com a mão no número e o olho na tela, mais do que lendo. O pior que acontece é um retângulo preto.
