> [!definicao]
>
> **FPS** é quantos quadros aparecem em um segundo. **Tempo de quadro** é quanto cada um demora, em milissegundos (ms). A tela comum se renova **60 vezes** por segundo, e isso dá **16,7 ms** para fazer tudo: a sua conta, a do Three.js e a pintura.

> [!analogia] O ônibus no ponto
>
> O ônibus passa a cada dez minutos, em ponto. Você chega na hora: entra. Chega **dez segundos** atrasado: espera mais dez minutos inteiros. Atrasar pouco custa muito. A tela é esse ônibus, e passa a cada 16,7 ms, com ou sem o seu quadro.

```animacao
onibus-do-ponto-threejs
```

## O preço de atrasar um pouco

```js onibus.js
const telas = { "tela de 60": 1000 / 60, "tela de 120": 1000 / 120 };
for (const trabalho of [7, 12, 16, 18, 25, 34]) {
  const linha = Object.entries(telas).map(([nome, intervalo]) => {
    const esperas = Math.ceil(trabalho / intervalo);       // quantos ônibus até pegar um
    return `${nome}: ${(1000 / (esperas * intervalo)).toFixed(0).padStart(3)} fps`;
  });
  console.log(`quadro de ${String(trabalho).padStart(2)} ms ->`, linha.join(" | "));
}
```

```bash
node onibus.js
```

```text saída
quadro de  7 ms -> tela de 60:  60 fps | tela de 120: 120 fps
quadro de 12 ms -> tela de 60:  60 fps | tela de 120:  60 fps
quadro de 16 ms -> tela de 60:  60 fps | tela de 120:  60 fps
quadro de 18 ms -> tela de 60:  30 fps | tela de 120:  40 fps
quadro de 25 ms -> tela de 60:  30 fps | tela de 120:  40 fps
quadro de 34 ms -> tela de 60:  20 fps | tela de 120:  24 fps
```

De 16 para 18 ms o trabalho cresceu pouco, e a cena caiu pela **metade**. Navegadores modernos às vezes suavizam esse degrau, mas a sensação de tranco continua. É por isso que "quase deu" não existe aqui.

## Por que falar em milissegundos

Um efeito que custa 3 ms custa 3 ms em qualquer cena. Dizer que ele "tira 10 FPS" não quer dizer nada: depende de onde você estava.

| De | Com mais 3 ms, vai para | Perdeu |
| --- | --- | --- |
| 200 fps (5 ms) | 125 fps (8 ms) | 75 |
| 60 fps (16,7 ms) | 51 fps (19,7 ms) | 9 |
| 30 fps (33,3 ms) | 27,5 fps (36,3 ms) | 2,5 |

É o mesmo efeito nas três linhas. Tempo **soma e subtrai**, e assim dá para fazer orçamento.

## Um medidor seu

```js cena.js
import * as THREE from "three";
import { cena, aCadaQuadro } from "./palco.js";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(0.9, 0.3, 160, 24), new THREE.MeshStandardMaterial({ color: "orange" }));
cena.add(no);

const placar = document.createElement("div");
placar.style.cssText = "position:fixed; top:12px; left:12px; color:white; font:16px monospace; white-space:pre";
document.body.append(placar);

const ultimos = [];
let antes = performance.now();
aCadaQuadro((segundos) => {
  no.rotation.y = segundos;
  const agora = performance.now();
  ultimos.push(agora - antes);
  antes = agora;
  if (ultimos.length < 60) return;

  const ordem = [...ultimos].sort((a, b) => a - b);
  const media = ultimos.reduce((a, b) => a + b) / ultimos.length;
  placar.textContent = `média   ${media.toFixed(1)} ms\npiores  ${ordem[Math.floor(ordem.length * 0.95)].toFixed(1)} ms`;
  ultimos.length = 0;
});
```

Um nó laranja e, no canto, dois números que se renovam a cada 60 quadros. O segundo é o **percentil 95**: só 5% dos quadros foram piores que ele.

## Média boa, cena ruim

```js engasgo.js
const lisa = Array(60).fill(16);
const travada = [...Array(57).fill(13), 70, 75, 76];
for (const [nome, quadros] of Object.entries({ lisa, travada })) {
  const ordem = [...quadros].sort((a, b) => a - b);
  const media = quadros.reduce((a, b) => a + b) / 60;
  console.log(nome.padEnd(8), "| média", media.toFixed(1), "ms | 5% piores", ordem[57], "ms");
}
```

```bash
node engasgo.js
```

```text saída
lisa     | média 16.0 ms | 5% piores 16 ms
travada  | média 16.0 ms | 5% piores 70 ms
```

As duas têm quase a mesma média. Uma é lisa, e a outra dá três trancos por segundo. O olho perdoa 40 quadros constantes, e não perdoa 60 com tropeços.

## O orçamento

Reserve uma folga: o navegador também usa parte do tempo. Para 60 quadros por segundo, uma divisão que funciona:

| Quem | Até |
| --- | --- |
| A sua lógica, física e animação | 4 ms |
| O Three.js preparando os pedidos | 4 ms |
| A placa pintando, em paralelo | 12 ms |
| Folga | O que sobrar |

```ramos
Que alvo faz sentido?
Jogo, óculos de realidade virtual -> 72, 90 ou 120: o corpo sente
Vitrine, site, configurador -> 60 no computador, 30 firmes no celular fraco
Cena parada que só reage ao clique -> desenhe quando mudar, e o FPS deixa de importar
```

> [!nao] No meu computador dá 60 cravado, então está ótimo
>
> A tela **limita**. Dá 60 com o trabalho em 2 ms e também em 16. Você não sabe se há folga. Meça o tempo gasto **dentro** da função do quadro, e não só o intervalo entre eles.

> [!atencao] Escreva o número antes de otimizar
>
> Anote média e piores 5% da mesma cena, no mesmo aparelho, com a câmera no mesmo lugar. Sem o antes, qualquer mudança "parece" que melhorou.
