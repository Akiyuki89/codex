> [!definicao]
>
> **Tela preta** é quando a cena roda e nada aparece. Quase nunca é defeito da biblioteca. Falta luz, a câmera olha para o lado errado, o tamanho está fora de escala ou nada foi desenhado.

> [!analogia] O abajur que não acende
>
> Você não abre o abajur primeiro. Confere se **está na tomada**, se há luz na casa, se a **lâmpada** queimou, e só então olha o interruptor. A ordem poupa tempo: do mais comum e mais rápido para o mais raro.

```animacao
abajur-que-nao-acende-threejs
```

## As cinco perguntas

### 1. Há erro no console?

F12, aba Console. Um erro em vermelho no começo impede todo o resto. Leia o primeiro, porque os outros costumam ser consequência.

### 2. O canvas está na página?

Pinte o fundo de uma cor berrante:

```js trecho
cena.background = new THREE.Color("hotpink");
```

- Ficou **rosa**: o desenho funciona. O problema está no objeto, na câmera ou na luz. Vá para a pergunta 3.
- Continuou **preto ou branco**: faltou `render`, faltou colocar o canvas na página ou ele tem altura zero.

### 3. É falta de luz?

Troque o material de tudo por um que dispensa luz:

```js trecho
cena.overrideMaterial = new THREE.MeshNormalMaterial();
```

Apareceu colorido? Faltava luz. Apague a linha e ponha uma.

### 4. A câmera está olhando para o objeto?

Os objetos nascem em `(0, 0, 0)`, e a câmera também. Ela fica **dentro** do cubo, e o lado de dentro não é desenhado. Afaste e aponte:

```js trecho
camera.position.set(3, 3, 5);
camera.lookAt(0, 0, 0);
```

### 5. O tamanho faz sentido?

Um modelo pode vir em milímetros e medir 1.800 onde você esperava 1,8. Ou o contrário: medir 0,002 e estar lá, menor que um pixel.

## Um programa que investiga

Este arquivo faz as perguntas 3, 4 e 5 sozinho. Ele não desenha, então roda até no terminal:

```js investigar.js
import * as THREE from "three";

const PRECISAM_DE_LUZ = /Standard|Physical|Lambert|Phong|Toon/;

export function investigar(cena, camera) {
  const achados = [];
  let malhas = 0;
  let luzes = 0;
  let pedemLuz = 0;

  cena.updateMatrixWorld();
  camera.updateMatrixWorld();
  cena.traverseVisible((objeto) => {
    if (objeto.isLight) luzes++;
    if (!objeto.isMesh) return;
    malhas++;
    if (PRECISAM_DE_LUZ.test(objeto.material.type)) pedemLuz++;
  });

  if (malhas === 0) return ["nenhuma malha visível na cena"];
  if (pedemLuz && !luzes && !cena.environment) achados.push(`${pedemLuz} malha(s) pedem luz, e não há nenhuma`);

  const caixa = new THREE.Box3().setFromObject(cena);
  const medida = caixa.getSize(new THREE.Vector3()).length();
  if (medida > camera.far) achados.push(`conteúdo enorme: ${medida.toFixed(0)} de diagonal`);
  if (medida < 0.01) achados.push(`conteúdo minúsculo: ${medida.toFixed(4)} de diagonal`);

  const olho = camera.getWorldPosition(new THREE.Vector3());
  const visao = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const campo = new THREE.Frustum().setFromProjectionMatrix(visao);
  if (caixa.containsPoint(olho)) achados.push("a câmera está dentro do conteúdo");
  else if (!campo.intersectsBox(caixa)) achados.push("a câmera não está vendo nada");

  return achados.length ? achados : ["nada suspeito: confira render, canvas e console"];
}
```

Agora, quatro cenas com defeito e uma boa:

```js testar.js
import * as THREE from "three";
import { investigar } from "./investigar.js";

function montar({ z = 5, escala = 1, luz = true, virada = false, visivel = true } = {}) {
  const cena = new THREE.Scene();
  const cubo = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
  cubo.scale.setScalar(escala);
  cubo.visible = visivel;
  cena.add(cubo);
  if (luz) cena.add(new THREE.AmbientLight());
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = z;
  if (virada) camera.rotation.y = Math.PI;
  return investigar(cena, camera);
}

console.log("sem luz:       ", montar({ luz: false }));
console.log("câmera no zero:", montar({ z: 0 }));
console.log("de costas:     ", montar({ virada: true }));
console.log("em milímetros: ", montar({ escala: 1800 }));
console.log("cena boa:      ", montar());
```

```bash
node testar.js
```

```text saída
sem luz:        [ '1 malha(s) pedem luz, e não há nenhuma' ]
câmera no zero: [ 'a câmera está dentro do conteúdo' ]
de costas:      [ 'a câmera não está vendo nada' ]
em milímetros:  [
  'conteúdo enorme: 3118 de diagonal',
  'a câmera está dentro do conteúdo'
]
cena boa:       [ 'nada suspeito: confira render, canvas e console' ]
```

O penúltimo caso tem **dois** defeitos ligados: o objeto é tão grande que engoliu a câmera.

## As que mais enganam

| Sintoma | Causa |
| --- | --- |
| Funciona às vezes | A cena foi desenhada antes de o modelo carregar. Desenhe em laço ou depois do carregamento |
| Um modelo aparece todo preto | Metal sem nada para refletir, ou textura que não carregou |
| Some ao chegar perto | `near` da câmera grande demais |
| Some ao ir para longe | `far` pequeno demais |
| Some quando gira | Só um [lado da face](/conceitos/lados-da-face) é desenhado |
| Aparece em um computador e em outro não | WebGL desligado ou contexto perdido |

> [!nao] Mudar cinco coisas de uma vez
>
> A imagem volta, e você não sabe por quê. Na semana seguinte, o problema também volta. Uma mudança, um teste.

> [!atencao] Guarde uma cena que funciona
>
> Mantenha em uma pasta o [palco com o cubo](/conceitos/threejs-com-vite). Quando algo sumir, leve o objeto com problema para lá. Se aparecer, o defeito está na sua cena. Se não, está no objeto.
