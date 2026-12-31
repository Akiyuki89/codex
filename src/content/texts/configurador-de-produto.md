> [!definicao]
>
> Um **configurador** deixa o cliente montar o produto: tamanho, cor, acabamento. Por trás da imagem bonita, ele é três coisas ligadas: a **escolha**, que são poucos dados; as **regras**, que dizem o que pode e quanto custa; e a **cena**, que desenha a escolha. Separadas, as três cabem na cabeça.

> [!analogia] O açaí montado
>
> No balcão, você marca no papel: copo médio, banana, granola, sem leite em pó. O papel é a escolha. A tabela na parede diz o preço e avisa que o copo pequeno só leva dois acompanhamentos. Quem monta **lê o papel**, e não discute valor. O papel é o que vale no caixa.

```animacao
acai-montado-threejs
```

## As regras, sem 3D

```js estante.js
export const madeiras = {
  pinus: { nome: "Pinus", cor: "#d9b382", porMetro: 38 },
  nogueira: { nome: "Nogueira", cor: "#5d3a24", porMetro: 74 },
  branca: { nome: "Laca branca", cor: "#eeeeea", porMetro: 61 },
};

export const padrao = { modulos: 2, prateleiras: 4, madeira: "pinus", fundo: false };

export function corrigir(escolha) {
  const certo = { ...padrao, ...escolha };
  certo.modulos = Math.min(4, Math.max(1, Math.round(certo.modulos)));
  certo.prateleiras = Math.min(6, Math.max(2, Math.round(certo.prateleiras)));
  if (!Object.hasOwn(madeiras, certo.madeira)) certo.madeira = padrao.madeira;
  if (certo.modulos > 2) certo.fundo = true; // estante larga precisa do fundo para não balançar
  return certo;
}

export function preco({ modulos, prateleiras, madeira, fundo }) {
  const metros = (modulos + 1) * 1.8 + (prateleiras + 1) * modulos * 0.7;
  return Math.round(metros * madeiras[madeira].porMetro + (fundo ? modulos * 90 : 0) + 120);
}
```

Nada aqui conhece malha ou câmera. Dá para testar no Node, e usar **o mesmo arquivo** no servidor.

## A cena desenha a escolha

```js desenho.js
import * as THREE from "three";
import { madeiras } from "./estante.js";

const caixa = new THREE.BoxGeometry(); // uma só, esticada para cada tábua
const tinta = new THREE.MeshStandardMaterial({ roughness: 0.6 });

export function desenhar(grupo, { modulos, prateleiras, madeira, fundo }) {
  grupo.clear();
  tinta.color.set(madeiras[madeira].cor);
  const largura = modulos * 0.7;
  const tabua = (l, a, f, x, y, z = 0) => {
    const malha = new THREE.Mesh(caixa, tinta);
    malha.scale.set(l, a, f);
    malha.position.set(x, y, z);
    malha.castShadow = malha.receiveShadow = true;
    grupo.add(malha);
  };
  for (let i = 0; i <= modulos; i++) tabua(0.025, 1.8, 0.3, i * 0.7 - largura / 2, 0.9);
  for (let i = 0; i <= prateleiras; i++) tabua(largura, 0.025, 0.3, 0, 0.05 + (i * 1.7) / prateleiras);
  if (fundo) tabua(largura, 1.8, 0.01, 0, 0.9, -0.15);
}
```

A cada mudança, a estante é montada de novo. São poucas tábuas, e geometria e material são reaproveitados, então a troca é imediata e não há nada para liberar.

## Juntar tudo

```js cena.js
import * as THREE from "three";
import { corrigir, madeiras, preco } from "./estante.js";
import { desenhar } from "./desenho.js";
import { cena, camera, controles, renderer, sol } from "./palco.js";

const estante = new THREE.Group();
const chao = new THREE.Mesh(new THREE.CircleGeometry(4, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#c8b8a0" }));
chao.receiveShadow = true;
cena.add(estante, chao);
cena.background = new THREE.Color("#ece7df");
renderer.shadowMap.enabled = true;
sol.castShadow = true;
camera.position.set(1.6, 1.6, 3.6);
controles.target.set(0, 0.85, 0);

let escolha;
function mudar(novidade) {
  escolha = corrigir({ ...escolha, ...novidade });
  desenhar(estante, escolha);
  history.replaceState(null, "", "?" + new URLSearchParams(escolha));
  console.log(madeiras[escolha.madeira].nome, "|", escolha.modulos, "módulos | fundo:", escolha.fundo, "| R$", preco(escolha));
}

const lido = Object.fromEntries(new URLSearchParams(location.search));
mudar({
  ...(lido.modulos && { modulos: Number(lido.modulos) }),
  ...(lido.prateleiras && { prateleiras: Number(lido.prateleiras) }),
  ...(lido.madeira && { madeira: lido.madeira }),
});

document.body.insertAdjacentHTML("beforeend", `
  <div style="position: absolute; top: 12px; left: 12px; display: flex; gap: 8px">
    <button data-madeira="nogueira">Nogueira</button>
    <button data-madeira="branca">Laca branca</button>
    <button data-modulos="3">Três módulos</button>
  </div>`);
document.body.addEventListener("click", ({ target }) => {
  if (target.dataset.madeira) mudar({ madeira: target.dataset.madeira });
  if (target.dataset.modulos) mudar({ modulos: Number(target.dataset.modulos) });
});
```

Dois cliques: nogueira, e depois três módulos.

```text console
Pinus | 2 módulos | fundo: false | R$ 591
Nogueira | 2 módulos | fundo: false | R$ 1038
Nogueira | 3 módulos | fundo: true | R$ 1700
```

O fundo entrou sozinho no terceiro módulo, porque a **regra** mandou. A cena não sabe por quê: só recebeu a escolha corrigida.

**O caminho de um clique**

```fluxo
Botão: muda um campo
corrigir: aplica as regras da fábrica
desenhar: refaz as tábuas
preco: mostra o valor
Endereço: guarda a escolha
```

## Peça modelada, em vez de medida

Quando o produto vem do Blender, a escolha mexe em nomes de peças: esconder `Braco_A`, mostrar `Braco_B`, trocar a cor do material `Tecido`. O glTF tem até um recurso para isso, as **variantes de material** (`KHR_materials_variants`), que guardam várias aparências em um arquivo só.

| Tipo de produto | Como desenhar |
| --- | --- |
| Medidas livres: estante, janela, caixa | Montado por código, como aqui |
| Peças que trocam: cadeira, bicicleta | Um modelo com todas, e `visible` |
| Só a cor muda: tênis, capa | Um modelo, e o material |
| Texto ou logo do cliente | [Canvas como textura](/conceitos/canvas-como-textura) |

## O preço na tela não é o preço da venda

Qualquer pessoa abre as ferramentas do navegador e muda o que a página mostra. O pedido deve levar **só a escolha**, e o servidor calcula de novo, com o mesmo `estante.js`. Se os dois discordarem, vale o do servidor.

> [!nao] A cor na tela não bate com o produto que chegou
>
> Monitor, tone mapping e luz da cena mudam a cor. Fotografe a amostra ao lado da tela, ajuste o material sob a luz que o site usa, e escreva o **nome** da cor junto da imagem.

> [!atencao] Comece com poucas opções
>
> Três madeiras e quatro tamanhos já são doze produtos. Cada opção nova multiplica o que precisa ser conferido, fotografado e fabricado. Acrescente quando os pedidos mostrarem que falta.
