> [!definicao]
>
> Em VR, a cena é desenhada **duas vezes** por quadro, em uma tela de alta resolução, e a placa costuma ser parecida com a de um celular. E não dá para falhar: no monitor, um quadro perdido é um soluço. Nos óculos, é a sala que **treme**, e isso enjoa.

> [!analogia] O malabarista
>
> Com três bolas no ar, ele não pode parar para coçar o nariz. Cada bola tem a sua hora de cair. Se uma tarefa a mais entrar no meio, ele não faz mais devagar: **derruba**. Para juntar um truque novo, tem de tirar outro.

```animacao
malabarista-threejs
```

## O tempo de cada quadro

| Aparelho | Quadros por segundo | Tempo para tudo |
| --- | --- | --- |
| Monitor comum | 60 | 16,7 ms |
| Óculos, no modo mais baixo | 72 | 13,9 ms |
| Óculos, no modo comum | 90 | 11,1 ms |
| Óculos, no modo alto | 120 | 8,3 ms |

O tempo vale para os **dois** olhos juntos, e o próprio aparelho usa uma parte.

## Cada olho repete os pedidos

A prova conta os desenhos feitos em um quadro, fora e dentro da sessão:

```js cena.js
import "./emulador.js";
import * as THREE from "three";
import { cena, renderer } from "./palco-xr.js";

const caixa = new THREE.BoxGeometry(0.3, 0.3, 0.3);
for (let i = 0; i < 40; i++) {
  const cubo = new THREE.Mesh(caixa, new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 40, 0.6, 0.5) }));
  cubo.position.set(((i % 8) - 3.5) * 0.5, 0.6 + Math.floor(i / 8) * 0.5, -3);
  cena.add(cubo);
}

const gl = renderer.getContext();
const original = gl.drawElements.bind(gl);
let pedidos = 0;
gl.drawElements = (...dados) => { pedidos++; original(...dados); };

window.contar = async (nome) => {
  await new Promise((pronto) => setTimeout(pronto, 300));
  pedidos = 0;
  const antes = renderer.info.render.frame;
  await new Promise((pronto) => setTimeout(pronto, 500));
  console.log(nome, Math.round(pedidos / (renderer.info.render.frame - antes)), "desenhos por quadro");
};
```

Uma cena com quarenta cubos e um chão:

```text console
no monitor: 41 desenhos por quadro
nos óculos: 82 desenhos por quadro
```

O dobro. O `renderer.info` conta só uma vez, e por isso aqui a contagem foi feita direto na API. Se a sua cena usa 150 pedidos no monitor, lá são 300.

O caminho para baixar é o de sempre, e aqui vale mais: juntar malhas, [InstancedMesh](/conceitos/instancedmesh), menos materiais.

## Os botões do próprio renderizador

```js trecho
import { renderer } from "./palco.js";

renderer.xr.enabled = true;
renderer.xr.setFramebufferScaleFactor(0.8); // antes de abrir a sessão
renderer.xr.setFoveation(1);                // de 0 a 1; pode mudar a qualquer hora
```

- **`setFoveation`** desenha o centro nítido e a **borda** com menos detalhe. O olho mal nota, e a placa ganha muito. O Three.js já começa em 1, o máximo. Se a borda incomodar, baixe.
- **`setFramebufferScaleFactor`** muda a resolução inteira. Entre 0,8 e 1 é uma boa faixa. Abaixo disso, texto fica ruim de ler.

A resolução da página (`setPixelRatio`) **não vale** dentro da sessão. Quem manda ali é o aparelho.

## O que cortar primeiro

| Item | Por quê | No lugar |
| --- | --- | --- |
| Efeitos de tela | Passada inteira, duas vezes, em alta resolução | Cor certa no material |
| Vidro com transmissão | Redesenha a cena para cada olho | Transparência comum |
| Sombra com mapa grande | A cena é desenhada de novo pela luz | Sombra falsa, ou lightmap |
| Muitas transparências | A mesma área é pintada várias vezes | `alphaTest`, menos folhas |
| Luzes em tempo real | Conta por pixel | Uma luz, e ambiente assado |

O contrário também vale: triângulos pesam **menos** do que parece. Uma cena de 200 mil com poucos pedidos e material comum costuma ir melhor que uma de 50 mil cheia de vidro. São números de experiência; meça no seu aparelho.

## Preparar antes de entrar

Uma travada para compilar um shader, no monitor, passa. Nos óculos, congela a cabeça da pessoa. Carregue os modelos, envie as texturas com `renderer.initTexture` e chame `renderer.compileAsync` **antes** de mostrar o botão, como em [Compilar shaders antes](/conceitos/compilar-shaders-antes).

## Medir lá dentro

O painel de quadros do canto da tela não aparece na sessão. Os caminhos são:

- Um texto na própria cena, atualizado uma vez por segundo.
- O painel de desempenho do sistema do aparelho, que alguns modelos têm.
- O `chrome://inspect` no computador, com o aparelho no cabo, e a aba Performance.

Essas três foram tiradas da documentação. O laboratório deste artigo usa um emulador, que serve para contar pedidos, e **não** para medir velocidade.

```ramos
O que fazer quando treme?
Treme sempre, até olhando para o chão -> resolução ou efeito de tela
Treme quando olha para um canto -> pedidos demais ali
Treme só na primeira vez que algo aparece -> shader ou textura sem preparo
Treme de tempos em tempos -> lixo de memória; objetos criados no laço
```

> [!nao] No computador roda liso, e nos óculos arrasta
>
> A placa do computador é muitas vezes mais forte. Teste no aparelho na **primeira semana**, com a cena ainda pequena, e repita a cada modelo novo. No fim do projeto, não há mais o que cortar sem dor.

> [!atencao] O orçamento de partida
>
> Para óculos sem fio, comece com até 100 pedidos por olho, um mapa de ambiente, uma luz sem sombra e nenhum efeito de tela. Com folga medida, acrescente **uma coisa** por vez.
