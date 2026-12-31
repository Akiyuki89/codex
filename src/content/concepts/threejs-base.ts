import type { ConceptMap } from "../types";

export const threejsBase = {
  "cena-camera-e-renderizador": {
    slug: "cena-camera-e-renderizador",
    title: "Cena, câmera e renderizador",
    domain: "bibliotecas-e-complementos",
    track: "threejs",
    aliases: ["Scene", "PerspectiveCamera", "WebGLRenderer", "Mesh"],
    keywords: ["3D", "WebGL", "geometria", "material", "luz", "canvas", "começar"],
    summary: "As três peças de todo projeto 3D: o que existe, de onde se olha e quem desenha.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Cena", detail: "Guarda objetos e luzes." },
        { title: "Câmera", detail: "Define o ponto de vista." },
        { title: "Renderizador", detail: "Desenha o resultado em um canvas." },
      ],
    },
    visualCaption: "É como fotografar: cenário, posição da câmera e a foto.",
    whatItIs: ["Three.js é uma biblioteca para criar gráficos 3D no navegador. Um objeto visível é uma malha (mesh), que junta uma geometria, o formato, e um material, a aparência."],
    problem: ["WebGL, a tecnologia do navegador para usar a placa de vídeo, exige muito código para desenhar um simples cubo. A biblioteca cuida dessa parte e deixa você pensar em objetos, luzes e câmeras."],
    howItWorks: [
      "Você cria a cena e adiciona malhas e luzes a ela.",
      "A câmera em perspectiva recebe o ângulo de visão, a proporção da tela e os limites de distância.",
      "Novos objetos nascem no centro, em (0, 0, 0). A câmera também, e por isso é preciso afastá-la.",
      "`renderer.render(cena, camera)` desenha um quadro.",
    ],
    whenToUse: ["Visualização de produtos, dados e modelos em 3D.", "Jogos e experiências no navegador."],
    limitations: ["O conteúdo do canvas não é lido por leitores de tela. Ofereça uma descrição ou alternativa.", "Cenas pesadas consomem bateria e travam em celulares simples.", "Para um ícone ou uma animação pequena, CSS e SVG são mais leves."],
    example: {
      intro: "Desenhe um cubo verde iluminado.",
      samples: [{ language: "TypeScript", external: true, code: `import * as THREE from "three";

const cena = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(2, 2, 3);
camera.lookAt(0, 0, 0);

const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: "#67f5c5" }),
);
cena.add(cubo);

const sol = new THREE.DirectionalLight("white", 3);
sol.position.set(1, 3, 2);
cena.add(sol, new THREE.AmbientLight("white", 0.5));

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
renderer.render(cena, camera);` }],
      result: "Um cubo verde aparece no centro da tela, visto de cima e de lado.\nCada face tem um tom diferente, conforme a luz que recebe.",
      explanation: "A luz direcional cria a diferença entre as faces, e a ambiente evita que o lado oposto fique preto.",
    },
    commonMistake: {
      title: "Ver só uma tela preta",
      description: "As causas mais comuns são a câmera dentro do objeto, a falta de luz com um material que depende dela e o esquecimento de chamar `render`. Teste com `MeshBasicMaterial`, que não precisa de luz.",
    },
    related: ["animacao-no-threejs", "modulos-es", "programacao-orientada-a-objetos"],
  },
  "animacao-no-threejs": {
    slug: "animacao-no-threejs",
    title: "Animação no Three.js",
    domain: "bibliotecas-e-complementos",
    track: "threejs",
    aliases: ["setAnimationLoop", "Loop de renderização", "requestAnimationFrame"],
    keywords: ["quadro", "FPS", "rotação", "tempo", "dispose", "memória"],
    summary: "Animar é mudar a cena um pouco e desenhar de novo, dezenas de vezes por segundo.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Novo quadro", detail: "O navegador avisa que vai desenhar." },
        { title: "Atualizar", detail: "A rotação é calculada pelo tempo." },
        { title: "Renderizar", detail: "A cena é desenhada, e o ciclo se repete." },
      ],
    },
    visualCaption: "Telas diferentes têm taxas diferentes. O tempo mantém a velocidade igual em todas.",
    whatItIs: ["O loop de animação é uma função chamada antes de cada quadro. `renderer.setAnimationLoop` registra essa função e informa o tempo decorrido em milissegundos."],
    problem: ["Girar o objeto um valor fixo por quadro faz a animação correr duas vezes mais rápido em uma tela de 120 Hz do que em uma de 60 Hz. Calcular pelo tempo resolve isso."],
    howItWorks: [
      "O navegador chama a função no ritmo da tela.",
      "Ela atualiza posições e rotações com base no tempo.",
      "Depois, chama `render`.",
      "`setAnimationLoop(null)` interrompe o ciclo.",
    ],
    whenToUse: ["Cenas com movimento contínuo.", "Em cenas paradas, desenhe só quando algo mudar, para poupar bateria."],
    limitations: ["Cada quadro tem cerca de 16 ms a 60 Hz. Trabalho pesado causa engasgos.", "Remover um objeto da cena não libera a memória de vídeo. Chame `dispose`."],
    example: {
      intro: "Gire o cubo meia volta por segundo e libere os recursos ao sair.",
      samples: [{ language: "TypeScript", external: true, code: `import * as THREE from "three";

export function girar(
  renderer: THREE.WebGLRenderer,
  cena: THREE.Scene,
  camera: THREE.Camera,
  cubo: THREE.Mesh<THREE.BoxGeometry, THREE.Material>,
) {
  renderer.setAnimationLoop((tempo) => {
    cubo.rotation.y = (tempo / 1000) * Math.PI;
    renderer.render(cena, camera);
  });

  return function encerrar() {
    renderer.setAnimationLoop(null);
    cubo.geometry.dispose();
    cubo.material.dispose();
    renderer.dispose();
  };
}` }],
      result: "O cubo dá uma volta completa a cada 2 segundos, em qualquer tela.\nDepois de encerrar(), a animação para.",
      explanation: "As rotações são em radianos, e π equivale a meia volta. Em React, `encerrar` seria a limpeza de um efeito.",
    },
    commonMistake: {
      title: "Ignorar quem prefere menos movimento",
      description: "Animações constantes podem causar enjoo. Consulte `prefers-reduced-motion` e mostre a cena parada quando a pessoa pedir.",
      sample: { language: "TypeScript", code: `const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduzir) renderer.render(cena, camera);
else renderer.setAnimationLoop(animar);` },
    },
    related: ["cena-camera-e-renderizador", "event-loop", "efeitos-no-react"],
  },
} satisfies ConceptMap;
