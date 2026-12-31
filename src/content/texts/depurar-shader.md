> [!definicao]
>
> **Depurar** um shader é descobrir por que a conta saiu errada sem poder imprimir nada. Há dois tipos de defeito: o que **não compila**, e o console conta, e o que compila e **pinta errado**. No segundo, a própria tela é o seu medidor.

> [!analogia] O papel de tornassol
>
> Na aula de química, ninguém vê a acidez de um líquido. Você molha uma tirinha de papel, e ela muda de **cor**: vermelho é ácido, azul é básico. O número estava invisível, e a cor o mostrou. Com shader é igual: pinte o número.

```animacao
papel-de-tornassol-threejs
```

## Quando não compila

```js quebrado.js
import * as THREE from "three";
import { cena } from "./palco.js";

cena.add(new THREE.Mesh(new THREE.PlaneGeometry(3, 2), new THREE.ShaderMaterial({
  fragmentShader: `
    uniform float tempo;
    void main() {
      float brilho = tempo * 2;
      gl_FragColor = vec4(vec3(brilho), 1.0);
    }`,
})));
```

O console do navegador mostra, entre outras linhas:

```text console
THREE.WebGLProgram: Shader Error 0 - VALIDATE_STATUS false
ERROR: 0:60: '*' : wrong operand types - no operation '*' exists that takes a left-hand operand of type 'uniform highp float' and a right operand of type 'const int' (or there is no acceptable conversion)
> 60:       float brilho = tempo * 2;
```

Leia pela seta `>`: ela aponta a **linha**. O número não bate com o seu arquivo, porque o Three.js escreve muitas linhas antes das suas. O trecho impresso é o que vale. Aqui, `tempo * 2` devia ser `tempo * 2.0`.

## Quando pinta errado

Troque a última linha pela dúvida. Cada pergunta tem a sua pintura:

```js cena.js
import * as THREE from "three";
import { cena, camera } from "./palco.js";

const perguntas = [
  "vec3(vUv, 0.0)",                          // a uv chegou? preto, vermelho, verde e amarelo nos cantos
  "vNormal * 0.5 + 0.5",                     // a normal chegou? -1 a 1 vira 0 a 1
  "vec3(conta)",                             // o número cru: o que passa de 1 estoura
  "conta < 0.0 ? vec3(1,0,1) : conta > 1.0 ? vec3(1,0.5,0) : vec3(conta)", // fora da faixa grita
];
perguntas.forEach((resposta, i) => {
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.75, 48, 32), new THREE.ShaderMaterial({
    vertexShader: `
      varying vec2 vUv; varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying vec2 vUv; varying vec3 vNormal;
      void main() {
        float conta = vNormal.y * 1.6; // o valor suspeito
        gl_FragColor = vec4(${resposta}, 1.0);
      }`,
  }));
  bola.position.x = (i - 1.5) * 1.7;
  cena.add(bola);
});
camera.position.set(0, 0, 5);
```

Da esquerda para a direita: a `uv`, a normal em tons pastel, o número cru em cinza e o número com **alarme**. Na última, o magenta marca o que ficou negativo, e o laranja, o que passou de 1. Na terceira, os dois casos se escondiam no preto e no branco.

## Ler o número exato

Se a cor não basta, desenhe em uma textura pequena e leia o pixel de volta:

```js trecho
const alvo = new THREE.WebGLRenderTarget(1, 1, { type: THREE.FloatType });
renderer.setRenderTarget(alvo);
renderer.render(cena, camera);
renderer.setRenderTarget(null);
const pixel = new Float32Array(4);
await renderer.readRenderTargetPixelsAsync(alvo, 0, 0, 1, 1, pixel);
console.log("vermelho, verde, azul, opacidade:", pixel);
```

Com `FloatType`, o número volta **inteiro**, até negativo. Ler da placa é lento: só para investigar.

## Roteiro da tela preta

```ramos
O que você vê
Preto, com erro no console -> não compilou: leia a seta
Preto, sem erro -> devolva vec4(1.0, 0.0, 1.0, 1.0) e veja se pinta
Magenta não apareceu -> o problema é o vertex, a câmera ou o objeto
Magenta apareceu -> a conta da cor: pinte uma variável por vez
Pisca ou tem pontos soltos -> divisão por zero ou raiz de negativo
```

A divisão por zero e o `sqrt` de um negativo produzem um valor que não é número, o **NaN**. Cada placa pinta de um jeito, e um blur espalha a sujeira. Proteja: `max(x, 0.0001)`.

> [!nao] Funciona no meu computador e falha no celular
>
> No celular, a precisão padrão pode ser menor, e números grandes perdem as casas do fim. O tempo é o culpado de sempre: depois de uma hora, `sin(tempo)` anda aos pulos. Volte o tempo a zero de vez em quando, ou use o resto da divisão.

> [!atencao] O programa inteiro que a placa recebeu
>
> Depois do primeiro desenho, `renderer.info.programs` lista os shaders montados. Passe o `fragmentShader` de um deles a `renderer.getContext().getShaderSource(...)`, e sai o texto completo. O de um `MeshStandardMaterial` tem perto de duas mil linhas.
