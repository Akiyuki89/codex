> [!definicao]
>
> **Radiano** é outra unidade para medir ângulo, em que uma volta inteira vale **2π**, perto de 6,28. O Three.js usa radianos em todas as rotações, porque as funções de seno e cosseno do JavaScript também usam.

> [!analogia] Quilômetro e milha
>
> A estrada é a mesma. Uma placa diz 100 km, e outra, 62 milhas. Quem lê 62 e entende quilômetros **erra o caminho**. Graus e radianos são assim: o giro é o mesmo, o número é outro.

```animacao
quilometro-e-milha-threejs
```

## A tabela que vale decorar

| Giro | Graus | No código |
| --- | --- | --- |
| Uma volta | 360 | `Math.PI * 2` |
| Meia volta | 180 | `Math.PI` |
| Um quarto | 90 | `Math.PI / 2` |
| Um oitavo | 45 | `Math.PI / 4` |
| Um doze avos | 30 | `Math.PI / 6` |

Pense em `Math.PI` como "**meia volta**". O resto sai dividindo. O porquê do π está em [radianos](/conceitos/radianos).

## Converter

```js converter.js
import * as THREE from "three";

const { degToRad, radToDeg } = THREE.MathUtils;

for (const graus of [30, 90, 180, 360]) {
  console.log(graus, "graus =", degToRad(graus).toFixed(4), "radianos");
}
console.log("1 radiano =", radToDeg(1).toFixed(1), "graus");
console.log("girar 90 sem converter dá", radToDeg(90 % (Math.PI * 2)).toFixed(0), "graus");
```

```bash
node converter.js
```

```text saída
30 graus = 0.5236 radianos
90 graus = 1.5708 radianos
180 graus = 3.1416 radianos
360 graus = 6.2832 radianos
1 radiano = 57.3 graus
girar 90 sem converter dá 117 graus
```

A última linha mostra o erro clássico. `rotation.y = 90` não dá erro. São 90 radianos, mais de catorze voltas, e o objeto para em um ângulo qualquer.

## Na cena

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const { degToRad } = THREE.MathUtils;
const material = new THREE.MeshStandardMaterial({ color: "orange" });

[0, 45, 90].forEach((graus, i) => {
  const prancha = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.4), material);
  prancha.position.x = (i - 1) * 1.6;
  prancha.rotation.z = degToRad(graus);
  cena.add(prancha);
});
```

Três pranchas: uma deitada, uma inclinada e uma em pé.

## Para que lado gira

Aponte o polegar da mão direita para o lado **positivo** do eixo. Os outros dedos se fecham no sentido do giro **positivo**. Em `rotation.z`, com Z vindo para você, o giro é contra o relógio, como na prancha do meio.

## A exceção

O campo de visão da câmera é em **graus**:

```js trecho
const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 100); // 50 graus
```

Já o `angle` da luz spot é em radianos. Na dúvida, a documentação escreve "in radians" ou "in degrees".

> [!sim] Guarde graus só na entrada
>
> Se alguém digita graus em um campo, converta ali mesmo. Do lado de dentro, tudo em radianos.

> [!nao] Escrever `3.14` no lugar de `Math.PI`
>
> O erro é pequeno, mas se acumula. Depois de muitas voltas, a porta não fecha direito.

> [!atencao] Nomes que terminam em `Graus`
>
> Uma variável chamada `anguloGraus` ou `anguloRad` evita a conversão em dobro. `degToRad(degToRad(90))` dá 0,027, e o objeto parece não girar.
