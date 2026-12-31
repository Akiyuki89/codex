> [!definicao]
>
> Um **leitor de tela** lê a página em voz alta para quem não enxerga ou enxerga pouco. Ele lê textos, botões e títulos. O canvas é uma imagem que muda, sem texto nenhum dentro. A descrição precisa vir **de você**.

> [!analogia] O jogo pelo rádio
>
> Milhões de pessoas já acompanharam uma final sem ver a bola. O narrador não descreve a grama nem conta quantos refletores existem. Ele diz **quem está com a bola, onde, e o que acabou de acontecer**. É exatamente o que a sua cena precisa.

```animacao
jogo-pelo-radio-threejs
```

## Três tipos de cena

```ramos
Para que serve o canvas?
É só enfeite -> aria-hidden="true"
Mostra algo -> role="img" e aria-label
A pessoa mexe -> controles em HTML e avisos
```

Descrever o enfeite também atrapalha: a pessoa ouve "pedras azuis girando" antes de cada parágrafo.

## Um configurador que fala

```html index.html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Cadeira Lua</title>
<style>
  body { margin: 0; font-family: sans-serif; display: grid; grid-template-columns: 2fr 1fr; }
  #palco { height: 100vh; } fieldset { margin: 1rem; border: 0; font-size: 1.1rem; }
  label { display: block; padding: 0.5rem 0; }
</style>
<div id="palco" role="img" aria-label="Cadeira Lua, de encosto reto, na cor vermelha"></div>
<form>
  <fieldset>
    <legend>Cor do estofado</legend>
    <label><input type="radio" name="cor" value="firebrick" checked> Vermelha</label>
    <label><input type="radio" name="cor" value="seagreen"> Verde</label>
    <label><input type="radio" name="cor" value="goldenrod"> Amarela</label>
  </fieldset>
  <p id="aviso" role="status" style="margin: 1rem"></p>
</form>
<script type="module" src="./cena.js"></script>
</html>
```

A cena só obedece ao formulário. Quem usa leitor de tela mexe nas mesmas opções que todo mundo:

```js cena.js
import * as THREE from "three";

const palco = document.querySelector("#palco");
const cena = new THREE.Scene();
cena.background = new THREE.Color("whitesmoke");
const camera = new THREE.PerspectiveCamera(40, palco.clientWidth / palco.clientHeight, 0.1, 50);
camera.position.set(2.5, 2, 4);
camera.lookAt(0, 0.7, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(palco.clientWidth, palco.clientHeight);
palco.append(renderer.domElement);
const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(3, 5, 4);
cena.add(sol, new THREE.AmbientLight("white", 1));

const estofado = new THREE.MeshStandardMaterial({ color: "firebrick" });
const madeira = new THREE.MeshStandardMaterial({ color: "sienna" });
const parte = (l, a, p, x, y, z, material) => {
  const peca = new THREE.Mesh(new THREE.BoxGeometry(l, a, p), material);
  peca.position.set(x, y, z);
  cena.add(peca);
};
parte(1, 0.15, 1, 0, 0.75, 0, estofado);
parte(1, 1, 0.12, 0, 1.3, -0.44, estofado);
for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) parte(0.1, 0.7, 0.1, x, 0.35, z, madeira);

const aviso = document.querySelector("#aviso");
document.querySelector("form").addEventListener("change", (evento) => {
  const nome = evento.target.parentElement.textContent.trim().toLowerCase();
  estofado.color.set(evento.target.value);
  palco.setAttribute("aria-label", `Cadeira Lua, de encosto reto, na cor ${nome}`);
  aviso.textContent = `Cadeira ${nome}.`; // o leitor fala sozinho
  renderer.render(cena, camera);
});
renderer.render(cena, camera);
```

## O que um leitor encontra

O navegador monta uma lista do que existe para quem não vê, a **árvore de acessibilidade**. Esta é a da página acima, depois de escolher "Verde":

```text saída
- img "Cadeira Lua, de encosto reto, na cor verde"
- group "Cor do estofado":
  - text: Cor do estofado
  - radio "Vermelha"
  - text: Vermelha
  - radio "Verde" [checked]
  - text: Verde
  - radio "Amarela"
  - text: Amarela
- status: Cadeira verde.
```

Está tudo ali: o que se vê, o que se pode escolher e o que acabou de mudar. Sem o `role` e o rótulo, a primeira linha não existiria.

## O que escrever

| Em vez de | Escreva |
| --- | --- |
| "Canvas 3D" | "Cadeira Lua, de encosto reto, na cor verde" |
| "Modelo interativo em WebGL" | "Mapa do parque, com três trilhas saindo do lago" |
| Uma lista de cada peça | O que a pessoa precisa saber para decidir |

Se uma frase não basta, ponha um parágrafo comum ao lado, visível para todos: "A cadeira tem 78 centímetros de altura...". Serve a quem não vê, a quem está sem conexão boa e ao buscador.

## Avisar na medida

Uma área com `role="status"` é lida quando o texto muda. Use para resultados: "peça encaixada", "faltam duas". Não use para o que muda o tempo todo, como a posição da câmera: o leitor falaria **sem parar**.

Não basta a cor. "A peça vermelha está errada" não ajuda quem não distingue vermelho de verde. Junte um nome, um ícone ou um contorno.

> [!nao] Pôr `aria-label` direto em um `div` ou `canvas` sem `role`
>
> Vários leitores ignoram o rótulo de um elemento sem papel definido. Junte `role="img"`. E não ponha botões **dentro** de um `role="img"`: eles somem para o leitor.

> [!atencao] Feche os olhos e teste
>
> Todo sistema já traz um leitor: Narrador no Windows, VoiceOver no Mac e no iPhone, TalkBack no Android. Cinco minutos tentando usar a própria página ensinam mais que qualquer lista de regras.
