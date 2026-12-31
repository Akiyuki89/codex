> [!definicao]
>
> Nos ajustes do computador e do celular existe a opção de **reduzir o movimento**. Quem a liga costuma ter enjoo, tontura ou enxaqueca com animações. O navegador conta isso para a sua página na consulta `prefers-reduced-motion`.

> [!analogia] O carro na serra
>
> O motorista faz as curvas e está ótimo. No banco de trás, a criança passa **mal**. É o mesmo carro, a mesma estrada. O olho dela vê uma coisa e o corpo sente outra. Bons motoristas perguntam e vão mais devagar.

```animacao
carro-na-serra-threejs
```

## Perguntar e obedecer

```js cena.js
import * as THREE from "three";
import { cena, camera, controles, aCadaQuadro } from "./palco.js";

controles.enabled = false;
for (let i = 0; i < 60; i++) {
  const pedra = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.2 + (i % 5) * 0.08),
    new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.6 + (i % 7) * 0.03, 0.5, 0.6) }),
  );
  const angulo = i * 2.4;
  pedra.position.set(Math.cos(angulo) * 4, Math.sin(i) * 1.5, Math.sin(angulo) * 4);
  cena.add(pedra);
}

const calma = matchMedia("(prefers-reduced-motion: reduce)");
console.log(calma.matches ? "movimento reduzido" : "movimento normal");

const paradas = [new THREE.Vector3(0, 1.5, 9), new THREE.Vector3(8, 3, 3)];
aCadaQuadro((segundos) => {
  if (calma.matches) {
    camera.position.copy(paradas[0]); // uma boa vista, sem voo
  } else {
    camera.position.set(Math.sin(segundos * 0.3) * 9, 1.5 + Math.sin(segundos * 0.5) * 1.5, Math.cos(segundos * 0.3) * 9);
  }
  camera.lookAt(0, 0, 0);
});
```

O mesmo programa, com a opção ligada no sistema:

```text console
movimento reduzido
```

A pessoa vê a mesma nuvem de pedras, por inteiro, de um lugar escolhido por você.

Como `calma.matches` é lido em todo quadro, a página obedece **na hora** se a opção for trocada. Em código que decide uma vez só, escute a mudança com `calma.addEventListener("change", ...)`.

## O que enjoa

| Movimento | Efeito | Com a opção ligada |
| --- | --- | --- |
| Câmera que voa, gira ou balança | O pior de todos | Corte seco ou transição de opacidade |
| Fundo que anda diferente da frente | Incomoda | Parado |
| Zoom ligado à rolagem | Incomoda | Uma imagem por seção |
| Objeto pequeno que gira sozinho | Leve | Parado, com botão para girar |
| Brilho que muda devagar | Quase nada | Pode ficar |
| Movimento que a **pessoa** faz | Quase nada | Mantenha |

A última linha é importante. Quem arrasta o modelo com a própria mão controla o movimento, e o corpo já espera por ele. Não tire o OrbitControls. Tire a **inércia** e o giro automático.

## Trocar o voo por um corte

```js trecho
const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
const destino = new THREE.Vector3(0, 2, 6);
aCadaQuadro((segundos, delta) => {
  const quanto = reduzir.matches ? 1 : 1 - Math.exp(-4 * delta);
  camera.position.lerp(destino, quanto); // 1 = chega de uma vez
  camera.lookAt(0, 0, 0);
});
```

Uma variável resolve a página inteira: em vez de espalhar `if`, faça a **duração** das transições valer zero.

## Um botão para todos

Pelas regras de acessibilidade da web (WCAG), o que se mexe sozinho por mais de cinco segundos, ao lado de outro conteúdo, precisa de um jeito de **pausar**. Um botão visível atende também quem está com sono, com pouca bateria ou tentando ler:

```js trecho
const pausa = document.createElement("button");
pausa.textContent = "Pausar movimento";
let andando = !matchMedia("(prefers-reduced-motion: reduce)").matches;
pausa.addEventListener("click", () => {
  andando = !andando;
  pausa.textContent = andando ? "Pausar movimento" : "Continuar movimento";
});
document.body.append(pausa);
aCadaQuadro((segundos, delta) => {
  if (andando) cubo.rotation.y += delta;
});
```

## Luz que pisca

Clarões repetidos mais de **três vezes por segundo** podem provocar convulsões em pessoas com epilepsia fotossensível. Isso não é questão de gosto nem de opção no sistema: não publique. Raios e explosões podem ser um clarão só, que some devagar.

> [!nao] Desligar a cena inteira
>
> Quem pede menos movimento quer ver o produto, e não uma área em branco. Mostre um quadro parado, e deixe a pessoa girar com a mão.

> [!atencao] Teste no navegador
>
> Nas ferramentas do Chrome, abra a aba Rendering e escolha "Emulate CSS media feature prefers-reduced-motion". Você vê a versão calma sem mexer no sistema.
