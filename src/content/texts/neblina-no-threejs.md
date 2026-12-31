> [!definicao]
>
> A **neblina** faz cada objeto perder a cor própria e ganhar a cor da névoa conforme se afasta da câmera. Ela é da **cena**, e vale para todos os materiais.

> [!analogia] A serra com cerração
>
> O carro da frente é nítido. O caminhão mais adiante é um vulto cinza. A placa, você só vê quando está em cima. A estrada não acabou; a névoa **comeu** o resto. E o pintor agradece: não precisa pintar o que não aparece.

```animacao
serra-com-cerracao-threejs
```

## Uma estrada de colunas

```js cena.js
import * as THREE from "three";
import { cena, camera, controles } from "./palco.js";

const nevoa = "#b8c4d0";
cena.background = new THREE.Color(nevoa);    // a mesma cor
cena.fog = new THREE.Fog(nevoa, 4, 30);      // cor, começo, fim

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: "olivedrab" }),
);
chao.rotation.x = -Math.PI / 2;
cena.add(chao);

const forma = new THREE.CylinderGeometry(0.25, 0.3, 3);
const tinta = new THREE.MeshStandardMaterial({ color: "firebrick" });
for (let i = 0; i < 30; i++) {
  const coluna = new THREE.Mesh(forma, tinta);
  coluna.position.set(i % 2 ? 1.8 : -1.8, 1.5, -i * 1.3);
  cena.add(coluna);
}

controles.enabled = false;
camera.position.set(0.4, 1.7, 5);
camera.lookAt(0, 1.2, -10);
```

As colunas vermelhas vão perdendo a cor até sumir. O chão termina 100 metros adiante, e **não se vê a borda**: ela já tem a cor do céu.

## As duas fórmulas

`Fog` começa e termina em distâncias que você escolhe. `FogExp2` só pede uma densidade, e a névoa cresce como a de verdade: devagar, e depois de repente.

```js formulas.js
const linear = (d, comeco, fim) => Math.min(1, Math.max(0, (d - comeco) / (fim - comeco)));
const densa = (d, densidade) => 1 - Math.exp(-((densidade * d) ** 2));

console.log("distância  Fog(4, 30)  FogExp2(0.06)");
for (const d of [2, 5, 10, 20, 30, 50]) {
  console.log(`${d} m`.padEnd(10),
    `${Math.round(linear(d, 4, 30) * 100)}%`.padEnd(11),
    `${Math.round(densa(d, 0.06) * 100)}%`);
}
```

```bash
node formulas.js
```

```text saída
distância  Fog(4, 30)  FogExp2(0.06)
2 m        0%          1%
5 m        4%          9%
10 m       23%         30%
20 m       62%         76%
30 m       100%        96%
50 m       100%        100%
```

| | `Fog` | `FogExp2` |
| --- | --- | --- |
| Você escolhe | Onde começa e onde acaba | A densidade |
| Aparência | Controlada | Natural |
| Garante sumir em X metros | Sim | Quase |

O Three.js suaviza a reta do `Fog` na entrada e na saída; a tabela mostra a ideia geral.

## A neblina a favor do desempenho

A câmera tem uma distância máxima, o [`far`](/conceitos/campo-de-visao-near-e-far). Sem neblina, os prédios **pipocam** ao entrar nesse limite. Com ela, ponha o fim da névoa um pouco antes do `far`: quando o prédio aparece, já é da cor do céu.

```js trecho
camera.far = 40;
camera.updateProjectionMatrix();
cena.fog = new THREE.Fog(nevoa, 10, 38);
```

Menos objetos desenhados, e a paisagem fica mais bonita. Foi o truque de uma geração inteira de jogos.

## Clima

| Clima | Cor | Alcance |
| --- | --- | --- |
| Manhã na serra | Cinza-azulado | 5 a 40 |
| Fim de tarde seco | Laranja-claro | 30 a 300 |
| Embaixo d'água | Azul-esverdeado | 1 a 20 |
| Noite | Quase preto | 5 a 30 |

Mudar `cena.fog.color` e a cor do fundo juntas, aos poucos, faz anoitecer.

## O que ela não alcança

O `background` não recebe neblina: ele é o fundo, e fica sempre nítido. Uma foto de montanhas atrás de uma cena enevoada denuncia o truque. O sol, a lua e os letreiros que devem furar a névoa usam `fog: false` no material.

A névoa do Three.js também é **igual em toda altura**. O nevoeiro rasteiro, que só cobre o chão, pede um shader ou planos transparentes.

> [!nao] Fundo de uma cor e névoa de outra
>
> As colunas somem em cinza sobre um céu azul e viram fantasmas recortados. Use uma variável só para as duas cores, como no exemplo.

> [!atencao] Ligar depois custa
>
> Pôr ou tirar `cena.fog` com a cena rodando obriga a refazer os programas dos materiais. Para um efeito que liga e desliga, deixe a névoa sempre lá e mude as distâncias: começo e fim muito longe equivalem a nenhuma.
