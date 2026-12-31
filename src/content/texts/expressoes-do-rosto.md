> [!definicao]
>
> As **expressões** de um personagem 3D costumam ser [morph targets](/conceitos/morph-targets): cópias do rosto com a boca, os olhos e as sobrancelhas em outro lugar. Cada uma tem um número, a **influência**, de 0 a 1.

> [!analogia] As caretas no espelho
>
> A criança franze a testa, arregala o olho, estica a boca. Cada parte do rosto tem **um pouco** ou **muito**. Meio sorriso com a sobrancelha levantada já é outra cara: desconfiança. Ela não troca de rosto; ela **mistura**.

```animacao
caretas-no-espelho-threejs
```

## As caras do robô

```js cena.js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { GUI } from "three/addons/libs/lil-gui.module.min.js";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

const { scene: robo } = await new GLTFLoader().loadAsync("/robo.glb");
cena.add(robo, new THREE.HemisphereLight("white", "dimgray", 2));
camera.position.set(0.8, 4, 4.2);
controles.target.set(0, 3.6, 0);

// a cabeça são três malhas, uma por material: todas mudam juntas
const rosto = [];
robo.traverse((objeto) => { if (objeto.morphTargetDictionary) rosto.push(objeto); });
const nomes = Object.keys(rosto[0].morphTargetDictionary);
console.log("expressões:", nomes.join(", "), "| malhas do rosto:", rosto.length);

const doses = { Angry: 0, Surprised: 0, Sad: 0 };
const painel = new GUI({ title: "Expressão" });
for (const nome of nomes) painel.add(doses, nome, 0, 1);

aCadaQuadro((segundos, delta) => {
  for (const malha of rosto) {
    for (const nome of nomes) {
      const i = malha.morphTargetDictionary[nome];
      const agora = malha.morphTargetInfluences[i];
      malha.morphTargetInfluences[i] = THREE.MathUtils.damp(agora, doses[nome], 8, delta);
    }
  }
});
```

O console mostra as expressões que vieram no arquivo:

```text console
expressões: Angry, Surprised, Sad | malhas do rosto: 3
```

No painel, suba **Surprised**: as sobrancelhas de metal pulam para o alto da cabeça. Com **Angry**, elas se inclinam para o centro. O `damp` faz a cara mudar em um instante macio, e não de um quadro para o outro.

## Nome e número

O modelo guarda as influências em uma **lista**, e o dicionário diz a posição de cada nome. Procure sempre pelo nome: a ordem muda quando alguém exporta de novo.

**De um nome a uma cara**

```fluxo
"Sad" -> morphTargetDictionary: 2 -> morphTargetInfluences[2] = 0,7 -> a placa de vídeo move os pontos
```

## Doses que se somam

As influências não se dividem: elas **se somam**. "Boca aberta" em 1 mais "sorriso" em 1 abre a boca demais, e os lábios se atravessam. Duas defesas:

- Limite a soma. Ao subir uma emoção, baixe as outras.
- Peça a quem modela uma forma própria para a combinação difícil.

| Tipo de forma | Exemplo | Uso |
| --- | --- | --- |
| Emoção inteira | Feliz, triste | Personagens pequenos |
| Partes | Sobrancelha esquerda, canto da boca | Rostos de perto |
| Sons da fala | "a", "o", "m", "f" | Conversa |

Um conjunto muito usado tem **52 formas**, as mesmas que os celulares da Apple medem no rosto da pessoa. Um modelo com esses nomes pode ser animado por uma câmera.

## Falar

Cada som tem uma forma de boca, chamada **visema**. Não são necessárias muitas: "a", "e", "o", "m" (lábios fechados) e "f" (dente no lábio) já convencem.

O jeito mais barato é abrir a boca conforme o **volume** da voz:

```js trecho
const contexto = new AudioContext();
const medidor = contexto.createAnalyser();
medidor.fftSize = 256;
const amostras = new Uint8Array(medidor.fftSize);
// a voz passa por aqui: fonteDaVoz.connect(medidor)
function abertura() {
  medidor.getByteTimeDomainData(amostras);
  let soma = 0;
  for (const a of amostras) soma += ((a - 128) / 128) ** 2;
  return Math.min(Math.sqrt(soma / amostras.length) * 4, 1); // 0 a 1
}
aCadaQuadro(() => (modelo.morphTargetInfluences[0] = abertura()));
```

Em um personagem de desenho, basta. Em um rosto realista de perto, a pessoa nota, e aí entram os visemas com hora marcada.

## Pequenas vidas

- **Piscar.** Dura uns 0,15 segundo, a cada 2 a 6 segundos, em intervalos **sorteados**. No ritmo fixo, parece um pisca-alerta.
- **Olhar.** Os olhos chegam antes da cabeça. Gire primeiro os ossos dos olhos, e a cabeça depois.
- **Nunca parado.** Uma influência de 0,05, que varia devagar, tira a cara de boneco.

> [!nao] Só a sobrancelha se mexe, e o resto fica para trás
>
> A cabeça tem vários materiais e chegou dividida em malhas. Cada uma tem a **sua** lista de influências. Mude todas, como faz o laço do exemplo.

> [!atencao] Menos realismo, mais simpatia
>
> Um rosto quase humano, com um detalhe errado, incomoda mais que um robô de placas. O nome disso é vale da estranheza. Com pouco tempo, escolha o desenho.
