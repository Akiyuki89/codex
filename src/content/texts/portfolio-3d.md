> [!definicao]
>
> Um **portfólio** mostra o que você sabe fazer a quem não tem tempo. Quem contrata abre no celular, entre duas reuniões, e decide em um minuto. O 3D ajuda a ser lembrado, e atrapalha se a página demora, trava, ou esconde o nome e o contato atrás de uma animação.

> [!analogia] A feira de ciências
>
> Há um vulcão enorme, com fumaça, e ninguém na mesa sabe dizer por que ele solta fumaça. Ao lado, uma bateria de limões acende uma lampadinha. A aluna explica em três frases, mostra o que deu errado, e deixa você ligar o fio. Todos lembram **dela**.

```animacao
feira-de-ciencias-threejs
```

## Que projetos fazer

| Projeto | O que prova |
| --- | --- |
| Produto que gira, com cores e preço | Modelo, luz, material, interface |
| Cena com física ou regras | Lógica separada, testes |
| Um efeito com shader | Matemática, e olho |
| Dados de verdade em 3D | Clareza, e interação |
| Melhorar uma cena lenta, com antes e depois | Desempenho, e o que mais se pede no trabalho |

Escolha **três**, de linhas diferentes. O último da lista é raro em portfólios, e chama a atenção de quem conhece o assunto.

Fuja do que todo mundo tem igual: o quarto em miniatura do mesmo curso, com os mesmos objetos. Se usar um tutorial, mude o tema, e diga de onde partiu.

## A página abre antes do 3D

O nome, o que você faz e o contato são HTML. A cena vem **depois**, com um `import()`. No Vite, isso já basta para separar os arquivos:

```js src/main.js
const lugar = document.querySelector("#cena");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

const observador = new IntersectionObserver(async ([entrada]) => {
  if (!entrada.isIntersecting) return;
  observador.disconnect();
  const { abrirCena } = await import("./cena.js"); // só baixa se chegar perto
  abrirCena(lugar, { quieto });
});
observador.observe(lugar);
```

A cena mora no outro arquivo, com tudo o que é do Three.js:

```js src/cena.js
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function abrirCena(lugar, { quieto }) {
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, lugar.clientWidth / lugar.clientHeight, 0.1, 50);
  camera.position.set(2, 1.5, 4);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(lugar.clientWidth, lugar.clientHeight);
  lugar.replaceChildren(renderer.domElement); // tira a foto, põe a cena

  const sol = new THREE.DirectionalLight("white", 3);
  sol.position.set(3, 5, 4);
  const forma = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), new THREE.MeshStandardMaterial({ color: "tomato", flatShading: true }));
  cena.add(sol, new THREE.HemisphereLight("white", "#556", 1.5), forma);

  const controles = new OrbitControls(camera, renderer.domElement);
  controles.enableZoom = false; // não roube a rolagem da página
  controles.autoRotate = !quieto;
  renderer.setAnimationLoop(() => {
    controles.update();
    renderer.render(cena, camera);
  });
}
```

E a página, em que o texto não depende de nada disso:

```html index.html
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Lia Prado, programadora de cenas 3D</title>
  <style>
    body { margin: 0 auto; max-width: 620px; padding: 12px; font: 16px/1.5 system-ui; }
    #cena { height: 210px; background: #e8ecf4; border-radius: 12px; overflow: hidden; }
  </style>
</head>
<body>
  <h1>Lia Prado</h1>
  <p>Faço produtos em 3D que abrem rápido no celular. <a href="mailto:contato@exemplo.com.br">Escreva para mim</a>.</p>
  <div id="cena">A cena aparece aqui.</div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

O build mostra a divisão:

```bash
npx vite build
```

```text saída
dist/index.html                  0.63 kB │ gzip:   0.45 kB
dist/assets/index-CODIGO.js    2.63 kB │ gzip:   1.27 kB
dist/assets/cena-CODIGO.js   563.51 kB │ gzip: 138.54 kB
```

Quem abre a página baixa o primeiro arquivo, que é minúsculo. O segundo, com o Three.js dentro, só vem quando a cena está perto de aparecer.

## O texto de cada projeto

**Em cinco frases**

```fluxo
O problema: o que alguém precisava
A decisão: o que você escolheu, e o que descartou
O resultado: um número medido
O tropeço: o que deu errado e como resolveu
Os links: página no ar e código
```

"Usei InstancedMesh" diz pouco. "A cena tinha 4 mil parafusos e travava. Juntei em um pedido só, e passou a rodar liso no celular mais simples que tenho" conta uma história, e mostra que você **mede**.

Ponha também um **vídeo curto** e uma imagem parada. Metade das pessoas vai ver só isso.

## Antes de mandar o link

- [ ] Abre no celular, com internet lenta, em menos de três segundos
- [ ] O nome e o contato aparecem antes da cena
- [ ] Funciona sem mouse, e com movimento reduzido
- [ ] Sem 3D, a página ainda faz sentido
- [ ] Créditos dos modelos e das músicas
- [ ] O console está vazio
- [ ] A imagem que aparece ao compartilhar o link foi escolhida
- [ ] Alguém de fora abriu e entendeu, sem ajuda

## Pôr no ar

É um site estático: uma pasta com arquivos. Netlify, Vercel, Cloudflare Pages e GitHub Pages servem, e têm plano gratuito para isso. Ligue ao repositório, e cada envio publica sozinho.

No GitHub Pages, o site mora em uma subpasta. Avise o Vite com `base: "/nome-do-repositorio/"`, e monte os endereços dos modelos com `import.meta.env.BASE_URL`. Esse é o motivo de quase todo "na minha máquina o modelo aparece".

O código **da vitrine** pode ser aberto. Modelo comprado, em geral, não pode ir para um repositório público: leia a licença.

```ramos
Por onde começar hoje?
Nunca terminei uma cena -> a vitrine com um produto, e publicar
Tenho cinco começadas -> terminar a mais simples
Tenho três prontas -> escrever os textos, e pedir opinião
Já está no ar -> mostrar a três pessoas da área
```

> [!nao] A abertura leva dez segundos, com uma barra bonita
>
> Quem veio conhecer você vê uma barra. Corte o peso, mostre o texto na hora, e deixe a cena chegar depois. Nenhuma animação de entrada compensa a pessoa que já foi embora.

> [!atencao] Publicado é melhor que perfeito
>
> Marque uma data, corte o que não couber, e ponha no ar. As melhorias vêm depois, uma por semana, com gente de verdade usando. Se quiser um projeto guiado do início ao fim, faça a [Vitrine 3D](/conceitos/vitrine-3d-com-threejs).
