> [!definicao]
>
> O Safari do iPhone **não** abre sessões de WebXR. No lugar, a Apple oferece o **Quick Look**: um visualizador do próprio sistema, que recebe um arquivo **`.usdz`** e o mostra na sala, em tamanho real. Para o seu site, isso é um **link**. O resto acontece fora da página.

> [!analogia] O encaminhamento médico
>
> O posto faz a consulta, e não faz o exame. O médico escreve o pedido, e você leva o papel ao laboratório. Lá, outra equipe assume, com os aparelhos dela. O posto não controla mais nada: só pode mandar um **pedido bem preenchido**. O `.usdz` é esse papel.

```animacao
encaminhamento-medico-threejs
```

## O link

```html no Vite
<a rel="ar" href="/poltrona.usdz">
  <img src="/poltrona.webp" alt="Poltrona azul. Toque para ver na sua sala">
</a>
```

O `rel="ar"` avisa o Safari para abrir no visualizador, sem trocar de página. A imagem dentro do link faz parte da receita: sem ela, o iPhone trata como arquivo comum.

O servidor precisa entregar o arquivo com o tipo `model/vnd.usdz+zip`.

Depois do `#`, algumas opções vão junto, segundo a documentação da Apple:

| No endereço | Efeito |
| --- | --- |
| `poltrona.usdz#allowsContentScaling=0` | Não deixa mudar o tamanho |
| `poltrona.usdz#canonicalWebPageURL=https://exemplo.com.br/poltrona` | O que é enviado ao compartilhar |

## Criar o arquivo no navegador

O Three.js tem um exportador. Ele transforma o que está na cena em um `.usdz`, na hora:

```js exportar.js
import { USDZExporter } from "three/addons/exporters/USDZExporter.js";

export async function criarUsdz(objeto) {
  objeto.updateMatrixWorld(true);
  const bytes = await new USDZExporter().parseAsync(objeto, { quickLookCompatible: true });
  return new Blob([bytes], { type: "model/vnd.usdz+zip" });
}
```

A prova exporta uma luminária, e abre o arquivo de volta com o `USDLoader`, para conferir:

```js cena.js
import * as THREE from "three";
import { USDLoader } from "three/addons/loaders/USDLoader.js";
import { criarUsdz } from "./exportar.js";
import { cena, camera, controles } from "./palco.js";

const metal = new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 0.6, roughness: 0.35 });
const tecido = new THREE.MeshStandardMaterial({ color: "#f3e3c3", roughness: 0.9 });
const luminaria = new THREE.Group();
const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 32), metal);
const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 12), metal);
const cupula = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.28, 32), tecido);
pe.position.y = 0.02;
haste.position.y = 0.72;
cupula.position.y = 1.5;
luminaria.add(pe, haste, cupula);

const arquivo = await criarUsdz(luminaria);
console.log("arquivo:", arquivo.type, "|", Math.round(arquivo.size / 1024), "kB");

const copia = await new USDLoader().loadAsync(URL.createObjectURL(arquivo));
let malhas = 0;
copia.traverse((objeto) => { if (objeto.isMesh) malhas++; });
const medida = new THREE.Box3().setFromObject(copia).getSize(new THREE.Vector3());
console.log("malhas de volta:", malhas, "| altura:", medida.y.toFixed(2), "m");

luminaria.position.x = -0.4;
copia.position.x = 0.4;
cena.add(luminaria, copia);
camera.position.set(0, 1.2, 3);
controles.target.set(0, 0.8, 0);
```

À esquerda, a original. À direita, a que foi e voltou:

```text console
arquivo: model/vnd.usdz+zip | 51 kB
malhas de volta: 3 | altura: 1.64 m
```

Uma unidade do Three.js vira um metro no arquivo. A luminária de 1,64 vai aparecer com um metro e sessenta e quatro na sala da pessoa.

## O que vai e o que fica

| Vai no arquivo | Fica para trás |
| --- | --- |
| Malhas e posições | Luzes e fundo |
| `MeshStandardMaterial` e `MeshPhysicalMaterial` | Shader próprio e TSL |
| Cor, normal, metal, rugosidade | Efeitos de tela e material de dois lados |
| Animação, se vier pronta de outro programa | `useFrame`, laço, cliques |

Se o material da cena é especial, faça uma versão comum dele só para a exportação.

## Os dois mundos em um botão

```js ver-na-sala.js
export async function verNaSala({ comWebXR, linkUsdz }) {
  if (await navigator.xr?.isSessionSupported("immersive-ar").catch(() => false)) return comWebXR();
  const link = document.createElement("a");
  if (link.relList.supports("ar")) {
    link.rel = "ar";
    link.href = linkUsdz;
    link.append(document.createElement("img"));
    return link.click();
  }
  return "sem AR neste aparelho";
}
```

O `relList.supports("ar")` é a pergunta certa para o iPhone. Ela não depende de adivinhar o nome do navegador, que muda e engana.

O [model-viewer](/conceitos/model-viewer) faz essa escolha por você: usa a WebXR ou o aplicativo do Google no Android, e cria o `.usdz` sozinho no iPhone.

## O que foi conferido

A exportação e a leitura de volta rodaram no navegador. A abertura no visualizador do iPhone vem da documentação da Apple, e **não** foi testada aqui: ela só acontece no aparelho.

> [!nao] O modelo abre todo branco, ou nem abre
>
> As texturas são grandes demais, ou de um tipo que o formato não aceita. Passe `maxTextureSize: 1024` nas opções do exportador, e use PNG ou JPEG, e não KTX2.

> [!atencao] Prepare o arquivo antes
>
> Exportar no celular da pessoa gasta memória e segundos. Para produto de catálogo, gere o `.usdz` uma vez, publique junto do `.glb`, e deixe o link pronto na página.
