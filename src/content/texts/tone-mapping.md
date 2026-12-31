> [!definicao]
>
> **Tone mapping** é a conta que transforma luz sem limite em cores que cabem na tela. **Exposição** é o quanto de luz entra antes dessa conta, como a abertura de uma câmera.

> [!analogia] A saída do cinema
>
> Você sai da sala escura para a rua às duas da tarde: tudo branco. Em segundos, a pupila fecha, e as nuvens voltam a ter **detalhe**. A rua não mudou. Mudou o tanto que você deixou entrar. A câmera do celular faz o mesmo quando você toca na tela.

```animacao
saida-do-cinema-threejs
```

## O branco estourado

```js conta.js
const semNada = (x) => Math.min(x, 1);
const reinhard = (x) => x / (1 + x);

console.log("luz   cortada  espremida");
for (const luz of [0.2, 0.8, 1, 2, 5, 20]) {
  console.log(String(luz).padEnd(6), semNada(luz).toFixed(2).padEnd(8), reinhard(luz).toFixed(2));
}
```

```bash
node conta.js
```

```text saída
luz   cortada  espremida
0.2    0.20     0.17
0.8    0.80     0.44
1      1.00     0.50
2      1.00     0.67
5      1.00     0.83
20     1.00     0.95
```

Na coluna do meio, 1, 2, 5 e 20 são o **mesmo branco**: o sol, a nuvem e a camisa somem em uma mancha só. Na última, cada um tem o seu valor. A conta mais antiga, a de Reinhard, é essa divisão. As outras são curvas mais elaboradas.

## Quatro curvas

```js cena.js
import * as THREE from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { cena, camera, renderer, sol } from "./palco.js";

const ceu = await new HDRLoader().loadAsync("/por-do-sol.hdr");
ceu.mapping = THREE.EquirectangularReflectionMapping;
cena.background = cena.environment = ceu;
sol.intensity = 0;
cena.add(new THREE.Mesh(
  new THREE.SphereGeometry(0.5, 64, 32),
  new THREE.MeshStandardMaterial({ color: "orangered", roughness: 0.3 }),
));
camera.position.set(-3.2, 0.3, -2.1); // de frente para o sol da foto

const curvas = [
  THREE.NoToneMapping,
  THREE.ACESFilmicToneMapping,
  THREE.AgXToneMapping,
  THREE.NeutralToneMapping,
];

renderer.setAnimationLoop(() => {
  const largura = innerWidth / 4;
  camera.aspect = largura / innerHeight;
  camera.updateProjectionMatrix();
  camera.lookAt(0, 0.6, 0);
  renderer.setScissorTest(true);
  curvas.forEach((curva, i) => {
    renderer.toneMapping = curva;
    renderer.setViewport(i * largura, 0, largura, innerHeight);
    renderer.setScissor(i * largura, 0, largura, innerHeight);
    renderer.render(cena, camera);
  });
});
```

São quatro faixas da mesma cena, de frente para o sol. Na primeira, sem nada, o céu é uma mancha **branca** e o sol virou um disco amarelo. Na segunda, o céu volta em cinza-claro e a bola fica mais viva. Na terceira, tudo é mais suave e desbotado. Na quarta, o céu mostra o tom rosado da foto, e a bola conserva a cor.

| Constante | Jeito | Boa para |
| --- | --- | --- |
| `NoToneMapping` | Corta (o padrão) | Desenho chapado, interface |
| `ACESFilmicToneMapping` | Contraste forte, cara de cinema | Cena dramática |
| `AgXToneMapping` | Suave, luz forte vira branco aos poucos | Cena realista, luz colorida |
| `NeutralToneMapping` | Quase não toca nas cores médias | Produto, cor da marca |
| `ReinhardToneMapping`, `CineonToneMapping` | Mais antigas | Projetos que já usam |

Muitas ferramentas em volta do Three.js ligam uma curva por conta própria. Se a cor do seu modelo muda de um lugar para outro, compare primeiro o tone mapping.

## Exposição

```js trecho
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.2; // 1 é o normal
```

A exposição **só funciona com alguma curva ligada**. Com `NoToneMapping`, o número é ignorado. Se você quer só a exposição, sem curva, use `LinearToneMapping`.

Animar esse valor imita a pupila: ao entrar no túnel, suba aos poucos; ao sair, desça.

## Quem deve ficar de fora

Uma tela de celular dentro da cena, um logotipo ou um texto não devem mudar de cor. Tire o material da conta:

```js trecho
new THREE.MeshBasicMaterial({ color: "#3366cc", toneMapped: false });
```

> [!nao] A cor da marca saiu diferente
>
> O cliente mandou `#e11d48` e a tela mostra outra. A luz e a curva mudaram o tom. Use `NeutralToneMapping`, uma luz branca e compare. Em um logotipo, `MeshBasicMaterial` com `toneMapped: false` mostra a cor exata.

> [!atencao] Escolha cedo
>
> A curva muda todas as cores e o contraste. Se você ajustar as luzes por um mês e trocar a curva depois, ajusta tudo de novo. Decida no primeiro dia e só então acenda as lâmpadas.
