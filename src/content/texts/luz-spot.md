> [!definicao]
>
> A **`SpotLight`** sai de um ponto e se abre em **cone**, na direção de um alvo. Fora do cone, nada recebe luz.

> [!analogia] A lanterna no acampamento
>
> Você aponta, e aparece um círculo claro no chão. Suba a lanterna: o círculo cresce e **enfraquece**. A borda não é um risco; ela some aos poucos. Quem quiser ver outra coisa, vira o pulso.

```animacao
lanterna-no-acampamento-threejs
```

## No palco

```js cena.js
import * as THREE from "three";
import { cena, sol, aCadaQuadro } from "./palco.js";

sol.intensity = 0.1;

const chao = new THREE.Mesh(
  new THREE.PlaneGeometry(10, 10),
  new THREE.MeshStandardMaterial({ color: "#8a7f8d" }),
);
chao.rotation.x = -Math.PI / 2;
const artista = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.25, 0.7, 8, 24),
  new THREE.MeshStandardMaterial({ color: "gold" }),
);
artista.position.y = 0.6;
cena.add(chao, artista);

const holofote = new THREE.SpotLight("white", 60);
holofote.position.set(-2, 3.5, 2);
holofote.angle = THREE.MathUtils.degToRad(18); // metade da abertura
holofote.penumbra = 0.4;
holofote.target = artista;                     // segue o artista
cena.add(holofote);

aCadaQuadro((segundos) => {
  artista.position.x = Math.sin(segundos) * 1.5;
});
```

O círculo de luz acompanha a cápsula dourada pelo palco. O alvo é o próprio objeto, e por isso não há conta nenhuma no laço.

## O tamanho do círculo

```js circulo.js
const graus = [10, 18, 30, 45];
const altura = 3;
for (const g of graus) {
  const raio = Math.tan((g * Math.PI) / 180) * altura;
  console.log(`angle de ${g}°`.padEnd(14), "abertura total", `${g * 2}°`.padEnd(5),
    "círculo de", (raio * 2).toFixed(1), "m a 3 m de altura");
}
```

```bash
node circulo.js
```

```text saída
angle de 10°   abertura total 20°   círculo de 1.1 m a 3 m de altura
angle de 18°   abertura total 36°   círculo de 1.9 m a 3 m de altura
angle de 30°   abertura total 60°   círculo de 3.5 m a 3 m de altura
angle de 45°   abertura total 90°   círculo de 6.0 m a 3 m de altura
```

O `angle` é a **metade** do cone, do eixo até a borda. O máximo é 90 graus, e o padrão é 60. Lembre que o valor é em [radianos](/conceitos/graus-e-radianos-no-threejs).

| Propriedade | Padrão | O que faz |
| --- | --- | --- |
| `angle` | `Math.PI / 3` | Metade da abertura |
| `penumbra` | 0 | Parte da borda que esfuma |
| `distance`, `decay` | 0 e 2 | Como na [luz pontual](/conceitos/luz-pontual) |
| `target` | Um ponto na origem | Para onde aponta |
| `map` | nenhum | Imagem projetada |

O `SpotLightHelper` desenha o cone. Chame `ajudante.update()` quando mudar algo.

## Uma lanterna na mão

Prenda a luz e o alvo na câmera, e a luz vai para onde a pessoa olha:

```js trecho
const lanterna = new THREE.SpotLight("white", 40, 15, Math.PI / 9, 0.5);
lanterna.position.set(0.2, -0.2, 0);    // um pouco à direita e abaixo dos olhos
lanterna.target.position.set(0, 0, -5); // à frente da câmera
camera.add(lanterna, lanterna.target);
cena.add(camera); // a câmera só leva os filhos se estiver na cena
```

Não ponha a lanterna exatamente nos olhos. De lá, toda sombra fica escondida atrás do próprio objeto, e o escuro perde o medo.

## Projetar uma imagem

O `map` pinta a luz. Serve para o logo na fachada, a janela com grades no chão e a luz que passa pelas folhas. A imagem se ajusta ao cone. Em versões mais antigas, ela só aparecia com `castShadow = true`; na r188, não é preciso.

## O cone que se vê no ar

O facho aceso no meio da fumaça **não** aparece sozinho. A luz só pinta superfícies. O truque comum é um `ConeGeometry` sem tampa, com material transparente que some nas bordas e mistura aditiva. De longe, convence.

> [!nao] Virar a luz com `rotation`
>
> A `SpotLight` ignora o próprio giro. Quem manda é o `target`. Mova o alvo, ou use um objeto como alvo e mova o objeto.

> [!atencao] Penumbra um pouco acima de zero
>
> Com `penumbra` 0, a borda sai serrilhada e com cara de recorte. Um valor de 0,2 já muda tudo, sem custo perceptível.
