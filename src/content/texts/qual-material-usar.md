> [!definicao]
>
> O **material** é a receita que diz de que cor sai cada pixel de uma malha. A geometria dá a forma; o material dá a **aparência** e decide se a luz conta.

> [!analogia] A loja de tintas
>
> Há tinta fosca para parede, esmalte para portão, verniz para mesa e tinta que brilha no escuro. Nenhuma é "a melhor". O vendedor pergunta **onde vai usar**. O verniz marítimo custa caro e não faz sentido no teto do quarto.

```animacao
loja-de-tintas-threejs
```

## A mesma bola, cinco receitas

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";

const forma = new THREE.SphereGeometry(0.42, 48, 32);
const cor = "coral";

const receitas = [
  new THREE.MeshBasicMaterial({ color: cor }),
  new THREE.MeshLambertMaterial({ color: cor }),
  new THREE.MeshPhongMaterial({ color: cor, shininess: 80 }),
  new THREE.MeshStandardMaterial({ color: cor, roughness: 0.35 }),
  new THREE.MeshToonMaterial({ color: cor }),
];

receitas.forEach((receita, i) => {
  const bola = new THREE.Mesh(forma, receita);
  bola.position.x = (i - 2) * 1;
  cena.add(bola);
});
```

Da esquerda para a direita: um círculo chapado, uma bola fosca, uma bola com ponto de brilho, a versão realista e a de desenho animado. A cor pedida é a mesma nas cinco.

## A prateleira

| Material | Precisa de luz? | Serve para |
| --- | --- | --- |
| [`MeshBasicMaterial`](/conceitos/meshbasicmaterial) | Não | Cor chapada, céu, luz já pintada na imagem |
| [`MeshLambertMaterial`](/conceitos/lambert-e-phong) | Sim | Peças foscas em aparelhos fracos |
| [`MeshPhongMaterial`](/conceitos/lambert-e-phong) | Sim | Plástico brilhante, estilo antigo |
| [`MeshStandardMaterial`](/conceitos/meshstandardmaterial) | Sim | Quase tudo: madeira, metal, pedra, plástico |
| [`MeshPhysicalMaterial`](/conceitos/meshphysicalmaterial) | Sim | Vidro, verniz de carro, veludo |
| [`MeshToonMaterial`](/conceitos/toon-normal-e-matcap) | Sim | Desenho animado |
| [`MeshMatcapMaterial`](/conceitos/toon-normal-e-matcap) | Não | Escultura, prévia de modelo |
| [`MeshNormalMaterial`](/conceitos/toon-normal-e-matcap) | Não | Conferir a forma |
| `MeshDepthMaterial` | Não | Mostrar a distância em tons de cinza |
| `ShadowMaterial` | Sim | Um chão invisível que só recebe sombra |

Linhas, pontos e sprites têm [materiais próprios](/conceitos/materiais-de-linhas-pontos-e-sprites).

## Decidir em quatro perguntas

```ramos
O que a peça precisa?
Não reagir à luz -> MeshBasicMaterial
Parecer de verdade -> MeshStandardMaterial
Ser vidro, verniz ou tecido -> MeshPhysicalMaterial
Parecer um desenho -> MeshToonMaterial
```

O `MeshStandardMaterial` é o ponto de partida porque usa o mesmo modelo do Blender, dos jogos e do formato glTF. Um modelo baixado chega com ele. Assim, a peça fica parecida nos dois lugares.

## Quanto cada um pesa

A ordem, do mais leve ao mais pesado, é: Basic, Lambert, Phong e Toon, Standard, Physical. O motivo é a quantidade de contas por pixel. Por isso o peso depende da **área na tela**: uma parede que ocupa a tela toda custa mais que mil parafusos distantes.

O Physical só cobra pelo que você liga. Sem vidro, verniz nem tecido, ele fica perto do Standard, e usá-lo não traz vantagem.

## O que todos têm em comum

```js comuns.js
import * as THREE from "three";

const basico = new THREE.MeshBasicMaterial();
const completo = new THREE.MeshStandardMaterial();

for (const nome of ["opacity", "transparent", "side", "visible", "depthTest", "wireframe"]) {
  console.log(nome.padEnd(12), basico[nome], completo[nome]);
}
console.log("roughness   ", basico.roughness, completo.roughness);
```

```bash
node comuns.js
```

```text saída
opacity      1 1
transparent  false false
side         0 0
visible      true true
depthTest    true true
wireframe    false false
roughness    undefined 1
```

Transparência, lado visível e profundidade vivem na classe mãe, `Material`, e valem para qualquer um. A aspereza (`roughness`) só existe em quem calcula luz realista.

> [!nao] Trocar a cor criando um material a cada quadro
>
> Cada material novo pode obrigar a placa a preparar um programa, e a tela engasga. Mude o que já existe: `peca.material.color.set("blue")`.

> [!atencao] Divida o material entre as peças
>
> Cem parafusos de aço podem usar **um** material. Ocupa menos memória, e uma mudança de cor vale para todos. Se quiser que só um mude, [clone](/conceitos/clonar-objetos-no-threejs) o material dele.
