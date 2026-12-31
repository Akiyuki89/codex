> [!definicao]
>
> **`MeshBasicMaterial`** pinta a malha com uma cor ou uma imagem **sem levar a luz em conta**. O pixel sai igual de dia, de noite, de frente ou de costas.

> [!analogia] A tela do celular no escuro
>
> Apague a luz do quarto: a parede some, os móveis somem, e a foto na tela do celular continua com as **mesmas cores**. A tela não depende da lâmpada. Quem usa este material também não.

```animacao
celular-no-escuro-threejs
```

## Com e sem luz

```js cena.js
import * as THREE from "three";
import { cena, sol, aCadaQuadro } from "./palco.js";

const forma = new THREE.TorusKnotGeometry(0.5, 0.17, 128, 24);

const basico = new THREE.Mesh(forma, new THREE.MeshBasicMaterial({ color: "orange" }));
const padrao = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({ color: "orange" }));
basico.position.x = -1.1;
padrao.position.x = 1.1;
cena.add(basico, padrao);

aCadaQuadro((segundos) => {
  sol.intensity = Math.cos(segundos * 2) * 1.5 + 1.5; // o sol apaga e acende
});
```

O nó da direita escurece e clareia. O da esquerda não muda, e também não mostra o **relevo**: sem sombreado, vira uma mancha laranja.

É a luz que conta ao olho o que é redondo. Se a sua bola parece um círculo recortado, ela provavelmente está com este material.

## Onde ele é a escolha certa

| Caso | Por quê |
| --- | --- |
| Céu e fundo | Não recebe luz de lugar nenhum |
| Tela, letreiro, lâmpada | A peça **é** a fonte de luz |
| Placa com texto | As letras ficam legíveis em qualquer lugar |
| Logotipo com cor da marca | A cor não pode variar |
| Cenário com luz pintada | A imagem já traz sombra e brilho |
| Teste | Se aparece com ele e some com outro, falta luz |

O caso da luz pintada surpreende: muitos cenários bonitos e leves da web são modelos com `MeshBasicMaterial`. A luz foi calculada antes, em um programa de modelagem, e gravada na imagem.

## O teste da tela preta

Quando uma peça não aparece, troque o material dela por este:

```js trecho
peca.material = new THREE.MeshBasicMaterial({ color: "magenta" });
```

- **Apareceu**: o problema era luz ou normal.
- **Continuou sumida**: o problema é posição, câmera ou tamanho. Siga a [lista da tela preta](/conceitos/tela-preta-no-threejs).

O magenta é proposital: quase nada em uma cena tem essa cor.

## A cor exata

```js exata.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

const parede = new THREE.Mesh(
  new THREE.PlaneGeometry(50, 50),
  new THREE.MeshBasicMaterial({ color: "#3366cc" }),
);
parede.quaternion.copy(camera.quaternion);
cena.add(parede);

renderer.render(cena, camera);
const gl = renderer.getContext();
const pixel = new Uint8Array(4);
gl.readPixels(200, 200, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
console.log("pedi #3366cc, a tela mostra #" +
  [...pixel.slice(0, 3)].map((n) => n.toString(16).padStart(2, "0")).join(""));
```

O console mostra:

```text saída
pedi #3366cc, a tela mostra #3366cc
```

Duas coisas ainda podem mexer na cor: a **neblina** da cena e o **tone mapping** do renderizador, um ajuste de brilho parecido com o da câmera do celular. Para ficar de fora dos dois, use `fog: false` e `toneMapped: false`.

> [!nao] Acrescentar luzes e nada mudar
>
> Nenhuma luz afeta este material, e ele também não mostra sombra recebida. Se a peça precisa reagir, troque por `MeshStandardMaterial`.

> [!atencao] Um brilho de mentira
>
> Uma lâmpada com `MeshBasicMaterial` parece acesa, mas não ilumina o que está em volta. Coloque uma `PointLight` da mesma cor no mesmo lugar, e o truque se completa.
