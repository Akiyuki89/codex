> [!definicao]
>
> Um **espaço de cor** é o combinado sobre o que os números de uma cor significam. As telas usam o **sRGB**. As contas de luz usam o **linear**, em que o dobro do número é o dobro de luz.

> [!analogia] A segunda vela
>
> Em um quarto escuro, acender uma vela muda tudo. Acender a **segunda** muda menos. A décima, ninguém nota. A luz cresceu igual em cada passo, mas o olho não sente assim. O sRGB fala a língua do olho, e o linear conta as velas.

```animacao
segunda-vela-threejs
```

## Escrever uma cor

```js escrever.js
import * as THREE from "three";

const jeitos = ["tomato", "#ff6347", "rgb(255, 99, 71)", "hsl(9, 100%, 64%)", 0xff6347];
for (const jeito of jeitos) {
  console.log(String(jeito).padEnd(18), "#" + new THREE.Color(jeito).getHexString());
}
```

```bash
node escrever.js
```

```text saída
tomato             #ff6347
#ff6347            #ff6347
rgb(255, 99, 71)   #ff6347
hsl(9, 100%, 64%)  #ff6347
16737095           #ff6347
```

O último é o hexadecimal como número, `0xff6347`, comum em exemplos antigos. Impresso, ele aparece em decimal.

## O número que surpreende

```js guardada.js
import * as THREE from "three";

const cinza = new THREE.Color("#808080"); // metade de 255
console.log("guardado:  ", cinza.r.toFixed(3));
console.log("na tela:   ", (cinza.getRGB({}, THREE.SRGBColorSpace).r).toFixed(3));

const luzes = new THREE.Color().addColors(cinza, cinza); // duas luzes iguais
console.log("somando 2: ", "#" + luzes.getHexString());
```

```bash
node guardada.js
```

```text saída
guardado:   0.216
na tela:    0.502
somando 2:  #b0b0b0
```

Você pediu metade, 0,5, e o objeto guarda **0,216**. Não é erro. Aquele cinza parece ter metade do brilho do branco, mas emite só 21,6% da luz. O Three.js converte na entrada, faz as contas com a luz de verdade e converte de volta ao mostrar.

A soma prova que faz diferença: duas luzes cinza dão um cinza claro, `#b0b0b0`. Se a conta usasse os números da tela, daria branco, e toda cena ficaria estourada.

**O caminho da cor**

```fluxo
#808080 -> linear 0.216 -> conta da luz -> volta para sRGB -> tela
```

## A foto lavada

A cor escrita no código é convertida sozinha. A **imagem**, não: o Three.js não tem como saber se ela é uma foto ou uma tabela de números. Quem diz é você:

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

function placa(comEspaco) {
  const tela = document.createElement("canvas");
  tela.width = tela.height = 128;
  const ctx = tela.getContext("2d");
  ["#7f1d1d", "#14532d", "#1e3a8a", "#808080"].forEach((cor, i) => {
    ctx.fillStyle = cor;
    ctx.fillRect((i % 2) * 64, Math.floor(i / 2) * 64, 64, 64);
  });
  const textura = new THREE.CanvasTexture(tela);
  if (comEspaco) textura.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ map: textura }),
  );
}

const lavada = placa(false);
const certa = placa(true);
lavada.position.x = -1;
certa.position.x = 1;
cena.add(lavada, certa);
```

As duas usam as mesmas quatro cores. À esquerda, sem a marcação, o vinho virou rosa e o cinza ficou claro. À direita, as cores certas.

| Textura | `colorSpace` |
| --- | --- |
| Cor (`map`), brilho próprio (`emissiveMap`) | `SRGBColorSpace` |
| Normal, aspereza, metal, oclusão, altura | Não mexa: são **números**, e não cores |
| Modelo glTF | O carregador já marca |
| Foto de ambiente `.hdr` | O carregador já marca |

## Mudar a cor com o tempo

```js trecho
peca.material.color.set("skyblue");           // troca
peca.material.color.lerp(alvo, 0.05);         // caminha até outra cor
peca.material.color.offsetHSL(0.01, 0, 0);    // gira o arco-íris
peca.material.color.multiplyScalar(0.9);      // escurece
```

Dá para copiar uma cor com `copy`. Escrever `a.color = b.color` faz os dois dividirem o mesmo objeto, como em [clonar objetos](/conceitos/clonar-objetos-no-threejs).

> [!nao] Ligar o `colorSpace` no mapa de normais
>
> A conversão muda os números, e o relevo fica torto: a luz vem do lado errado. A regra curta é: só marque o que **uma pessoa olharia** como foto.

> [!atencao] `color` e `map` se multiplicam
>
> Com uma foto no `map`, deixe `color` em branco, que é o padrão. Uma cor vermelha por cima tinge a foto inteira. Isso também serve de truque: uma só imagem cinza de madeira, tingida, vira dez madeiras.
