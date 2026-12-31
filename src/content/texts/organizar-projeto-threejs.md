> [!definicao]
>
> Toda cena começa em um `main.js` de cinquenta linhas. Meses depois, ele tem duas mil, e ninguém sabe onde a chuva é criada. **Organizar** é dar a cada parte da cena um arquivo próprio, com o mesmo formato, e deixar um só lugar mandando no laço.

> [!analogia] A caixa de costura
>
> Linhas em uma divisória, agulhas em outra, botões no potinho. Quando falta um botão, a mão vai direto. Na sacola em que se joga tudo, os mesmos objetos estão lá, e cada conserto começa com dez minutos de **procura**, e um dedo furado.

```animacao
caixa-de-costura-threejs
```

## As pastas

```arvore
projeto/
├── src/
│   ├── main.js              # junta as partes e liga
│   ├── motor/
│   │   ├── aplicacao.js     # renderizador, câmera, laço
│   │   └── arquivos.js      # carrega modelos e texturas
│   ├── mundo/
│   │   ├── campo.js
│   │   ├── chuva.js
│   │   └── moinho.js
│   ├── regra/
│   │   └── colheita.js      # sem nenhum import do three
│   └── tela/
│       └── painel.js        # HTML, botões, textos
└── public/
    ├── modelos/
    └── texturas/
```

As quatro pastas respondem a perguntas diferentes: **como** se desenha, **o que** existe, **o que vale**, e **o que a pessoa lê**. Um arquivo que responde a duas costuma estar pedindo divisão.

## Um contrato só

Cada parte do mundo é uma função que recebe a aplicação, monta a sua porção e devolve dois serviços: **atualizar** e **sair**.

```js motor/aplicacao.js
import * as THREE from "three";

export class Aplicacao extends EventTarget {
  #partes = new Map();
  #relogio = new THREE.Timer();

  constructor(lugar) {
    super();
    this.cena = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(innerWidth, innerHeight);
    lugar.append(this.renderer.domElement);
    this.renderer.setAnimationLoop((tempo) => {
      this.#relogio.update(tempo);
      for (const parte of this.#partes.values()) parte.atualizar?.(this.#relogio.getDelta());
      this.renderer.render(this.cena, this.camera);
    });
  }

  usar(nome, criar, opcoes) {
    this.tirar(nome);
    const grupo = new THREE.Group();
    grupo.name = nome;
    this.cena.add(grupo);
    this.#partes.set(nome, { grupo, ...criar(this, grupo, opcoes) });
  }

  tirar(nome) {
    const parte = this.#partes.get(nome);
    if (!parte) return;
    parte.sair?.();
    parte.grupo.removeFromParent();
    parte.grupo.traverse((objeto) => {
      objeto.geometry?.dispose();
      for (const material of [objeto.material ?? []].flat()) material.dispose();
    });
    this.#partes.delete(nome);
  }

  avisar(assunto, dados) {
    this.dispatchEvent(new CustomEvent(assunto, { detail: dados }));
  }
}
```

O grupo de cada parte é criado **pela aplicação**. Por isso ela sabe tirar tudo depois, mesmo que a parte esqueça.

Duas partes que seguem o contrato:

```js mundo/moinho.js
import * as THREE from "three";

export function moinho(app, grupo, { vento }) {
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 2.4, 24), new THREE.MeshStandardMaterial({ color: "#efe6d5" }));
  const pas = new THREE.Group();
  torre.position.y = 1.2;
  pas.position.set(0, 2.2, 0.55);
  for (let i = 0; i < 4; i++) {
    const pa = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.3, 0.04), new THREE.MeshStandardMaterial({ color: "tomato" }));
    pa.geometry.translate(0, 0.75, 0);
    pa.rotation.z = (i * Math.PI) / 2;
    pas.add(pa);
  }
  grupo.add(torre, pas);

  let forca = vento;
  const mudar = (evento) => { forca = evento.detail; };
  app.addEventListener("vento", mudar);

  return {
    atualizar(delta) { pas.rotation.z -= forca * delta; },
    sair() { app.removeEventListener("vento", mudar); },
  };
}
```

O campo não se mexe, então não devolve nada:

```js mundo/campo.js
import * as THREE from "three";

export function campo(app, grupo) {
  const chao = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 0.2, 48), new THREE.MeshStandardMaterial({ color: "#86a862" }));
  chao.position.y = -0.1;
  const sol = new THREE.DirectionalLight("white", 3);
  sol.position.set(3, 5, 4);
  grupo.add(chao, sol, new THREE.HemisphereLight("white", "#777", 1.5));
  app.cena.background = new THREE.Color("#cfe0ee");
}
```

O `main.js` vira um sumário. Dá para ler a cena inteira em segundos:

```js main.js
import { Aplicacao } from "./motor/aplicacao.js";
import { campo } from "./mundo/campo.js";
import { moinho } from "./mundo/moinho.js";

const app = new Aplicacao(document.body);
app.camera.position.set(3, 2.5, 6);
app.camera.lookAt(0, 1.2, 0);

app.usar("campo", campo);
app.usar("moinho", moinho, { vento: 1 });
app.avisar("vento", 4); // o painel ou a regra avisam; o moinho escuta

const contar = (quando) => console.log(quando.padEnd(13), "| geometrias na placa:", app.renderer.info.memory.geometries);
setTimeout(() => {
  contar("com o moinho");
  app.tirar("moinho");
  contar("sem o moinho");
  app.usar("moinho", moinho, { vento: 2 });
}, 400);
setTimeout(() => contar("de volta"), 900);
```

O teste monta, tira e monta de novo:

```text console
com o moinho  | geometrias na placa: 6
sem o moinho  | geometrias na placa: 1
de volta      | geometrias na placa: 6
```

A memória desceu e voltou ao mesmo número. Com esse contrato, trocar de fase ou de tela é uma lista de `tirar` e `usar`.

## Por que eventos

Se o painel importa o moinho para mudar a velocidade, não dá mais para tirar o moinho sem quebrar o painel. Com `avisar`, o painel diz "o vento mudou" e **não sabe** quem escuta. Pode ser o moinho, a chuva, ou ninguém.

Use eventos para o que acontece de vez em quando. O que muda a cada quadro continua em uma variável, lida no `atualizar`.

```ramos
Já está na hora de dividir?
Cem linhas, uma pessoa -> não; um arquivo está ótimo
Você procura as coisas com Ctrl+F -> sim, por assunto
Duas pessoas mexem no mesmo arquivo -> sim, com o contrato
Trocar uma parte quebra outra distante -> sim, com eventos
```

> [!nao] Pastas demais, e o projeto ficou mais difícil
>
> Dividir por **tipo** (`materiais/`, `geometrias/`, `luzes/`) espalha um moinho por quatro pastas. Divida por **assunto**: tudo do moinho no arquivo do moinho.

> [!atencao] Uma cena por arquivo de teste
>
> Com o contrato, cada parte abre sozinha: uma página que só chama `usar("moinho", ...)`. Fica rápido ajustar, e mostra na hora se ela dependia escondido de outra.
