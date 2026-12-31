> [!definicao]
>
> O **plano B** é o que a pessoa vê quando o 3D não abre: uma imagem, um texto, os mesmos botões. O 3D pode faltar por placa antiga, driver com defeito, regra da empresa, modo de economia ou excesso de abas.

> [!analogia] A escada rolante
>
> Quando a escada rolante quebra, ela vira uma **escada**. Continua levando ao segundo andar. O elevador quebrado vira um armário trancado. Faça a sua página quebrar como a escada.

```animacao
escada-rolante-threejs
```

## Perguntar antes

O Three.js traz a pergunta pronta nos addons:

```html index.html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<style>
  body { margin: 0; font-family: sans-serif; }
  #palco { height: 60vh; background: #e5e7eb; display: grid; place-items: center; }
  #palco canvas { grid-area: 1 / 1; } #reserva { grid-area: 1 / 1; text-align: center; }
  .dados { padding: 1rem; }
</style>
<div id="palco">
  <div id="reserva">
    <svg width="120" height="120" role="img" aria-label="Luminária redonda amarela">
      <circle cx="60" cy="50" r="40" fill="goldenrod" /><rect x="50" y="88" width="20" height="26" fill="gray" />
    </svg>
    <p id="motivo">Carregando a vista em 3D...</p>
  </div>
</div>
<div class="dados"><h1>Luminária Sol</h1><p>30 cm de altura.</p><button>Comprar</button></div>
<script type="module" src="./cena.js"></script>
</html>
```

A imagem já está na página. A cena só entra se tudo der certo:

```js cena.js
import WebGL from "three/addons/capabilities/WebGL.js";

const palco = document.querySelector("#palco");
const reserva = document.querySelector("#reserva");
const motivo = document.querySelector("#motivo");

if (!WebGL.isWebGL2Available()) {
  motivo.textContent = "Seu navegador não abriu a vista em 3D. A foto e os dados continuam valendo.";
} else {
  try {
    const { montar } = await import("./luminaria.js"); // só baixa se vai usar
    montar(palco);
    reserva.hidden = true;
  } catch (erro) {
    motivo.textContent = "A vista em 3D não carregou. Tente recarregar a página.";
    console.info("3D fora do ar:", erro.message);
  }
}
```

E o módulo da cena, que só é baixado quando há 3D:

```js luminaria.js
import * as THREE from "three";

export function montar(palco) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(palco.clientWidth, palco.clientHeight);
  const cena = new THREE.Scene();
  cena.background = new THREE.Color("#e5e7eb");
  const camera = new THREE.PerspectiveCamera(40, palco.clientWidth / palco.clientHeight, 0.1, 20);
  camera.position.set(0, 0.3, 4);
  const globo = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 48, 24),
    new THREE.MeshStandardMaterial({ color: "goldenrod", emissive: "#553300" }),
  );
  const pe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.3, 0.6),
    new THREE.MeshStandardMaterial({ color: "gray" }),
  );
  pe.position.y = -1;
  const sol = new THREE.DirectionalLight("white", 3);
  sol.position.set(2, 3, 4);
  cena.add(globo, pe, sol, new THREE.AmbientLight("white", 0.6));
  palco.append(renderer.domElement);
  renderer.setAnimationLoop(() => renderer.render(cena, camera));

  cuidarDaQueda(renderer, palco);
}

function cuidarDaQueda(renderer, palco) {
  const reserva = palco.querySelector("#reserva");
  renderer.domElement.addEventListener("webglcontextlost", () => {
    renderer.domElement.hidden = true;
    reserva.hidden = false; // volta a foto
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    renderer.domElement.hidden = false;
    reserva.hidden = true;
  });
}
```

Com 3D, a luminária aparece em volume. Sem ele, ficam o desenho, a explicação e o botão de comprar, que funciona nos dois casos.

## Os dois momentos

| Quando falha | Como você sabe | O que fazer |
| --- | --- | --- |
| Na abertura | `isWebGL2Available()` ou erro no construtor | Deixar a imagem |
| No meio do uso | Evento `webglcontextlost` | Mostrar a imagem e esperar |

O contexto cai quando o computador volta do descanso, quando a placa trava ou quando falta memória no celular. O Three.js já pede ao navegador para tentar de novo e recria texturas e geometrias quando ele volta. Seu trabalho é não deixar um retângulo preto nesse intervalo.

Para testar, force a queda pelo console com `renderer.forceContextLoss()`, e depois `renderer.forceContextRestore()`.

## Também é plano B

- **Conexão lenta.** Mostre a imagem na hora e a cena quando chegar. Se `navigator.connection?.saveData` for verdadeiro, ofereça um botão "Ver em 3D" no lugar de baixar sozinho.
- **Aparelho fraco.** Se os primeiros segundos vierem engasgados, troque por uma versão mais leve ou pela imagem.
- **Buscadores e prévias.** Quem lê a página para montar um resultado de busca vê o texto, e não a cena.

Com `WebGPURenderer`, a troca para WebGL 2 é automática quando falta WebGPU. O plano B continua necessário para quem não tem nenhum dos dois.

> [!nao] Uma mensagem só com "WebGL não suportado"
>
> A pessoa não sabe o que é WebGL, e a página terminou ali. Diga em português comum o que aconteceu e dê o que ela veio buscar: a foto, o preço, o texto.

> [!atencao] Ensaie a queda
>
> Uma vez por projeto, desligue a aceleração de vídeo nos ajustes do navegador e abra a página. Se você consegue concluir a tarefa principal, o plano B existe. Se não, ele é só uma ideia.
