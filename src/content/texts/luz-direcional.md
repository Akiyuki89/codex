> [!definicao]
>
> A **`DirectionalLight`** ilumina a cena inteira com raios **paralelos**. Não existe "perto da luz": todos os objetos recebem o mesmo tanto, na mesma direção.

> [!analogia] As sombras da fila de postes
>
> Ao fim da tarde, dez postes numa rua fazem dez sombras **iguais**, todas para o mesmo lado. O sol está tão longe que, para a rua, os raios chegam lado a lado. Uma lâmpada no meio da rua faria as sombras se abrirem como um leque.

```animacao
sombras-dos-postes-threejs
```

## A posição é uma direção

```js cena.js
import * as THREE from "three";
import { cena, sol, aCadaQuadro } from "./palco.js";

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 8),
  new THREE.MeshStandardMaterial({ color: "darkseagreen" }),
);
chao.rotation.x = -Math.PI / 2;
cena.add(chao);

for (let i = 0; i < 5; i++) {
  const poste = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 1),
    new THREE.MeshStandardMaterial({ color: "white" }),
  );
  poste.position.set(i - 2, 0.5, 0);
  cena.add(poste);
}

const ajudante = new THREE.DirectionalLightHelper(sol, 0.8, "gold");
cena.add(ajudante);

aCadaQuadro((segundos) => {
  const hora = segundos * 0.5 + 0.6; // o sol dá a volta
  sol.position.set(Math.cos(hora) * 3, Math.sin(hora) * 3, 1.5);
  ajudante.update();
});
```

Aparece um gramado com cinco postes e um quadradinho dourado, que é o sol. A linha dourada mostra para onde ele aponta. Quando ele desce abaixo do chão, a cena escurece.

Os postes ainda não têm sombra: ela é [ligada à parte](/conceitos/ligar-sombras-no-threejs).

```js direcao.js
import * as THREE from "three";

const direcao = (luz) => new THREE.Vector3()
  .subVectors(luz.target.position, luz.position).normalize()
  .toArray().map((n) => n.toFixed(2)).join(" ");

const sol = new THREE.DirectionalLight();
sol.position.set(3, 4, 0);
console.log("em (3, 4, 0):      ", direcao(sol));
sol.position.set(300, 400, 0);
console.log("em (300, 400, 0):  ", direcao(sol));
sol.target.position.set(300, 0, 0);
console.log("alvo em (300, 0, 0):", direcao(sol));
```

```bash
node direcao.js
```

```text saída
em (3, 4, 0):       -0.60 -0.80 0.00
em (300, 400, 0):   -0.60 -0.80 0.00
alvo em (300, 0, 0): 0.00 -1.00 0.00
```

Cem vezes mais longe, a mesma direção e a mesma luz. O que muda o resultado é a **linha** entre a posição e o alvo.

## O alvo

O `target` é um objeto vazio que nasce na origem. Se você o mover, ponha-o na cena, para que o Three.js atualize a posição dele:

```js trecho
sol.target.position.set(5, 0, 0);
cena.add(sol.target);
```

Dá para apontar para um objeto que anda: `sol.target = carro`. A direção acompanha.

## A cor e a hora do dia

| Hora | Altura | Cor | Força |
| --- | --- | --- | --- |
| Meio-dia | Quase em cima | `#ffffff` | 3 a 4 |
| Fim de tarde | Baixa | `#ffb46b` | 2 |
| Lua | Média | `#9db8ff` | 0,3 |

Luz baixa e de lado mostra a textura das coisas. Luz bem em cima achata, e por isso fotógrafo foge do meio-dia.

## Três luzes para um produto

O arranjo clássico de estúdio usa três direcionais: a **principal**, de lado e mais forte; a de **preenchimento**, do outro lado, com um terço da força; e a de **contorno**, por trás, que risca a borda e separa a peça do fundo.

```js trecho
const luz = (forca, x, y, z) => {
  const l = new THREE.DirectionalLight("white", forca);
  l.position.set(x, y, z);
  return l;
};
cena.add(luz(3, 4, 4, 4), luz(1, -4, 2, 3), luz(2, 0, 3, -5));
```

> [!nao] Aproximar a luz para clarear mais
>
> Mudar a posição de (3, 5, 4) para (6, 10, 8) não altera nada, porque a direção é a mesma. A força está em `intensity`.

> [!atencao] Cenas enormes
>
> Para mundos abertos, o pacote de addons traz a `SunLight`, que divide a sombra em faixas: nítida perto, grosseira longe. Em cena pequena, a documentação recomenda ficar com a `DirectionalLight`.
