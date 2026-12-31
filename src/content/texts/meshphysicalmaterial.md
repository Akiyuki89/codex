> [!definicao]
>
> **`MeshPhysicalMaterial`** tem tudo o que o `MeshStandardMaterial` tem, mais **camadas** para superfícies que ele não resolve: vidro, verniz, tecido e película colorida.

> [!analogia] A maçã do amor
>
> A maçã é vermelha e meio fosca. A calda por cima é **outra camada**, lisa e transparente, com o seu próprio brilho. Você vê o brilho da calda e a cor da maçã ao mesmo tempo. Uma camada só não faria os dois.

```animacao
maca-do-amor-threejs
```

## As quatro camadas famosas

```js cena.js
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { cena, renderer, sol } from "./palco.js";

sol.intensity = 0.5;
cena.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;

const receitas = [
  { color: "white", roughness: 0, transmission: 1, thickness: 0.6, ior: 1.5 },            // vidro
  { color: "darkred", roughness: 0.6, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.03 }, // carro
  { color: "#3b0a55", roughness: 1, sheen: 1, sheenColor: "violet", sheenRoughness: 0.4 }, // veludo
  { color: "#222222", roughness: 0.1, iridescence: 1, iridescenceIOR: 1.6 },               // película
];

const forma = new THREE.SphereGeometry(0.52, 64, 32);
receitas.forEach((receita, i) => {
  const bola = new THREE.Mesh(forma, new THREE.MeshPhysicalMaterial(receita));
  bola.position.x = (i - 1.5) * 1.2;
  cena.add(bola);
});

const fundo = new THREE.Mesh( // listras para o vidro entortar
  new THREE.PlaneGeometry(6, 1.6, 24, 1).toNonIndexed(),
  new THREE.MeshBasicMaterial({ vertexColors: true }),
);
const cores = [];
for (let i = 0; i < 24 * 6; i++) {
  const v = Math.floor(i / 6) % 2 ? 0.7 : 0.15;
  cores.push(v, v, v);
}
fundo.geometry.setAttribute("color", new THREE.Float32BufferAttribute(cores, 3));
fundo.position.set(-0.8, 0, -1.2);
cena.add(fundo);
```

Aparecem quatro bolas na frente de uma parede listrada. No vidro, as listras surgem **entortadas**. A segunda tem dois brilhos: o do verniz, nítido, e o da tinta, espalhado. A terceira tem a borda clara do veludo. A quarta muda de cor conforme o ângulo, como mancha de óleo na água.

## Vidro

| Propriedade | O que faz |
| --- | --- |
| `transmission` | Quanto da luz atravessa: 1 é vidro |
| `thickness` | Espessura; sem ela, o vidro não entorta nada |
| `ior` | Índice de refração: água 1,33, vidro 1,5, diamante 2,4 |
| `roughness` | Acima de 0, vira vidro jateado |
| `attenuationColor` e `attenuationDistance` | Cor do vidro grosso, como o verde da garrafa |
| `dispersion` | Separa as cores, como um prisma |

Deixe `transparent: false` e `opacity: 1`. O `transmission` não usa essa mistura: o vidro continua com brilho forte, mesmo sendo invisível no resto. Com `opacity: 0.2`, o brilho também some, e a peça parece filme plástico.

## O preço do vidro

Para mostrar o que está atrás, o Three.js precisa ter essa imagem **antes** de pintar o vidro. Ele desenha os objetos opacos em uma textura à parte:

```js custo.js
import * as THREE from "three";
import { cena, camera, renderer } from "./palco.js";

for (let i = 0; i < 50; i++) {
  const cubo = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.2),
    new THREE.MeshStandardMaterial({ color: "teal" }),
  );
  cubo.position.set((i % 10) * 0.3 - 1.35, Math.floor(i / 10) * 0.3 - 0.6, -1);
  cena.add(cubo);
}
const lente = new THREE.Mesh(
  new THREE.SphereGeometry(0.6, 48, 32),
  new THREE.MeshPhysicalMaterial({ roughness: 0, thickness: 0.5 }),
);
cena.add(lente);

for (const transmission of [0, 1]) {
  lente.material.transmission = transmission;
  renderer.render(cena, camera);
  console.log(`transmission ${transmission}:`, renderer.info.render.calls, "pedidos de desenho");
}
```

O console mostra:

```text saída
transmission 0: 51 pedidos de desenho
transmission 1: 101 pedidos de desenho
```

Uma única peça de vidro **dobrou** os pedidos. A segunda peça de vidro não dobra de novo, porque as duas usam a mesma textura. Mas também não se veem: um copo atrás de outro copo some. Para aliviar, diminua `renderer.transmissionResolutionScale`, que é 1, para 0.5.

## Vidro barato

Nem todo vidro precisa entortar. Uma janela plana passa bem com o material comum:

```js trecho
new THREE.MeshStandardMaterial({
  color: "lightblue",
  transparent: true,
  opacity: 0.25,
  roughness: 0.05,
});
```

As regras dessa mistura estão em [transparência](/conceitos/transparencia-no-threejs).

## Outras camadas

`anisotropy` estica o brilho em uma direção, como no fundo de panela escovado e no cabelo. `specularIntensity` enfraquece o brilho de um não metal. A espessura da película colorida fica em `iridescenceThicknessMinimum` e `iridescenceThicknessMaximum`, em nanômetros. O nome antigo, `iridescenceThicknessRange`, está em desuso.

> [!nao] Vidro preto ou invisível
>
> O vidro liso só tem reflexo para mostrar. Sem `cena.environment`, ele quase desaparece, e com fundo escuro parece buraco. Dê um ambiente antes de mexer nos números.

> [!atencao] Uma peça de destaque
>
> Use este material no produto que está no centro da tela, e o Standard no resto da cena. Quem olha repara no carro, e não no verniz do poste ao fundo.
