> [!definicao]
>
> **Desenhar sob demanda** é trocar o laço infinito por um **pedido**: algo mudou, então desenhe um quadro. Uma vitrine de produto passa 95% do tempo parada. No laço comum, a placa refaz a mesma imagem sessenta vezes por segundo, gasta a bateria e esquenta o celular.

> [!analogia] O motor da geladeira
>
> A geladeira não refrigera o dia inteiro. O motor **liga quando esquenta**, faz o serviço e se cala. Abriu a porta, ele volta. Quem deixasse o motor direto teria o mesmo leite gelado e o triplo da conta. O truque é ter um bom **termostato**.

```animacao
motor-da-geladeira-threejs
```

## Contar os quadros

```js cena.js
import * as THREE from "three";
import { cena, camera, renderer, controles } from "./palco.js";

const no = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 160, 24), new THREE.MeshStandardMaterial({ color: "mediumpurple" }));
cena.add(no);

renderer.setAnimationLoop(null); // desliga o laço do palco
let marcado = false, desenhados = 0;

export function pedirQuadro() {
  if (marcado) return; // já há um pedido na fila
  marcado = true;
  requestAnimationFrame(() => {
    marcado = false;
    controles.update();  // se ainda estiver deslizando, ele pede o próximo
    renderer.render(cena, camera);
    desenhados++;
  });
}

controles.enableDamping = true;
controles.addEventListener("change", pedirQuadro);
addEventListener("resize", pedirQuadro);
pedirQuadro();

globalThis.contar = () => desenhados;
```

Este é o teste: um segundo parado, um arrasto com o mouse e mais dois segundos parado.

```text console
parado por 1 s: 1 quadro
arrastar desenhou quadros: true
mais 2 s parado: 0 quadros
```

O laço comum teria feito mais de trezentos no mesmo período. Aqui, a cena responde ao dedo com a mesma fluidez e, parada, custa **nada**.

## A marca que evita repetição

O `marcado` junta os pedidos. Dez mudanças no mesmo instante geram **um** quadro. Por isso você pode chamar `pedirQuadro()` sem medo, em qualquer lugar.

O `controles.update()` dentro do quadro mantém o deslize: enquanto há movimento, ele dispara `change`, que pede o quadro seguinte. Quando para, a corrente se quebra sozinha.

## Quem precisa pedir

| Aconteceu | Quem avisa |
| --- | --- |
| A câmera se moveu | Evento `change` dos controles |
| A janela mudou de tamanho | Evento `resize` |
| Um modelo ou uma textura chegou | O `onLoad` do carregador |
| Você mudou cor, posição ou visibilidade | Você, na linha seguinte |
| Uma animação está rodando | Ela mesma, em todo quadro, até acabar |
| Uma fonte ou imagem do rótulo carregou | O `onLoad` dela |

O esquecido de sempre é o **segundo** da lista de carregamento: a textura chega meio segundo depois, e a tela fica com o objeto preto até alguém mexer no mouse.

## Animação que começa e termina

Ligue o laço só durante o movimento:

```js trecho
import { MathUtils } from "three";

function deslizar(objeto, destino) {
  renderer.setAnimationLoop(() => {
    objeto.position.x = MathUtils.lerp(objeto.position.x, destino, 0.1);
    renderer.render(cena, camera);
    if (Math.abs(objeto.position.x - destino) < 0.001) renderer.setAnimationLoop(null); // chegou: silêncio
  });
}
deslizar(cubo, 2);
```

## Cena que se mexe sempre

Se há animação constante, ainda dá para parar quando **ninguém vê**. A aba escondida o navegador já pausa. O canvas que saiu pela rolagem, não:

```js trecho
const desenhar = () => renderer.render(cena, camera);
new IntersectionObserver(([aviso]) => {
  renderer.setAnimationLoop(aviso.isIntersecting ? desenhar : null);
}).observe(renderer.domElement);
```

Em uma página comprida com três cenas, isso corta dois terços do custo.

```ramos
A minha cena muda sozinha?
Nunca, só com o usuário -> sob demanda
Às vezes, com início e fim -> laço ligado só na animação
Sempre, mas é um enfeite -> pause fora da tela, e aceite 30 quadros por segundo
Sempre, e é o jogo -> laço normal
```

> [!nao] Mudei a cor e nada aconteceu. Mexi o mouse, e mudou
>
> Faltou o `pedirQuadro()` depois da mudança. É o preço da técnica: cada mudança precisa avisar. Se as mudanças vêm de muitos lugares, passe todas por **uma** função que altera e pede.

> [!atencao] Meio termo honesto
>
> Se o projeto é grande e já está pronto com laço, faça só o `IntersectionObserver`. São quatro linhas, não há risco de tela velha, e o celular do visitante agradece no resto da página.
