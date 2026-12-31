> [!definicao]
>
> **Fresnel** é um efeito real: uma superfície **reflete mais** quando você a olha de lado, quase raspando. Em shader, vira uma conta curta que acende o **contorno** dos objetos.

> [!analogia] A beira do lago
>
> Olhe para os seus pés: você vê as **pedras do fundo**. Olhe para o outro lado do lago: vê só o **céu refletido**. A água é a mesma. O que mudou foi o ângulo do olhar. Toda superfície lisa faz isso, até a maçã.

```animacao
beira-do-lago-threejs
```

## Quatro bolas, quatro contas

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

const tempo = { value: 0 };
const vertexShader = `
  varying vec3 vNormal; varying vec3 vLugar;
  void main() {
    vec4 mundo = modelMatrix * vec4(position, 1.0);
    vLugar = mundo.xyz;                                  // lugar no mundo
    vNormal = normalize(mat3(modelMatrix) * normal);     // direção no mundo
    gl_Position = projectionMatrix * viewMatrix * mundo;
  }`;
const receitas = [
  // 1. só a luz difusa
  "cor = vec3(0.9, 0.35, 0.25) * (0.1 + difusa);",
  // 2. difusa mais um ponto de brilho
  "cor = vec3(0.9, 0.35, 0.25) * (0.1 + difusa) + vec3(1.0) * pow(max(dot(n, meio), 0.0), 60.0);",
  // 3. fresnel como luz de contorno
  "cor = vec3(0.05, 0.1, 0.2) + vec3(0.3, 0.8, 1.0) * fresnel;",
  // 4. holograma: borda, listras e transparência
  "cor = vec3(0.2, 1.0, 0.7); opacidade = fresnel + 0.25 * step(0.5, fract(vLugar.y * 12.0 - tempo));",
];
const bolas = receitas.map((receita, i) => {
  const bola = new THREE.Mesh(new THREE.TorusKnotGeometry(0.45, 0.17, 160, 24), new THREE.ShaderMaterial({
    uniforms: { tempo },
    transparent: true,
    vertexShader,
    fragmentShader: `
      uniform float tempo;
      varying vec3 vNormal; varying vec3 vLugar;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 paraLuz = normalize(vec3(1.0, 1.5, 1.0));
        vec3 paraOlho = normalize(cameraPosition - vLugar);
        vec3 meio = normalize(paraLuz + paraOlho);
        float difusa = max(dot(n, paraLuz), 0.0);
        float fresnel = pow(1.0 - max(dot(n, paraOlho), 0.0), 3.0);
        vec3 cor; float opacidade = 1.0;
        ${receita}
        gl_FragColor = vec4(cor, opacidade);
        #include <colorspace_fragment>
      }`,
  }));
  bola.position.x = (i - 1.5) * 1.75;
  cena.add(bola);
  return bola;
});
camera.position.set(0, 0.3, 5);
aCadaQuadro((segundos) => {
  tempo.value = segundos;
  for (const bola of bolas) bola.rotation.y = segundos * 0.4;
});
```

Quatro nós, da esquerda para a direita: fosco, com pontos de brilho, escuro com contorno azul aceso e um holograma verde listrado.

## Os dois encontros

Tudo sai do **produto escalar** de setas de tamanho 1. Ele dá 1 quando elas concordam, 0 quando fazem um canto reto e negativo quando se opõem.

| Encontro | Conta | Dá |
| --- | --- | --- |
| Normal e luz | `dot(n, paraLuz)` | Claro onde a face olha para a lâmpada |
| Normal e olho | `1.0 - dot(n, paraOlho)` | Aceso onde a face foge de você |
| Normal e meio dos dois | `pow(dot(n, meio), 60.0)` | O pontinho de brilho |

O `pow` concentra. Quanto maior o número, mais fina a borda ou menor o ponto:

```js fresnel.js
for (const graus of [0, 30, 60, 80, 90]) {
  const encontro = Math.cos(graus * Math.PI / 180);
  const f = (forca) => ((1 - encontro) ** forca).toFixed(2);
  console.log(`${String(graus).padStart(2)} graus | força 1: ${f(1)} | força 3: ${f(3)} | força 5: ${f(5)}`);
}
```

```bash
node fresnel.js
```

```text saída
 0 graus | força 1: 0.00 | força 3: 0.00 | força 5: 0.00
30 graus | força 1: 0.13 | força 3: 0.00 | força 5: 0.00
60 graus | força 1: 0.50 | força 3: 0.12 | força 5: 0.03
80 graus | força 1: 0.83 | força 3: 0.56 | força 5: 0.39
90 graus | força 1: 1.00 | força 3: 1.00 | força 5: 1.00
```

De frente, zero. Só perto dos 90 graus, na beirada, ele sobe.

## No mesmo espaço

A normal pode estar no espaço do objeto, do mundo ou da câmera. A luz e o olho também. Compare setas do **mesmo** espaço.

Aqui, tudo está no do **mundo**: `modelMatrix` leva o ponto, e `cameraPosition` já vem nele. Se você usa `normalMatrix`, a normal vai para o espaço da câmera, e a direção do olho passa a ser outra.

## Onde se usa

- **Atmosfera de planeta.** Uma bola um pouco maior, `side: THREE.BackSide`, mistura aditiva e fresnel azul.
- **Bolha e vidro.** Quase invisível no meio, com a borda acesa.
- **Campo de força.** Fresnel mais um ruído que anda.
- **Objeto selecionado.** Um contorno que pulsa.

Para um reflexo de verdade, o `MeshStandardMaterial` já calcula o fresnel. Não refaça o que ele faz bem.

> [!nao] A luz acompanha a câmera quando giro
>
> A normal está no espaço da câmera, e a direção da luz foi escrita como se fosse do mundo. Passe a luz para o mesmo lado, com `viewMatrix * vec4(paraLuz, 0.0)`. O zero no fim diz que é direção.

> [!atencao] Em objeto escalado torto
>
> Se a escala é diferente em cada eixo, `mat3(modelMatrix) * normal` entorta as normais. A `normalMatrix` corrige isso, porque é a inversa transposta. Com escala igual nos três, tanto faz.
