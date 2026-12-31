> [!definicao]
>
> Esta **galáxia** é um `Points` em que o lugar de cada ponto sai de uma **receita**: um braço, uma distância do centro e um desvio sorteado. Mudar um número da receita muda o desenho inteiro.

> [!analogia] O café mexido
>
> Você pinga leite em quatro lugares da xícara e dá uma volta com a colher. Os quatro fios se curvam em **espiral**, porque cada parte do café girou um tanto. O leite não sabia desenhar. O **giro** desenhou.

```animacao
cafe-mexido-threejs
```

## O gerador

```js cena.js
import * as THREE from "three";
import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { cena, camera, aCadaQuadro } from "./palco.js";

const receita = { estrelas: 60000, bracos: 4, raio: 5, giro: 1, espalhar: 0.35, aperto: 3, dentro: "#ffb070", fora: "#4060ff" };
let galaxia;

function gerar() {
  if (galaxia) {              // joga fora a anterior
    galaxia.geometry.dispose();
    galaxia.material.dispose();
    cena.remove(galaxia);
  }
  const { estrelas, bracos, raio, giro, espalhar, aperto } = receita;
  const lugares = new Float32Array(estrelas * 3);
  const cores = new Float32Array(estrelas * 3);
  const quente = new THREE.Color(receita.dentro), fria = new THREE.Color(receita.fora), cor = new THREE.Color();
  const desvio = (r) => Math.random() ** aperto * (Math.random() < 0.5 ? 1 : -1) * espalhar * (0.3 + r);

  for (let i = 0; i < estrelas; i++) {
    const r = Math.random() * raio;                      // 1. a distância do centro
    const braco = ((i % bracos) / bracos) * Math.PI * 2; // 2. o braço
    const angulo = braco + r * giro;                     // 3. mais longe, mais girado
    lugares[i * 3] = Math.cos(angulo) * r + desvio(r);
    lugares[i * 3 + 1] = desvio(r) * 0.4;                // achatada
    lugares[i * 3 + 2] = Math.sin(angulo) * r + desvio(r);
    cor.lerpColors(quente, fria, r / raio).toArray(cores, i * 3);
  }

  const forma = new THREE.BufferGeometry();
  forma.setAttribute("position", new THREE.BufferAttribute(lugares, 3));
  forma.setAttribute("color", new THREE.BufferAttribute(cores, 3));
  galaxia = new THREE.Points(forma, new THREE.PointsMaterial({
    size: 0.03, vertexColors: true, transparent: true, opacity: 0.8,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  cena.add(galaxia);
}
gerar();

const painel = new GUI({ title: "Receita" });
painel.add(receita, "bracos", 2, 8, 1);
painel.add(receita, "giro", -3, 3);
painel.add(receita, "espalhar", 0, 1.5);
painel.add(receita, "aperto", 1, 6);
painel.addColor(receita, "dentro");
painel.addColor(receita, "fora");
painel.onFinishChange(gerar); // só ao soltar o controle

cena.background = new THREE.Color("black");
camera.position.set(0, 5, 6);
aCadaQuadro((segundos) => { galaxia.rotation.y = segundos * 0.05; });
```

Quatro braços em espiral, com o miolo alaranjado e as pontas azuis. No painel, leve o `giro` a zero: os braços viram uma **cruz** reta. A espiral estava toda naquele número.

## As três contas, uma por vez

| Passo | Conta | Com só isso, você vê |
| --- | --- | --- |
| Distância | `Math.random() * raio` | Uma linha de pontos |
| Braço | uma fração da volta inteira | Uma cruz |
| Giro | `+ r * giro` | A espiral, fininha |
| Desvio | um sorteio com `aperto` | Uma galáxia |

O cosseno e o seno transformam ângulo e distância em `x` e `z`. É o mesmo truque do ponteiro de relógio.

## O aperto

Um sorteio comum espalharia as estrelas por igual, e o braço sumiria. Elevar o sorteio a uma **potência** puxa quase todos para perto de zero:

```js aperto.js
for (const aperto of [1, 3, 6]) {
  const caixas = [0, 0, 0, 0, 0];
  for (let i = 0; i < 100000; i++) caixas[Math.floor(Math.random() ** aperto * 5)]++;
  console.log(`aperto ${aperto}`);
  caixas.forEach((n, i) => console.log(`  desvio ${(i / 5).toFixed(1)}  ${"#".repeat(Math.round(n / 2500))}`));
}
```

```bash
node aperto.js
```

```text saída
aperto 1
  desvio 0.0  ########
  desvio 0.2  ########
  desvio 0.4  ########
  desvio 0.6  ########
  desvio 0.8  ########
aperto 3
  desvio 0.0  #######################
  desvio 0.2  ######
  desvio 0.4  ####
  desvio 0.6  ###
  desvio 0.8  ###
aperto 6
  desvio 0.0  ###############################
  desvio 0.2  ####
  desvio 0.4  ##
  desvio 0.6  ##
  desvio 0.8  #
```

Com 1, todas as faixas ficam iguais. Com 3, mais da metade das estrelas mora colada ao braço, e poucas escapam. É essa mistura que parece natural.

## O brilho do miolo

Ninguém pintou o centro de branco. No meio há muitos pontos no mesmo lugar da tela, e o `AdditiveBlending` **soma** as cores. Com fundo claro, o efeito some.

Ao dobrar as estrelas, diminua o `opacity`, ou o miolo estoura.

Aqui a galáxia gira inteira, como um disco. Em uma real, o miolo dá voltas mais depressa que a borda. Para imitar, cada ponto precisa do **seu** ângulo em cada quadro, e essa conta vai para a [placa de vídeo](/conceitos/particulas-na-gpu).

> [!nao] A página fica lenta depois de mexer muito no painel
>
> Cada `gerar()` cria duas listas grandes na placa de vídeo. Tirar o objeto da cena não as apaga. O `dispose()` da geometria e do material, no começo da função, é o que devolve a memória.

> [!atencao] A mesma galáxia para todo mundo
>
> Troque `Math.random()` por `THREE.MathUtils.seededRandom()`, com uma semente fixa na primeira chamada. A receita passa a dar sempre o mesmo desenho, bom para um logotipo ou para comparar duas versões.
