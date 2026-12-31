> [!definicao]
>
> O **Three.js** é uma biblioteca de JavaScript que desenha objetos em três dimensões dentro de uma página. Você diz o que existe na cena, e ela transforma isso em ordens para a placa de vídeo.

> [!analogia] O diretor e a equipe de filmagem
>
> O diretor diz: "uma mesa aqui, luz da janela, câmera baixa". Ele não carrega cabo nem regula lente. A **equipe** cuida disso. No Three.js, você é o diretor, e a biblioteca é a equipe.

```animacao
diretor-e-equipe-threejs
```

## O que dá para criar

| Projeto | Exemplo |
| --- | --- |
| Vitrine de produto | Girar um tênis e trocar a cor |
| Configurador | Montar um sofá, um carro ou uma cozinha |
| Jogo no navegador | Corrida, plataforma, quebra-cabeça |
| Dados em 3D | Um globo com voos em tempo real |
| Aula interativa | O sistema solar, o corpo humano, uma molécula |
| Site com efeito | Partículas que seguem a rolagem |
| Realidade virtual | Uma sala visitada com óculos |

Tudo roda na própria página. Quem visita não instala nada.

## Uma cena é uma árvore de objetos

Não há mágica nem linguagem nova. São objetos de JavaScript, um dentro do outro. Este arquivo monta uma cena e mostra a árvore no terminal, sem desenhar nada:

```js arvore.js
import * as THREE from "three";

const cena = new THREE.Scene();
cena.name = "sala";

const mesa = new THREE.Mesh(
  new THREE.BoxGeometry(2, 0.1, 1),
  new THREE.MeshStandardMaterial({ color: "sienna" }),
);
mesa.name = "mesa";

const abajur = new THREE.PointLight("white", 10);
abajur.name = "abajur";
abajur.position.set(0, 1, 0);

mesa.add(abajur);
cena.add(mesa);

cena.traverse((objeto) => {
  console.log(objeto.name, "é", objeto.type);
});
console.log("cantos da mesa:", mesa.geometry.attributes.position.count);
```

```bash
node arvore.js
```

```text saída
sala é Scene
mesa é Mesh
abajur é PointLight
cantos da mesa: 24
```

Quatro palavras já apareceram:

- **Scene** (cena): a caixa que guarda tudo.
- **Mesh** (malha): um objeto com forma e aparência.
- **Geometry** (geometria): a forma, feita de pontos.
- **Material**: a aparência, como cor e brilho.

Uma caixa tem 8 cantos, e a saída diz 24. O motivo está em [faces e índices](/conceitos/faces-e-indices): cada lado guarda os próprios cantos.

Para ver algo na tela faltam uma câmera e um renderizador, assunto de [Cena, câmera e renderizador](/conceitos/cena-camera-e-renderizador).

## O que vem e o que não vem

| Vem no pacote | Você busca em outro lugar |
| --- | --- |
| Formas, materiais, luzes e sombras | Física: gravidade, colisão |
| Câmeras e controles de mouse | Regras do jogo, fases, pontuação |
| Leitura de modelos prontos | Programa para modelar, como o Blender |
| Animação de personagens | Botões e textos da página: use HTML |
| Som posicionado no espaço | Servidor para vários jogadores |

O Three.js é uma biblioteca de desenho. Um **motor de jogo** (*game engine*) traz desenho, física, editor e regras no mesmo lugar. Há uma [comparação entre as opções](/conceitos/threejs-babylon-playcanvas-e-spline).

## De onde veio

O projeto está no GitHub desde março de 2010, criado por Ricardo Cabello, conhecido como **mrdoob**. O código é aberto, com licença MIT: pode usar em projeto pago. Em dezembro de 2026, a versão é a **0.188**, chamada de **r188**.

## O que saber antes

- JavaScript: variáveis, funções, objetos e [módulos](/conceitos/modulos-es).
- Um pouco de HTML para criar a página.
- Matemática: o módulo seguinte explica do zero o que for preciso.

> [!sim] Comece por uma forma pronta
>
> Um cubo, uma luz e uma câmera ensinam mais no primeiro dia do que um personagem baixado da internet.

> [!nao] Copiar um exemplo de 2018
>
> Muita coisa mudou de nome desde então. Confira o número da versão antes de colar código de um tutorial.

> [!atencao] Os exemplos oficiais são o melhor catálogo
>
> A página `threejs.org/examples` tem centenas de demonstrações com o código aberto. Quando quiser saber "dá para fazer isso?", procure lá primeiro.
