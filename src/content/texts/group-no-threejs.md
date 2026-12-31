> [!definicao]
>
> Um **Group** é um objeto sem aparência que existe para segurar outros. O que você faz com ele vale para tudo o que está dentro.

> [!analogia] A bandeja do garçom
>
> Seis copos, uma jarra e um prato. Levar um por um são oito viagens. Na **bandeja**, é uma só. E, dentro dela, cada copo continua no lugar que você escolheu.

```animacao
bandeja-do-garcom-threejs
```

## Um boneco de neve

```js cena.js
import * as THREE from "three";
import { cena, camera, aCadaQuadro } from "./palco.js";

function criarBoneco() {
  const boneco = new THREE.Group();
  const neve = new THREE.MeshStandardMaterial({ color: "white" });
  const carvao = new THREE.MeshStandardMaterial({ color: "black" });
  const cenoura = new THREE.MeshStandardMaterial({ color: "darkorange" });

  const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.6), neve);
  corpo.position.y = 0.6;

  const cabeca = new THREE.Mesh(new THREE.SphereGeometry(0.38), neve);
  cabeca.position.y = 1.45;

  const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 12), cenoura);
  nariz.position.set(0, 1.45, 0.5);
  nariz.rotation.x = Math.PI / 2;

  const olho = new THREE.SphereGeometry(0.05);
  for (const lado of [-1, 1]) {
    const bolinha = new THREE.Mesh(olho, carvao);
    bolinha.position.set(lado * 0.14, 1.55, 0.35);
    boneco.add(bolinha);
  }

  boneco.add(corpo, cabeca, nariz);
  return boneco;
}

const pai = criarBoneco();
pai.position.x = -0.8;

const filho = criarBoneco();
filho.position.x = 0.8;
filho.scale.setScalar(0.6);

cena.add(pai, filho);
camera.position.set(0, 2, 5);

aCadaQuadro((segundos) => {
  pai.rotation.z = Math.sin(segundos * 2) * 0.1;
  filho.position.y = Math.abs(Math.sin(segundos * 3)) * 0.4;
});
```

O maior balança, e o pequeno pula. Cada um tem cinco peças, e o código do movimento mexe em **uma coisa só**: o grupo.

## Por que os pés estão no zero

Repare que `corpo.position.y` é a metade da altura dele. O ponto `(0, 0, 0)` do grupo fica **no chão, entre os pés**. Assim, `boneco.position` responde "onde ele está pisando", e a escala o encolhe em direção ao chão, sem deixá-lo flutuando.

Escolher bem o zero de cada grupo evita metade das contas depois.

## O que vale para todos

| No grupo | Efeito nos filhos |
| --- | --- |
| `position`, `rotation`, `scale` | Vão junto |
| `visible = false` | Somem todos |
| `add`, `remove` | Entram e saem |
| `material` | Não existe: percorra os filhos |

Para trocar a cor de tudo, visite cada peça com [`traverse`](/conceitos/percorrer-a-cena).

## Group ou Object3D?

`Group` é um `Object3D` com um nome mais claro. A diferença prática é pequena: o `renderOrder` de um grupo vale para os filhos em conjunto, como explica [ordem de desenho](/conceitos/ordem-de-desenho). Para agrupar, use `Group`.

> [!nao] Achar que agrupar deixa mais rápido
>
> Dez peças em um grupo ainda são dez pedidos de desenho. Para virar um só, é preciso [juntar as geometrias](/conceitos/juntar-geometrias).

> [!atencao] Sombra não se liga no grupo
>
> `boneco.castShadow = true` não faz nada, porque o grupo não é desenhado. A propriedade precisa estar em cada malha: `boneco.traverse((o) => { o.castShadow = true; })`.
