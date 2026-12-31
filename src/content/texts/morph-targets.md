> [!definicao]
>
> Um **morph target** é outra lista de posições para os **mesmos pontos** da geometria. Um número, a influência, diz quanto a forma caminha em direção a ela: 0 é a original, 1 é o alvo.

> [!analogia] O retrato falado
>
> O desenhista tem o rosto sério e o rosto sorrindo, feitos sobre a mesma folha quadriculada. Para um meio sorriso, ele põe cada traço **no meio do caminho** entre os dois. Só funciona porque o canto da boca de um corresponde ao canto da boca do outro.

```animacao
retrato-falado-threejs
```

## Um cubo que vira bola

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const forma = new THREE.BoxGeometry(1.4, 1.4, 1.4, 24, 24, 24);

const alvo = forma.attributes.position.clone();
const p = new THREE.Vector3();
for (let i = 0; i < alvo.count; i++) {
  p.fromBufferAttribute(alvo, i).setLength(0.95); // leva o ponto para a casca da bola
  alvo.setXYZ(i, p.x, p.y, p.z);
}
alvo.name = "bola";
forma.morphAttributes.position = [alvo];

const peca = new THREE.Mesh(forma, new THREE.MeshStandardMaterial({
  color: "mediumorchid",
  flatShading: true,
}));
cena.add(peca);

aCadaQuadro((segundos) => {
  peca.morphTargetInfluences[0] = Math.sin(segundos * 2 + 1) * 0.5 + 0.5; // de 0 a 1
});
```

Aparece um cubo roxo que incha até virar bola e volta. O `setLength(0.95)` deixa todos os pontos à mesma distância do centro, e isso é uma esfera.

O cubo tem 24 divisões por lado. Com uma só, haveria pontos apenas nos cantos, e a "bola" seria um cubo menor. É a regra de sempre: [só dobra onde há ponto](/conceitos/deformar-vertices).

Uma observação sobre a luz: o alvo mudou só a posição. O `flatShading` calcula a normal na hora e disfarça. Para uma superfície lisa, dê também o alvo das normais, em `morphAttributes.normal`.

## Vários alvos ao mesmo tempo

A graça aparece ao misturar. Cada alvo tem a sua influência, e elas **se somam**:

```js misturar.js
import * as THREE from "three";

const forma = new THREE.BufferGeometry();
forma.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0], 3));

const alvo = (nome, x, y) => {
  const lista = new THREE.Float32BufferAttribute([x, y, 0], 3);
  lista.name = nome;
  return lista;
};
forma.morphAttributes.position = [alvo("sorriso", 1, 0), alvo("surpresa", 0, 1)];

const rosto = new THREE.Mesh(forma);
console.log("nomes:", rosto.morphTargetDictionary);

const ponto = () => rosto.getVertexPosition(0, new THREE.Vector3()).toArray();
const usar = (nome, quanto) => {
  rosto.morphTargetInfluences[rosto.morphTargetDictionary[nome]] = quanto;
};

console.log("parado:           ", ponto());
usar("sorriso", 0.5);
console.log("meio sorriso:     ", ponto());
usar("surpresa", 1);
console.log("com surpresa:     ", ponto());
```

```bash
node misturar.js
```

```text saída
nomes: { sorriso: 0, surpresa: 1 }
parado:            [ 0, 0, 0 ]
meio sorriso:      [ 0.5, 0, 0 ]
com surpresa:      [ 0.5, 1, 0 ]
```

`morphTargetDictionary` liga o **nome** ao número da lista. Use o nome no código: se alguém exportar o modelo com os alvos em outra ordem, nada quebra. O dicionário é montado quando a malha é criada; se você puser os alvos depois, chame `rosto.updateMorphTargets()`.

## Com um modelo pronto

Ninguém escreve um sorriso ponto por ponto. No Blender, as versões se chamam **shape keys**, e o arquivo glTF as leva junto. No código, sobra isto:

```js trecho
modelo.traverse((objeto) => {
  if (!objeto.morphTargetDictionary) return;
  const i = objeto.morphTargetDictionary["sorriso"];
  if (i !== undefined) objeto.morphTargetInfluences[i] = 0.8;
});
```

| Uso | Alvos comuns |
| --- | --- |
| Rosto | Sorriso, piscar, sobrancelha, abrir a boca |
| Fala | Uma forma de boca para cada som |
| Corpo | Magro, forte |
| Produto | Tampa fechada, tampa aberta |

## Morph, osso ou vértice à mão

| Situação | Técnica |
| --- | --- |
| Músculo, pele, expressão | Morph target |
| Braço, perna, dobradiça | Ossos: uma articulação **gira**, e o morph anda em linha reta |
| Onda, vento, algo sem fim | Vértices por fórmula, de preferência no shader |

A linha reta é o limite da técnica. Se o alvo é a mão do outro lado do corpo, no meio do caminho ela atravessa a barriga.

> [!nao] Duas formas com quantidades de pontos diferentes
>
> Uma esfera de 561 pontos não pode ser alvo de um cubo de 24: qual ponto iria para onde? Faça as duas a partir da **mesma** malha, como no exemplo, em que o alvo é um clone deformado.

> [!atencao] Influência acima de 1
>
> O número pode passar de 1 ou ser negativo. Com 1.3, o sorriso vira caricatura; com -0.3, uma careta. Um pequeno exagero no meio da animação dá vida ao movimento.
