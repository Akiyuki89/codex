> [!definicao]
>
> Texturas **livres** são imagens que o autor liberou para qualquer uso. A licença mais aberta é a **CC0**: domínio público, sem pagamento, sem pedido e sem a obrigação de dar crédito.

> [!analogia] O brechó com etiqueta
>
> A roupa é linda e está na vitrine. Antes de levar, você vira a **etiqueta**: pode lavar? tem defeito? é para venda? Uma imagem na internet também tem etiqueta, chamada licença. A que não tem etiqueta não está à venda.

```animacao
brecho-com-etiqueta-threejs
```

## Por onde começar

| Lugar | O que tem | Licença |
| --- | --- | --- |
| Poly Haven | Texturas, HDRIs e modelos | CC0 |
| ambientCG | Milhares de materiais e HDRIs | CC0 |
| 3D Textures | Materiais estilizados e realistas | CC0 |
| Share Textures | Materiais para arquitetura | CC0 com termos extras: leia antes |

As licenças da tabela foram conferidas em dezembro de 2026. Leia a página de licença de novo antes de um projeto comercial: sites mudam.

## O que baixar

Um material vem em vários arquivos. O nome muda de um site para outro:

| Nome no arquivo | Vai em |
| --- | --- |
| `diff`, `Color`, `Albedo`, `BaseColor` | `map` |
| `nor_gl`, `NormalGL` | `normalMap` |
| `rough`, `Roughness` | `roughnessMap` |
| `metal`, `Metalness` | `metalnessMap` |
| `ao`, `AmbientOcclusion` | `aoMap` |
| `disp`, `Displacement`, `Height` | `displacementMap` |
| `arm` | `aoMap`, `roughnessMap` e `metalnessMap` |

Deixe de lado o `nor_dx` e o `NormalDX`: são do DirectX, e o relevo sai invertido. Madeira, tecido e pedra não têm arquivo de metal; não falta nada.

## Tamanho e formato

Os sites oferecem 1K, 2K, 4K e 8K, que são 1024, 2048, 4096 e 8192 pixels de lado. Veja o que cada um faz com a memória da placa:

```js tamanhos.js
for (const lado of [1024, 2048, 4096, 8192]) {
  const mb = (lado * lado * 4 * 4) / 3 / 1024 ** 2; // 4 bytes por pixel, mais os mipmaps
  console.log(String(lado).padStart(5), "|", mb.toFixed(0).padStart(4), "MB por imagem |",
    (mb * 4).toFixed(0).padStart(5), "MB com 4 mapas");
}
```

```bash
node tamanhos.js
```

```text saída
 1024 |    5 MB por imagem |    21 MB com 4 mapas
 2048 |   21 MB por imagem |    85 MB com 4 mapas
 4096 |   85 MB por imagem |   341 MB com 4 mapas
 8192 |  341 MB por imagem |  1365 MB com 4 mapas
```

Um único material em 8K passa de 1 GB na placa e fecha a aba de um celular. Para a web, **1K** resolve quase tudo, porque a imagem se repete. Use 2K na peça principal.

Prefira JPG ao PNG para foto. O EXR é para produção de filme e pesa muito mais.

## Montar o material

Uma função evita repetir o trabalho em cada superfície:

```js material.js
import * as THREE from "three";

const carregador = new THREE.TextureLoader();

export async function material(pasta, repetir = 1) {
  const pegar = (nome) => carregador.loadAsync(`/${pasta}/${nome}.jpg`);
  const [cor, normal, arm] = await Promise.all(["cor", "normal", "arm"].map(pegar));
  cor.colorSpace = THREE.SRGBColorSpace;
  for (const t of [cor, normal, arm]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.setScalar(repetir);
  }
  return new THREE.MeshStandardMaterial({
    map: cor,
    normalMap: normal,
    aoMap: arm,
    roughnessMap: arm,
    metalnessMap: arm,
    metalness: 1,
  });
}
```

E o uso:

```js cena.js
import * as THREE from "three";
import { cena } from "./palco.js";
import { material } from "./material.js";

const bola = new THREE.Mesh(new THREE.SphereGeometry(1.2, 64, 32), await material("tijolo", 2));
cena.add(bola);
```

Aparece uma esfera de tijolos com relevo. Trocar de material passa a ser trocar o nome da pasta.

## As licenças mais comuns

```ramos
O que a etiqueta diz?
CC0 ou domínio público -> use à vontade
CC BY -> use e escreva o crédito onde o site pedir
CC BY-NC -> não serve para trabalho pago
Sem licença escrita -> não use
```

O crédito da CC BY costuma pedir o nome da obra, o autor, a origem e a licença. Uma página "Créditos" no site resolve.

> [!nao] Salvar imagem do buscador
>
> A pesquisa mostra a foto, e não a permissão. O dono pode cobrar pelo uso, mesmo que o seu projeto não dê dinheiro. Pesquise dentro das bibliotecas livres.

> [!atencao] Agradeça mesmo sem precisar
>
> A CC0 não obriga, mas esses projetos vivem de doação e de divulgação. Guarde em um arquivo `CREDITOS.txt` de onde veio cada textura: daqui a um ano, é você quem vai procurar.
