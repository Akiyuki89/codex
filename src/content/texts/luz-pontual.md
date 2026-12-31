> [!definicao]
>
> A **`PointLight`** é uma lâmpada sem tamanho: fica em um ponto e manda luz para **todos os lados**. Quem está perto recebe muito, e quem está longe recebe pouco.

> [!analogia] A fogueira do acampamento
>
> Perto do fogo, o rosto fica claro e quente. Dois passos para trás e já esfriou bastante. Quem está na barraca vê só um brilho. A fogueira é a mesma; a luz se **espalhou** por uma área maior.

```animacao
fogueira-do-acampamento-threejs
```

## Duas lâmpadas coloridas

```js cena.js
import * as THREE from "three";
import { cena, sol, aCadaQuadro } from "./palco.js";

sol.intensity = 0.15; // quase noite

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(8, 8),
  new THREE.MeshStandardMaterial({ color: "gray" }),
);
chao.rotation.x = -Math.PI / 2;
cena.add(chao);

for (let i = 0; i < 9; i++) {
  const caixa = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.8, 0.4),
    new THREE.MeshStandardMaterial({ color: "white" }),
  );
  caixa.position.set((i % 3 - 1) * 1.4, 0.4, (Math.floor(i / 3) - 1) * 1.4);
  cena.add(caixa);
}

function lampada(cor) {
  const luz = new THREE.PointLight(cor, 8); // cor, força
  luz.add(new THREE.Mesh(                   // um bulbo, para ver onde ela está
    new THREE.SphereGeometry(0.07),
    new THREE.MeshBasicMaterial({ color: cor }),
  ));
  cena.add(luz);
  return luz;
}
const quente = lampada("orange");
const fria = lampada("deepskyblue");

aCadaQuadro((segundos) => {
  quente.position.set(Math.cos(segundos) * 1.6, 0.9, Math.sin(segundos) * 1.6);
  fria.position.set(-Math.cos(segundos) * 1.6, 0.9, -Math.sin(segundos) * 1.6);
});
```

Duas lâmpadas passeiam entre nove blocos, uma laranja e uma azul, com uma mancha de luz em volta de cada uma. A luz em si é **invisível**: o que se vê é o bulbo que penduramos nela.

## Por que ela enfraquece tanto

```js queda.js
const forca = 8;
for (const metros of [0.5, 1, 2, 4, 8]) {
  console.log(`${metros} m`.padEnd(6), (forca / metros ** 2).toFixed(2));
}
```

```bash
node queda.js
```

```text saída
0.5 m  32.00
1 m    8.00
2 m    2.00
4 m    0.50
8 m    0.13
```

É o que acontece no mundo: a mesma luz se espalha por uma bola cada vez maior. O dobro da distância dá um quarto da luz. O expoente é a propriedade `decay`, que vale 2.

Por isso uma `PointLight` de força 1 a três metros de altura parece desligada. **Suba a força** para dezenas ou centenas; não mexa no `decay`.

| Propriedade | Padrão | O que faz |
| --- | --- | --- |
| `intensity` | 1 | Força |
| `distance` | 0 | Onde a luz acaba de vez; 0 é sem limite |
| `decay` | 2 | Quanto cai com a distância |
| `power` | calculado | A força em lúmens, como na caixa da lâmpada |

O `distance` não é o alcance em que ela "ilumina bem"; é o corte. Use para que a lâmpada da cozinha não clareie o quarto do outro lado da parede, já que a luz sem sombra **atravessa** paredes.

## Quanto custa

Em cada pixel de cada peça, o material soma todas as luzes. Quatro ou cinco vão bem. Com vinte, a cena engasga em celular.

Um poste ao longe não precisa de luz: um bulbo de `MeshBasicMaterial` e uma mancha clara no chão enganam. Reserve as luzes de verdade para perto da câmera.

A sombra custa ainda mais. A lâmpada olha para todos os lados, e o Three.js desenha a cena **seis vezes** para montar a sombra de uma só.

> [!nao] Criar e remover luzes durante o jogo
>
> Mudar a **quantidade** de luzes obriga a placa a refazer o programa de todos os materiais, e a tela trava. Crie todas no começo e mude a `intensity`. Zero apaga sem trocar o número.

> [!atencao] Fogo que treme
>
> Uma chama nunca é constante. `luz.intensity = 8 + Math.sin(segundos * 11) + Math.sin(segundos * 17)` já dá vida à fogueira. Dois senos de ritmos diferentes parecem acaso.
