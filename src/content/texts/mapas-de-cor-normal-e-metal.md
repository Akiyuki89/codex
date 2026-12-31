> [!definicao]
>
> Um **mapa** é uma textura que controla **uma propriedade** do material, ponto por ponto. No lugar de uma aspereza para a peça toda, você dá uma imagem que diz a aspereza de cada lugar.

> [!analogia] A maquiagem do ator
>
> A base dá a cor. O pó tira o brilho da testa. O brilho vai só na boca. A sombra faz o nariz **parecer** mais fino, sem mudar o nariz. São quatro produtos para um rosto, e cada um cuida de uma coisa.

```animacao
maquiagem-do-ator-threejs
```

## A cada mapa, um passo

```js cena.js
import * as THREE from "three";
import { cena, sol } from "./palco.js";

const carregador = new THREE.TextureLoader();
const [cor, normal, aspereza] = await Promise.all(
  ["cor", "normal", "aspereza"].map((n) => carregador.loadAsync(`/tijolo/${n}.jpg`)),
);
cor.colorSpace = THREE.SRGBColorSpace; // só a cor

const passos = [
  { map: cor },
  { map: cor, normalMap: normal },
  { map: cor, normalMap: normal, roughnessMap: aspereza },
];

passos.forEach((mapas, i) => {
  const placa = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshStandardMaterial(mapas),
  );
  placa.position.x = (i - 1) * 1.6;
  cena.add(placa);
});

sol.position.set(4, 3, 1.2); // luz de lado: é ela que mostra o relevo
```

À esquerda, uma foto colada em um papelão. No meio, os tijolos **saltam**: cada um tem um lado claro e um escuro. À direita, a luz ainda encontra partes mais lisas. São sempre os mesmos dois triângulos.

## O que cada um guarda

| Mapa | Guarda | Cor do arquivo |
| --- | --- | --- |
| `map` | A cor, sem sombra | Colorido |
| `normalMap` | Uma direção por pixel | Azulado |
| `roughnessMap` | Aspereza de 0 a 1 | Cinza |
| `metalnessMap` | Metal: sim ou não | Preto e branco |
| `emissiveMap` | Onde solta luz própria | Preto, com partes coloridas |

O valor do mapa é **multiplicado** pelo número do material. Com `metalnessMap`, use `metalness: 1`: o padrão é 0, e zero vezes qualquer imagem é zero. A aspereza já nasce em 1.

## Ler o azul do mapa de normais

Vermelho é a inclinação para os lados, verde para cima e azul para fora. Uma superfície reta aponta para fora, e daí vem o azul:

```js normal.js
const paraDirecao = (rgb) => rgb.map((v) => ((v / 255) * 2 - 1).toFixed(2)).join("  ");

console.log("azul comum (128, 128, 255):", paraDirecao([128, 128, 255]));
console.log("rosado     (220, 128, 210):", paraDirecao([220, 128, 210]));
console.log("esverdeado (128, 220, 210):", paraDirecao([128, 220, 210]));
```

```bash
node normal.js
```

```text saída
azul comum (128, 128, 255): 0.00  0.00  1.00
rosado     (220, 128, 210): 0.73  0.00  0.65
esverdeado (128, 220, 210): 0.00  0.73  0.65
```

Há dois costumes para o verde. O Three.js usa o do **OpenGL**, em que verde é para cima. Muitos sites oferecem os dois arquivos: escolha `nor_gl` ou "OpenGL". Se só houver o do DirectX, vire o verde com `normalScale: new THREE.Vector2(1, -1)`.

O mesmo `normalScale` controla a força: 0,5 suaviza, 2 exagera.

## Um arquivo, vários mapas

Aspereza e metal precisam de um número por pixel, e uma imagem tem três canais. Por isso existe o pacote **ARM**, também usado pelo glTF:

| Canal | Guarda | Quem lê |
| --- | --- | --- |
| Vermelho | Oclusão | `aoMap` |
| Verde | Aspereza | `roughnessMap` |
| Azul | Metal | `metalnessMap` |

```js trecho
const arm = await carregador.loadAsync("/tijolo/arm.jpg");
const material = new THREE.MeshStandardMaterial({
  map: cor,
  normalMap: normal,
  aoMap: arm,
  roughnessMap: arm,
  metalnessMap: arm,
  metalness: 1,
});
```

A mesma textura em três lugares ocupa a memória de uma. São duas imagens a menos para baixar.

> [!nao] Tijolos afundados no lugar de saltados
>
> O relevo está invertido: a luz vem de cima e a sombra também. É o mapa do DirectX em um programa do OpenGL. Troque o arquivo ou inverta o segundo número do `normalScale`.

> [!atencao] De perto, a mentira aparece
>
> O mapa de normais só engana a luz. O contorno continua reto, e nada cobre o que está atrás. Para uma parede vista de lado e de muito perto, é a hora do [deslocamento](/conceitos/oclusao-relevo-e-deslocamento).
