> [!definicao]
>
> O **tamanho do aplicativo** tem três medidas: a do **arquivo que você envia**, a do que a pessoa **baixa** e a do que fica **instalado**. A que faz alguém desistir é a segunda. A que faz alguém apagar é a terceira.

> [!analogia] O móvel com as peças certas
>
> A fábrica tem parafusos para parede de tijolo, de gesso e de madeira. O cliente mora em casa de tijolo. Mandar os três tipos deixa a caixa pesada e a conferência confusa. A boa loja pergunta **qual é a sua parede** e separa só as peças dela. O móvel é o mesmo; a caixa é outra.

```animacao
pecas-certas-rn
```

## O que vai dentro

| Parte | O que é | Quem controla |
| --- | --- | --- |
| Código nativo | React Native, Hermes, módulos | As bibliotecas que você instala |
| Pacote JavaScript | O arquivo `.hbc` | Você, em [analisar o pacote](/conceitos/analisar-o-pacote-javascript-no-react-native) |
| Ativos | Imagens, fontes, sons, vídeos | Você |

O código nativo vem em uma cópia por tipo de processador. Um APK com tudo dentro leva quatro; o celular usa **uma**.

## Android: publique em bundle

O **App Bundle**, arquivo `.aab`, é enviado inteiro à loja. O Google Play monta, para cada aparelho, um APK só com o processador, a densidade de tela e o idioma certos. O EAS Build já gera `.aab` no perfil de produção, em [builds com EAS Build](/conceitos/builds-com-eas-build).

Já o APK único, que você manda para testes, carrega tudo. Não se assuste com o tamanho dele, e não o use como medida.

Os limites do Google Play, na página de ajuda de dezembro de 2026: 500 MB no módulo base e 4 GB na soma dos módulos com os pacotes que vêm na instalação. Muito antes disso, com mais de **200 MB**, quem está na rede móvel vê um aviso sobre o tamanho.

## iPhone

A App Store faz o mesmo tipo de corte por modelo. A Apple avisa que o arquivo `.ipa` enviado **não serve** para medir. O tamanho verdadeiro aparece no App Store Connect, por modelo de aparelho.

## Cortar os ativos

É onde costuma haver mais ganho com menos risco.

- **Ícones.** Importe a família pelo caminho dela. No nosso teste, isso tirou **3,7 MB** de fontes que ninguém usava.
- **Fontes.** Cada peso é um arquivo. Regular e negrito bastam para quase tudo.
- **Fotos.** Catálogo vem da rede, no [tamanho certo](/conceitos/imagens-no-tamanho-certo-no-react-native). No aplicativo, só o que precisa aparecer sem conexão.
- **Vídeo de boas-vindas.** Quase sempre pode ser uma imagem, ou vir da rede.

Um arquivo pequeno mostra o que está pesando na pasta exportada:

```js scripts/maiores-ativos.mjs
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pasta = process.argv[2] ?? 'dist/assets';

const arquivos = readdirSync(pasta, { recursive: true })
  .map((nome) => join(pasta, nome))
  .filter((caminho) => statSync(caminho).isFile())
  .map((caminho) => ({ caminho, kb: Math.round(statSync(caminho).size / 1024) }))
  .sort((a, b) => b.kb - a.kb);

for (const { caminho, kb } of arquivos.slice(0, 10)) console.log(`${kb} KB  ${caminho}`);
```

```bash
npx expo export --platform android
node scripts/maiores-ativos.mjs
```

Os arquivos saem com o nome trocado por um código. O `dist/metadata.json` ajuda a ligar um ao outro, e o tamanho já costuma denunciar quem é.

## Cortar o código nativo

O **R8** remove código Java e Kotlin que ninguém chama. No Expo, é um plugin:

```json app.json (trecho)
{
  "expo": {
    "plugins": [
      [
        "expo-build-properties",
        {
          "android": {
            "enableMinifyInReleaseBuilds": true,
            "enableShrinkResourcesInReleaseBuilds": true
          }
        }
      ]
    ]
  }
}
```

O segundo ajuste, que tira recursos sem uso, só funciona junto com o primeiro.

A partir de **fevereiro de 2027**, o Google Play cobra isso de aplicativos com mais de 10 MB de código Java e Kotlin: sem otimização, eles podem perder destaque na loja.

O risco: o R8 pode apagar algo que uma biblioteca chama **pelo nome**, e o aplicativo cai ao abrir a tela. Isso só aparece em produção. Ligue no começo do projeto, e não na semana de publicar.

E o corte mais certo de todos: **desinstalar** a biblioteca que ninguém usa. O código nativo dela entra no aplicativo mesmo sem nenhum `import`.

## Não troque abertura por tamanho sem medir

Existe a opção `enableBundleCompression`, que comprime o pacote JavaScript dentro do APK. O arquivo diminui, mas o celular precisa descomprimir ao abrir. A própria documentação avisa que a abertura pode ficar mais lenta. Ela vem desligada por esse motivo.

Não geramos APK nem IPA neste estudo, porque isso pede as ferramentas do Android e um Mac. Os números de fontes e do pacote JavaScript são medidos; os do código nativo, você vai ver no seu projeto.

> [!sim] Olhe por aparelho
>
> No Play Console e no App Store Connect, veja o tamanho do **download** no modelo mais usado pelo seu público. Anote a cada versão.

> [!atencao] O instalado cresce sozinho
>
> Fotos em cache, banco local e arquivos temporários aumentam com o uso. A pessoa abre a lista de armazenamento e apaga o maior. Limite o [cache](/conceitos/cache-de-imagens-no-react-native) e apague o que você mesmo criou.
