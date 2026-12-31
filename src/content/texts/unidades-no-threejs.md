> [!definicao]
>
> No Three.js, as medidas **não têm unidade**. O número 1 é só 1. O costume, seguido pelo formato glTF, pela física e pela realidade virtual, é tratar **1 como um metro**.

> [!analogia] A receita que pede "um copo"
>
> Se todo mundo usa o **mesmo copo**, o bolo dá certo, seja ele grande ou pequeno. O desastre acontece quando a farinha é medida no copo de requeijão e o leite, no de café.

```animacao
copo-de-medida-threejs
```

## Escolha metros

```js medidas.js
import * as THREE from "three";

const objetos = {
  porta: new THREE.BoxGeometry(0.8, 2.1, 0.04),
  mesa: new THREE.BoxGeometry(1.4, 0.75, 0.8),
  xicara: new THREE.CylinderGeometry(0.04, 0.03, 0.08),
};

for (const [nome, forma] of Object.entries(objetos)) {
  forma.computeBoundingBox();
  const { x, y, z } = forma.boundingBox.getSize(new THREE.Vector3());
  console.log(nome, [x, y, z].map((n) => `${Math.round(n * 100)} cm`).join(" x "));
}
```

```bash
node medidas.js
```

```text saída
porta 80 cm x 210 cm x 4 cm
mesa 140 cm x 75 cm x 80 cm
xicara 8 cm x 8 cm x 8 cm
```

Você sabe a altura de uma porta sem pensar. Se ela mede 2,1, dá para conferir qualquer coisa ao lado dela.

## Quem espera metros

| Recurso | O que acontece se 1 for outra coisa |
| --- | --- |
| Física | A gravidade é 9,81 por segundo ao quadrado. Uma sala de 400 de largura cai em câmera lenta |
| Realidade virtual | O mundo aparece de verdade no tamanho dos números |
| Luz pontual | A força diminui com o quadrado da distância. Em centímetros, some |
| Modelos glTF | O padrão define metros |

## Achar a escala de um modelo

Quando um arquivo vem do tamanho errado, **meça** antes de chutar:

```js medir.js
import * as THREE from "three";

// finge que este grupo veio de um arquivo em milímetros
const cadeira = new THREE.Group();
cadeira.add(new THREE.Mesh(new THREE.BoxGeometry(450, 900, 500)));

export function deixarComAltura(objeto, metros) {
  const caixa = new THREE.Box3().setFromObject(objeto);
  const altura = caixa.getSize(new THREE.Vector3()).y;
  objeto.scale.multiplyScalar(metros / altura);
  return altura;
}

console.log("altura no arquivo:", deixarComAltura(cadeira, 0.9));
console.log("escala aplicada:", cadeira.scale.x);
```

```bash
node medir.js
```

```text saída
altura no arquivo: 900
escala aplicada: 0.001
```

`Box3` é uma caixa que envolve o objeto inteiro. `getSize` dá as três medidas dela.

| Altura estranha | Provável unidade do arquivo |
| --- | --- |
| 900 para uma cadeira | Milímetros, comum em CAD |
| 90 | Centímetros |
| 35 | Polegadas |

## Longe demais, a imagem treme

A placa de vídeo guarda posições com cerca de **sete algarismos**. Perto do zero, sobra precisão. Longe, falta:

```js tremor.js
for (const lugar of [1, 10_000, 100_000, 1_000_000]) {
  const passo = Math.fround(lugar + 0.01) - Math.fround(lugar);
  console.log(`em ${lugar.toLocaleString("pt-BR")}, andar 1 cm vira ${(passo * 100).toFixed(2)} cm`);
}
```

```bash
node tremor.js
```

```text saída
em 1, andar 1 cm vira 1.00 cm
em 10.000, andar 1 cm vira 0.98 cm
em 100.000, andar 1 cm vira 0.78 cm
em 1.000.000, andar 1 cm vira 0.00 cm
```

A cem quilômetros do centro, o passo já sai errado. A mil quilômetros, um centímetro **não existe**: o objeto fica parado e depois salta. Em mapas e mundos enormes, a saída é manter a câmera perto do zero e mover o mundo.

> [!nao] Misturar centímetros e metros com `scale` espalhado
>
> Um grupo em 0,01, outro em 100, um filho em 10: ninguém mais sabe o tamanho de nada. Corrija a escala **uma vez**, na entrada do modelo.

> [!atencao] Fuja também do minúsculo
>
> Uma joia de 0,01 com a câmera a 0,05 esbarra no `near` da câmera, que costuma ser 0,1, e some. Para cenas de coisas pequenas, vale combinar que 1 é um centímetro, e anotar isso no projeto.
