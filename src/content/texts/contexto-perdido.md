> [!definicao]
>
> O **contexto** é a ligação do canvas com a placa de vídeo. O sistema pode **cortá-la**: a placa travou, a memória acabou, o notebook trocou de placa, há canvas demais abertos. O canvas congela ou fica vazio, e o navegador dispara `webglcontextlost`. Às vezes ela volta, com `webglcontextrestored`.

> [!analogia] O relógio do micro-ondas
>
> A luz caiu e voltou. O micro-ondas funciona, mas o relógio pisca **00:00**. Ele não quebrou: esqueceu. Alguém precisa acertar a hora de novo. A placa que volta é assim: funciona, e não se lembra de nenhuma textura.

```animacao
relogio-do-micro-ondas-threejs
```

## Derrubar de propósito

```js cena.js
import * as THREE from "three";
import { cena, renderer, aCadaQuadro } from "./palco.js";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 160, 24), new THREE.MeshStandardMaterial({ color: "mediumseagreen" }));
cena.add(no);
aCadaQuadro((segundos) => { no.rotation.y = segundos; });

const aviso = document.createElement("div");
aviso.textContent = "Um instante, recuperando a imagem...";
aviso.style.cssText = "position:fixed; inset:0; display:none; place-items:center; color:white; background:#000b; font:20px system-ui";
aviso.setAttribute("role", "status");
document.body.append(aviso);

const canvas = renderer.domElement;
canvas.addEventListener("webglcontextlost", () => {
  console.log("perdeu");
  aviso.style.display = "grid";
});
canvas.addEventListener("webglcontextrestored", () => {
  console.log("voltou");
  aviso.style.display = "none";
});

setTimeout(() => renderer.forceContextLoss(), 500);     // só para testar
setTimeout(() => renderer.forceContextRestore(), 1500);
```

No console:

```text console
perdeu
voltou
```

O nó some, aparece o aviso, e um segundo depois a cena está de volta, girando. Você não recriou nada: o Three.js guarda no JavaScript uma cópia das geometrias e das imagens, e **manda tudo de novo**.

## O que volta e o que não volta

| Coisa | Volta sozinha? |
| --- | --- |
| Geometrias, materiais, texturas de imagem | Sim |
| Sombras | Sim, no quadro seguinte |
| Pintura feita em um render target | **Não**: refaça |
| Mapa de ambiente gerado com `PMREMGenerator` | Não: gere de novo |
| Simulação que mora na placa | Não: recomeça do zero |
| Dados lidos com `onUpload` apagando a lista | Não: a cópia se foi |

Para os quatro últimos, ponha a preparação em uma **função**, e chame de novo no `webglcontextrestored`.

## Por que cai

```ramos
O que derrubou o contexto?
Cena pesada demais no celular -> texturas menores, menos memória
Quadro que demora vários segundos -> shader com laço longo: o sistema mata
Muitos canvas na mesma página -> o navegador fecha o mais antigo
Notebook trocou de placa, ou voltou da suspensão -> normal, só recuperar
Atualização do driver no meio do uso -> normal, e raro
```

Os dois primeiros são **seus**. Se os relatos se concentram em celulares, é memória. Os últimos acontecem com qualquer site.

## Se não voltar

O navegador só tenta devolver se o evento de perda foi cancelado com `preventDefault()`, e o Three.js já faz isso. Mesmo assim, há casos em que ele desiste. Tenha um limite:

```js trecho
let espera;
renderer.domElement.addEventListener("webglcontextlost", () => {
  espera = setTimeout(() => {
    const foto = new Image();
    foto.src = "/produto.png";
    foto.alt = "Tênis azul visto de lado";
    renderer.domElement.replaceWith(foto); // o plano B
  }, 8000);
});
renderer.domElement.addEventListener("webglcontextrestored", () => clearTimeout(espera));
```

Se a mesma pessoa perde o contexto **duas vezes** em um minuto, não insista: volte com a versão leve da cena.

## No WebGPU

A ideia é a mesma, com outro nome: o **dispositivo** se perde. O `WebGPURenderer` tem uma função para isso, `renderer.onDeviceLost`, que recebe o motivo. Trate como aqui: avisar, recriar e, se falhar, mostrar a imagem.

> [!nao] Perde o contexto toda vez que volto para a página do produto
>
> Cada visita criou um renderizador novo, e o antigo não foi fechado. Quando passam de uns 16, o navegador derruba o **mais velho**, que pode ser o que está na tela. Chame `renderer.dispose()` ao sair.

> [!atencao] Conte as quedas
>
> Mande um registro para o seu servidor no `webglcontextlost`, com o navegador e a memória de `renderer.info`. É um dos poucos erros de 3D que deixam rastro, e aponta direto para a tela que pesa demais.
