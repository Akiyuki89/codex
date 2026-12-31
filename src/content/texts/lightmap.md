> [!definicao]
>
> Um **lightmap** é uma textura com a **luz já calculada** de cada ponto da cena: claro, escuro, sombra e luz rebatida. O processo de gerar essa imagem se chama assar, ou *baking*.

> [!analogia] A marmita
>
> Cozinhar na hora é ótimo e toma uma hora por refeição. No domingo, você cozinha com calma, com tempero e fogo baixo, e **congela**. Na terça, são três minutos. Só não dá para mudar o cardápio na terça.

```animacao
marmita-da-semana-threejs
```

## Uma luz pintada

Um lightmap de verdade sai de um programa como o Blender. Para entender a ideia, dá para calcular um pequeno aqui mesmo:

```js cena.js
import * as THREE from "three";
import { cena, sol } from "./palco.js";

cena.remove(...cena.children.filter((objeto) => objeto.isLight)); // nenhuma luz acesa

const lado = 128;
const lampadas = [[0.3, 0.35, 0.09], [0.75, 0.6, 0.05]]; // lugar no piso e altura
const dados = new Uint8Array(lado * lado * 4);
for (let y = 0; y < lado; y++) {
  for (let x = 0; x < lado; x++) {
    let luz = 0.12;
    for (const [lx, ly, h] of lampadas) {
      const d2 = (x / lado - lx) ** 2 + (y / lado - ly) ** 2 + h;
      luz += (h * h) / (d2 * d2); // cai com a distância
    }
    const pilar = Math.abs(x / lado - 0.5) < 0.05 && y / lado < 0.5;
    if (pilar) luz *= 0.35; // uma sombra pintada
    dados.set([255, 220, 170].map((c) => Math.min(255, c * luz)), (y * lado + x) * 4);
    dados[(y * lado + x) * 4 + 3] = 255;
  }
}
const luzAssada = new THREE.DataTexture(dados, lado, lado);
luzAssada.colorSpace = THREE.SRGBColorSpace;
luzAssada.magFilter = THREE.LinearFilter;
luzAssada.needsUpdate = true;

const piso = new THREE.Mesh(
  new THREE.PlaneGeometry(5, 5),
  new THREE.MeshBasicMaterial({ color: "white", lightMap: luzAssada, lightMapIntensity: Math.PI }),
);
piso.rotation.x = -Math.PI / 2;
cena.add(piso);
```

Aparecem dois círculos de luz quente e uma faixa de sombra sobre um piso, em uma cena **sem nenhuma lâmpada**. O material é o mais leve que existe.

## Separar a cor da luz

Há dois jeitos de assar:

| | Tudo em uma imagem | Cor e luz separadas |
| --- | --- | --- |
| Material | `MeshBasicMaterial` com `map` | `map` para a cor, `lightMap` para a luz |
| Piso que se repete | Não pode: cada azulejo tem outra luz | Pode |
| Memória | Uma imagem grande por peça | A cor é pequena e repetida; a luz, borrada, cabe em pouco |
| Combina com | Cena pequena, uma sala | Cena grande, vários ambientes |

Com imagens separadas, a luz pode ter poucos pixels, porque ela muda devagar:

```js memoria.js
const mb = (lado) => (lado * lado * 4 * 4) / 3 / 1024 ** 2;
console.log("uma sala, tudo junto em 4096:       ", mb(4096).toFixed(0), "MB");
console.log("piso 1024 repetido + luz em 1024:   ", (mb(1024) * 2).toFixed(0), "MB");
```

```bash
node memoria.js
```

```text saída
uma sala, tudo junto em 4096:        85 MB
piso 1024 repetido + luz em 1024:    11 MB
```

## A UV da luz

No piso, a mesma foto de azulejo se repete cinquenta vezes. A luz **não** se repete: cada azulejo tem a sua. Por isso o modelo leva dois conjuntos de UV. O primeiro repete, e o segundo estica o piso inteiro, sem nenhum pedaço por cima do outro.

O segundo conjunto se chama `uv1`, e a textura aponta para ele:

```js trecho
luzAssada.channel = 1; // usa o atributo uv1
piso.geometry.setAttribute("uv1", piso.geometry.attributes.uv.clone());
```

## O caminho no Blender

1. Modele e ilumine à vontade: não há limite de luzes.
2. Crie uma segunda UV para cada peça, com *Lightmap Pack* ou *Smart UV Project*.
3. No Cycles, escolha *Bake* do tipo *Diffuse*, com *Direct* e *Indirect* marcados e *Color* desmarcado.
4. Salve a imagem e exporte o modelo em glTF.
5. No Three.js, carregue a imagem e ponha no `lightMap`.

Este roteiro vem da documentação do Blender; a exportação está em [do Blender para o Three.js](/conceitos/do-blender-para-o-threejs).

## O que não se assa

- **O que se mexe.** A porta que abre leva a sombra pintada junto.
- **O dia que anoitece.** Cada hora seria outra imagem. Dá para ter duas, dia e noite, e misturar.
- **O brilho.** Reflexo depende de onde você está. Junte um mapa de ambiente para o metal e o piso encerado.

O arranjo comum é misto: cenário assado e personagens com luz de verdade e [mancha](/conceitos/sombra-falsa) no pé.

> [!nao] Manchas pretas nas junções
>
> Os pedaços da UV estão colados, e o escuro de um vaza no outro. No programa que assa, aumente a margem (*margin*) para pelo menos 8 pixels.

> [!atencao] É o segredo das cenas bonitas da web
>
> Aquele quarto aconchegante que roda liso no celular quase sempre é uma imagem assada em `MeshBasicMaterial`. O trabalho ficou no computador de quem fez, e não no telefone de quem visita.
