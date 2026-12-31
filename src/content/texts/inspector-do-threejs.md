> [!definicao]
>
> O **Inspector** é um painel que vem com o Three.js e aparece por cima da sua cena. Mostra quadros por segundo, o **custo de cada etapa**, a memória e os avisos do console. E tem um truque único: mostrar na tela o valor de um **nó** do meio do shader.

> [!analogia] O eletrocardiograma
>
> O paciente diz "não estou bem". O médico não abre o peito. Cola uns fios e olha o papel: o ritmo está certo, e **este** pico é que está errado. Sem o papel, sobra adivinhar e trocar remédio. Com ele, você sabe em que parte olhar.

```animacao
eletrocardiograma-threejs
```

## Ligar o painel

```js cena.js
import * as THREE from "three/webgpu";
import { color, mix, mx_noise_float, positionLocal, uniform } from "three/tsl";
import { Inspector } from "three/addons/inspector/Inspector.js";
import { cena, renderer, aCadaQuadro } from "./palco-gpu.js";

renderer.inspector = new Inspector();

const tamanho = uniform(3), rugoso = uniform(0.4);
const painel = renderer.inspector.createParameters("Bola");
painel.add(tamanho, "value", 0.5, 10).name("tamanho das manchas");
painel.add(rugoso, "value", 0, 1).name("rugosidade");

const manchas = mx_noise_float(positionLocal.mul(tamanho)).mul(0.5).add(0.5);
const material = new THREE.MeshStandardNodeMaterial();
material.colorNode = mix(color("navy"), color("orange"), manchas.toInspector("manchas"));
material.roughnessNode = rugoso;
const bola = new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 32), material);
cena.add(bola);
aCadaQuadro((segundos) => { bola.rotation.y = segundos * 0.3; });
```

Uma bola manchada de azul e laranja, e no canto direito uma caixinha com os quadros por segundo. O ícone ao lado abre o painel de baixo. O outro mostra os dois **controles deslizantes** que o código criou.

Se você já usou o [lil-gui](/conceitos/lil-gui), o `createParameters` é o mesmo jeito de criar botões. Como o uniform guarda o número em `value`, basta apontar para ele.

## As abas

| Aba | Mostra |
| --- | --- |
| Performance | Uma linha por etapa, com o tempo do processador e o da placa |
| Viewer | Os nós marcados com `toInspector`, como imagens |
| Memory | Texturas, geometrias e shaders na memória |
| Timeline | As ordens enviadas à placa em um quadro, uma por uma |
| Console | Avisos e erros, sem abrir o F12: útil no celular |
| Settings | Preferências do painel |

## Ler a aba Performance

As colunas **CPU** e **GPU** separam os dois trabalhadores. A regra de leitura:

```ramos
Qual coluna está grande?
CPU -> objetos demais, ou JavaScript pesado no quadro
GPU -> pixels, efeitos, sombras ou shader caro
As duas pequenas e o FPS baixo -> alguém limitou os quadros, ou a aba está em segundo plano
Uma linha só dispara -> achou a etapa culpada
```

Cada passe de sombra, efeito e compute tem a própria linha. É a resposta para "o que eu desligo primeiro?". O alvo, para 60 quadros por segundo, é a soma ficar abaixo de **16,7 ms**.

## Espiar o meio da conta

O `.toInspector("manchas")` não muda o resultado. Ele marca aquele ponto da árvore, e a aba **Viewer** mostra o valor dali em preto e branco, ao lado da imagem final. Dá para marcar vários: a máscara, a cor antes da luz, a normal.

Antes disso, o jeito era trocar o `colorNode` por aquilo que se queria ver, olhar e desfazer. Continua valendo quando o painel não está disponível.

## Escolher o que medir

O tempo da placa usa um relógio que nem todo navegador entrega. Quando ele falta, a coluna GPU fica com um traço, e sobra comparar o FPS com a etapa ligada e desligada.

| Situação | Use |
| --- | --- |
| Descobrir a etapa lenta | Aba Performance |
| Um efeito com cor estranha | `toInspector` nos passos |
| Memória que cresce | Aba Memory, com a cena abrindo e fechando |
| Projeto com `WebGLRenderer` | Outras ferramentas: o Inspector não funciona nele |

> [!nao] Foi para o ar com o painel aberto
>
> O Inspector pesa e mostra o que não é da conta de quem visita. Carregue só no desenvolvimento, com `if (import.meta.env.DEV)` e um `await import(...)` dentro. Assim o arquivo nem entra na versão final.

> [!atencao] Meça parado, no aparelho certo
>
> A primeira medição, logo ao abrir, inclui a compilação dos shaders e assusta à toa. Espere alguns segundos. E meça no **celular** mais fraco: o painel aparece nele também, e é lá que a verdade mora.
