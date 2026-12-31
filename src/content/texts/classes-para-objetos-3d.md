> [!definicao]
>
> Uma **classe** para um objeto 3D junta, em um só lugar, as malhas que o formam, os dados que ele guarda e o que ele faz a cada quadro. O resto do programa usa a classe sem conhecer as peças.

> [!analogia] O brinquedo de pilha
>
> Você aperta o botão, e o robô anda. Não precisa saber da engrenagem nem do fio vermelho. O fabricante deixou para fora **três coisas**: ligar, andar, desligar. O resto está dentro da caixa.

```animacao
brinquedo-de-pilha-threejs
```

## Um cata-vento

```js cata-vento.js
import * as THREE from "three";

export class CataVento extends THREE.Group {
  #helice = new THREE.Group();

  constructor({ cor = "tomato", altura = 1.5, voltasPorSegundo = 0.5 } = {}) {
    super();
    this.name = "cata-vento";
    this.velocidade = voltasPorSegundo * Math.PI * 2;

    const haste = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, altura),
      new THREE.MeshStandardMaterial({ color: "burlywood" }),
    );
    haste.position.y = altura / 2;

    const forma = new THREE.BoxGeometry(0.16, 0.6, 0.03).translate(0, 0.35, 0);
    const tinta = new THREE.MeshStandardMaterial({ color: cor });
    for (let i = 0; i < 4; i++) {
      const pa = new THREE.Mesh(forma, tinta);
      pa.rotation.z = (i * Math.PI) / 2;
      this.#helice.add(pa);
    }
    this.#helice.position.set(0, altura, 0.08);

    this.add(haste, this.#helice);
  }

  atualizar(delta) {
    this.#helice.rotation.z += this.velocidade * delta;
  }

  descartar() {
    this.removeFromParent();
    this.traverse((objeto) => {
      objeto.geometry?.dispose();
      objeto.material?.dispose();
    });
  }
}
```

Usar ficou curto:

```js cena.js
import { cena, aCadaQuadro } from "./palco.js";
import { CataVento } from "./cata-vento.js";

const jardim = [
  new CataVento({ cor: "tomato" }),
  new CataVento({ cor: "gold", altura: 1.1, voltasPorSegundo: 1 }),
  new CataVento({ cor: "dodgerblue", altura: 1.9, voltasPorSegundo: 0.2 }),
];
jardim.forEach((cataVento, i) => {
  cataVento.position.set((i - 1) * 1.4, -1, 0);
  cena.add(cataVento);
});

aCadaQuadro((segundos, delta) => {
  for (const cataVento of jardim) cataVento.atualizar(delta);
});
```

Três cata-ventos de cores, alturas e velocidades diferentes.

Como `CataVento` **é** um `Group`, ele aceita `position`, `scale` e tudo o que já existe. O `#` deixa a hélice privada: ninguém de fora mexe nela por engano.

## Os três métodos

| Método | Quando roda | O que faz |
| --- | --- | --- |
| `constructor` | Uma vez | Cria as peças |
| `atualizar(delta)` | A cada quadro | Muda posições. Não cria nada |
| `descartar()` | Uma vez, no fim | Solta a memória |

Com esse combinado, o laço da cena trata carro, inimigo e nuvem do mesmo jeito.

## Estender ou ter dentro?

```ramos
O objeto é, antes de tudo…
Uma coisa que se vê e se move -> extends Group
Uma regra que por acaso tem um desenho -> Classe comum, com this.malha dentro
```

Um inimigo com vida, ataque e estado costuma ficar melhor na segunda forma. Assim as regras rodam em um teste, sem câmera nem placa de vídeo:

```js inimigo.js
export class Inimigo {
  vida = 100;
  constructor(malha) {
    this.malha = malha;
  }
  levarDano(valor) {
    this.vida = Math.max(0, this.vida - valor);
    this.malha.visible = this.vida > 0;
  }
}

// um teste não precisa de uma malha de verdade
const falsa = { visible: true };
const inimigo = new Inimigo(falsa);
inimigo.levarDano(70);
inimigo.levarDano(70);
console.log("vida:", inimigo.vida, "visível:", falsa.visible);
```

```bash
node inimigo.js
```

```text saída
vida: 0 visível: false
```

> [!sim] Receba tudo por um objeto de opções
>
> `new CataVento({ altura: 2 })` se lê sozinho. `new CataVento(2, 0.5, "red")` obriga a decorar a ordem.

> [!nao] Pôr a câmera, a cena e o renderizador dentro da classe
>
> Ela deixa de servir em outra cena. Quem cria o objeto decide onde ele entra: `cena.add(cataVento)`.

> [!atencao] `clone()` não conhece o seu construtor
>
> `cataVento.clone()` chama `new CataVento()` **sem opções** e depois acrescenta os filhos copiados: você fica com peças em dobro. Crie outro com `new`, ou escreva o seu próprio `clone`.
