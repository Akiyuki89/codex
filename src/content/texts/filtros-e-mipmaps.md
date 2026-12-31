> [!definicao]
>
> **Filtro** é a regra que escolhe a cor quando um ponto da tela não cai exatamente em um ponto da imagem. **Mipmaps** são versões cada vez menores da mesma imagem, usadas quando a peça está longe.

> [!analogia] O outdoor da estrada
>
> De longe, o rosto no outdoor é perfeito. Encoste o nariz e só há **bolas de tinta**. E o contrário: cole o outdoor inteiro em um selo, e os detalhes viram sujeira. Para o selo, a gráfica faz uma versão **menor e já simplificada**.

```animacao
outdoor-da-estrada-threejs
```

## Dois problemas opostos

| A peça está | Um pixel da tela cobre | Sem filtro | Propriedade |
| --- | --- | --- | --- |
| Muito perto | Uma fração de pixel da foto | Quadradões | `magFilter` |
| Muito longe | Dezenas de pixels da foto | Chiado que pisca | `minFilter` |

## De perto: liso ou quadriculado

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const desenho = ["..XX..", ".XXXX.", "X.XX.X", "XXXXXX", ".X..X.", "X....X"];
const tela = document.createElement("canvas");
tela.width = tela.height = 6;
const ctx = tela.getContext("2d");
desenho.forEach((linha, y) => [...linha].forEach((ponto, x) => {
  ctx.fillStyle = ponto === "X" ? "limegreen" : "#0b1020";
  ctx.fillRect(x, y, 1, 1);
}));

[THREE.LinearFilter, THREE.NearestFilter].forEach((filtro, i) => {
  const imagem = new THREE.CanvasTexture(tela);
  imagem.colorSpace = THREE.SRGBColorSpace;
  imagem.magFilter = filtro;
  const quadro = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 1.8),
    new THREE.MeshBasicMaterial({ map: imagem }),
  );
  quadro.position.x = i ? 1.1 : -1.1;
  cena.add(quadro);
});
```

É um monstrinho de 6 por 6 pixels. À esquerda, o `LinearFilter` mistura os vizinhos e sai uma mancha verde. À direita, o `NearestFilter` escolhe o mais próximo, e cada pixel vira um quadrado perfeito. É o visual de jogo antigo e de mundo de blocos.

## De longe: as cópias menores

```js copias.js
let lado = 1024;
let total = 0;
const lados = [];
while (lado >= 1) {
  lados.push(lado);
  total += lado * lado;
  lado /= 2;
}
console.log(lados.join(" "));
console.log("memória a mais:", ((total / 1024 ** 2 - 1) * 100).toFixed(1) + "%");
```

```bash
node copias.js
```

```text saída
1024 512 256 128 64 32 16 8 4 2 1
memória a mais: 33.3%
```

O Three.js pede à placa que crie essas cópias ao receber a imagem. Na hora de pintar, ela escolhe a que tem o tamanho parecido com o da peça na tela. O chiado some, porque cada ponto já é a média de uma área.

O padrão, `LinearMipmapLinearFilter`, mistura ainda duas cópias vizinhas, para não aparecer um degrau entre elas. Serve bem para quase tudo.

| Quando mudar | Ajuste |
| --- | --- |
| Pixel art | `magFilter = NearestFilter`; o `minFilter` pode ficar |
| Imagem de interface, sempre no tamanho real | `minFilter = LinearFilter` e `generateMipmaps = false` |
| Tabela de números | `NearestFilter` nos dois |

## O chão que vira borrão

Um piso visto quase de lado fica comprido em uma direção e espremido na outra. O mipmap escolhe a cópia pela direção espremida, e o chão vira um borrão a poucos metros. A **anisotropia** lê mais amostras ao longo do comprimento:

```js chao.js
import * as THREE from "three";
import { cena, camera, controles, renderer } from "./palco.js";

const cor = await new THREE.TextureLoader().loadAsync("/tijolo/cor.jpg");
cor.colorSpace = THREE.SRGBColorSpace;
cor.wrapS = cor.wrapT = THREE.RepeatWrapping;
cor.repeat.set(10, 40);

const maximo = renderer.capabilities.getMaxAnisotropy();
[1, maximo].forEach((quanto, i) => {
  const imagem = cor.clone();
  imagem.anisotropy = quanto;
  const piso = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 40),
    new THREE.MeshBasicMaterial({ map: imagem }),
  );
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(i ? 5.05 : -5.05, 0, -18);
  cena.add(piso);
});

controles.enabled = false;
camera.position.set(0, 0.8, 4);
camera.lookAt(0, 0, -6);
```

São dois pisos lado a lado. À direita, com o valor máximo, as fileiras de tijolos continuam visíveis bem mais longe.

O máximo depende da placa e costuma ser 16. Valores de 4 a 8 já resolvem quase todo chão. Nas peças vistas de frente, não muda nada.

> [!nao] Confundir borrão com imagem pequena
>
> Aumentar a foto para 4096 não conserta um chão borrado de lado; só gasta memória. Ligue a anisotropia antes. Já o borrão **de perto e de frente**, esse sim pede uma imagem maior.

> [!atencao] Cuidado com `NearestFilter` na redução
>
> O chiado volta, porque cada pixel da tela sorteia um ponto da foto. Em pixel art, use `NearestMipmapLinearFilter` no `minFilter`: quadrados de perto e calma de longe.
