> [!definicao]
>
> A **identidade** é o conjunto que aparece fora do aplicativo: o **nome**, o **ícone** e a **splash**, a tela mostrada enquanto ele abre. Tudo isso mora no arquivo `app.json`. Quem desenha é o sistema do celular, e não o React Native.

> [!analogia] A capa do livro na estante
>
> Na livraria, ninguém lê a primeira página de longe. A pessoa vê a **capa**, do tamanho de um polegar, espremida entre outras cinquenta. O leitor de cada loja corta a foto da capa de um jeito: uma mostra quadrada, outra redonda. Se o título encostava na borda, some. E o código impresso no verso é um só para sempre: é por ele que a livraria sabe que a segunda edição é **do mesmo livro**.

```animacao
capa-rn
```

## O que vai em cada lugar

```json app.json
{
  "expo": {
    "name": "Feirinha",
    "slug": "feirinha",
    "version": "1.0.0",
    "icon": "./assets/images/icon.png",
    "userInterfaceStyle": "automatic",
    "ios": { "bundleIdentifier": "app.feirinha" },
    "android": {
      "package": "app.feirinha",
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/android-icon-foreground.png",
        "monochromeImage": "./assets/images/android-icon-monochrome.png",
        "backgroundColor": "#C2410C"
      }
    },
    "plugins": [
      "expo-router",
      ["expo-splash-screen", {
        "image": "./assets/images/splash-icon.png",
        "imageWidth": 160,
        "backgroundColor": "#FFF7ED",
        "dark": { "backgroundColor": "#1C1917" }
      }]
    ]
  }
}
```

| Campo | O que é |
| --- | --- |
| `name` | O nome embaixo do ícone. Curto: o celular corta com reticências |
| `slug` | O apelido do projeto na Expo. A pessoa nunca vê |
| `bundleIdentifier` e `package` | O **identificador**, no iPhone e no Android. É o código no verso do livro |
| `icon` | O ícone geral, em PNG |
| `adaptiveIcon` | As camadas do ícone no Android |

O identificador se escreve ao contrário de um endereço de site: primeiro o domínio, depois o nome. Depois do primeiro envio às lojas ele **não muda**. Outro identificador é outro aplicativo, com zero instalações e zero avaliações.

## O ícone do Android tem camadas

O Android guarda o **fundo** e a **frente** separados e recorta os dois juntos. O corte depende do fabricante: círculo, quadrado de cantos redondos, gota. Por isso o nome *adaptive icon*, ícone que se adapta.

A imagem da frente representa um quadrado de 108 unidades. Só o **círculo central de 66** nunca é cortado. Desenho fora dele pode perder um pedaço.

A camada **monocromática** é o mesmo desenho em uma cor só. O Android a usa quando a pessoa liga os ícones que combinam com o papel de parede.

No iPhone é o contrário: você entrega o quadrado inteiro, e o sistema arredonda os cantos. O fundo não pode ser transparente. Desde o iOS 18 há também as versões escura e colorida, em `ios.icon`, nos campos `light`, `dark` e `tinted`.

## Conferir antes de enviar

O ícone que vem no projeto modelo do Expo é transparente no fundo. Ele funciona no desenvolvimento, e o problema só aparece no fim. Este script olha ponto por ponto:

```js ferramentas/confere-icone.mjs
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const ler = (caminho) => PNG.sync.read(readFileSync(caminho));
const opacidade = (img, x, y) => img.data[(y * img.width + x) * 4 + 3];

function conferirIcone(caminho) {
  const img = ler(caminho);
  const avisos = [];
  if (img.width !== img.height || img.width < 1024) {
    avisos.push(`precisa ser quadrado com 1024, veio ${img.width} × ${img.height}`);
  }
  let furos = 0;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) if (opacidade(img, x, y) < 255) furos++;
  }
  if (furos) avisos.push(`${furos} pontos transparentes`);
  return avisos;
}

function conferirFrente(caminho) {
  const img = ler(caminho);
  const raio = (img.width * 66) / 108 / 2;
  let maior = 0;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (opacidade(img, x, y) > 16) {
        maior = Math.max(maior, Math.hypot(x - img.width / 2, y - img.height / 2));
      }
    }
  }
  return maior <= raio ? [] : [`o desenho vai até ${Math.round((maior / raio) * 100)}% do raio seguro`];
}

const [, , icone, frente] = process.argv;
const avisos = [
  ...conferirIcone(icone).map((aviso) => `ícone: ${aviso}`),
  ...conferirFrente(frente).map((aviso) => `frente: ${aviso}`),
];
console.log(avisos.length ? avisos.join('\n') : 'tudo certo');
process.exitCode = avisos.length ? 1 : 0;
```

Rodamos nas imagens do modelo:

```text Saída
ícone: 243731 pontos transparentes
```

A frente do modelo está dentro do círculo, então só o ícone reclamou.

## A tela de abertura

A **splash** aparece no instante do toque, antes de existir JavaScript. Ela só pode ser o que o sistema consegue desenhar sozinho: uma cor e uma imagem parada no centro. Texto comprido e propaganda não cabem ali.

O projeto nativo é gerado a partir do `app.json` pelo [prebuild](/conceitos/config-plugins-e-prebuild-no-react-native). Rodamos com o arquivo de cima e contamos o que saiu:

| Plataforma | O que o prebuild criou |
| --- | --- |
| Android | 20 imagens de ícone, 5 da splash e as cores clara e escura do fundo |
| iPhone | 1 ícone de 1024 pontos e a splash em 3 tamanhos |

A tela some quando a primeira tela fica pronta. Como segurá-la enquanto as fontes carregam, sem esconder uma abertura lenta, está em [tempo de abertura](/conceitos/tempo-de-abertura-no-react-native).

> [!sim] Teste no tamanho real
>
> Reduza o ícone para 48 pontos e olhe no meio de outros. Letra fina e desenho com detalhes viram mancha. Uma forma e duas cores costumam bastar.

> [!nao] Conferir a splash no aplicativo de desenvolvimento
>
> O Expo Go e o [development build](/conceitos/expo-go-e-development-build) têm a tela de abertura deles. A documentação da Expo manda conferir em um pacote de teste ou de produção.

> [!atencao] Mudou o ícone, precisa de pacote novo
>
> Nome, ícone e splash ficam na parte nativa. Uma [atualização pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update) não troca nenhum deles.
