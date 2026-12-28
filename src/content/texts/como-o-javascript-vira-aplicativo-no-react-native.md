> [!definicao]
>
> Um aplicativo React Native é um **programa nativo** que carrega o seu JavaScript na bagagem. Quando abre, ele liga um **motor** (o programa que executa JavaScript), entrega a bagagem a ele e desenha na tela o que o motor pedir.

> [!analogia] O circo que viaja no caminhão
>
> O circo se prepara no galpão: cada número é ensaiado, os figurinos são dobrados, e tudo entra em **um caminhão só**. Na cidade nova, a equipe do local já montou a lona e as luzes. O caminhão chega, os artistas saem na ordem, e o espetáculo começa. O galpão é o seu computador. O caminhão é o **pacote**. A lona é a parte nativa.

```animacao
circo-no-caminhao-rn
```

## O caminho inteiro

**Do seu editor à tela**

```fluxo
Você escreve telas em .tsx
O Metro junta tudo em um pacote
O Hermes compila o pacote em bytecode
O aplicativo nativo leva o bytecode dentro dele
A pessoa abre, e o motor executa
O React calcula a tela
O sistema cria as peças
```

## 1. Juntar

O celular não entende TypeScript nem JSX, e um projeto pequeno já tem mais de mil arquivos, contando as bibliotecas. O [Metro](/conceitos/metro-o-empacotador-no-react-native) segue os `import`, traduz cada arquivo para JavaScript comum e escreve **um arquivo só**, o *bundle*.

## 2. Compilar

Ler texto e entender o que ele manda fazer custa tempo, e esse tempo sairia da abertura do aplicativo. Então o compilador do [Hermes](/conceitos/hermes-no-react-native) faz isso **antes**, no seu computador. O resultado é o **bytecode**: instruções curtas, já digeridas, que o motor executa direto.

Dá para ver os dois passos sem celular nenhum. Este comando gera a parte de JavaScript de um aplicativo Android:

```bash
npx expo export --platform android
```

No projeto que o Expo cria, antes de qualquer mudança, o fim da saída é este:

```text Saída (trecho)
› android bundles (1):
_expo/static/js/android/entry-e6a87b4eb9eb7634f5707526c6beffd3.hbc (3.9MB)

› Files (1):
metadata.json (2.7KB)
```

O final `.hbc` quer dizer *Hermes bytecode*. O nome comprido é uma impressão digital do conteúdo: mudou o código, mudou o nome.

## 3. Embrulhar

O pacote entra em um aplicativo nativo de verdade, montado pelas ferramentas de cada sistema:

| Sistema | Arquivo final | Quem monta |
| --- | --- | --- |
| Android | `.apk` para instalar direto, `.aab` para a loja | Gradle |
| iPhone | `.ipa` | Xcode, só em Mac |

Lá dentro vão o bytecode, as imagens, o motor Hermes e o código nativo das bibliotecas, como o da câmera. Sem Mac, um [serviço na nuvem](/conceitos/builds-com-eas-build) monta a versão de iPhone para você.

## 4. Abrir

A pessoa toca no ícone. O sistema liga a parte nativa, que mostra a **splash** (a tela com o logotipo). Ela acorda o Hermes, que executa o seu código. O React monta a **árvore**: uma caixa, dentro dela um texto, dentro dela um botão. O [Fabric](/conceitos/fabric-no-react-native), a parte do React Native que cuida do desenho, calcula onde cada coisa fica e pede ao sistema as peças.

Dali em diante há pelo menos duas filas de trabalho, as **threads**:

- A **do JavaScript** decide: soma a sacola, filtra a lista, responde ao toque.
- A **principal**, do sistema, desenha e percebe o dedo.

Quando a primeira fica ocupada demais, a tela continua lá, mas para de responder. Guarde isso: metade dos problemas de [performance](/conceitos/as-threads-do-aplicativo-no-react-native) nasce aí.

## Enquanto você desenvolve

O caminhão não viaja. O aplicativo instalado no seu celular busca o pacote **no seu computador, pela rede**, a cada abertura. Por isso uma mudança aparece em um instante, e por isso o celular e o computador precisam se enxergar.

| | Desenvolvendo | Publicado |
| --- | --- | --- |
| O pacote vem | Do Metro, pela rede | De dentro do aplicativo |
| Formato | JavaScript legível | Bytecode compactado |
| Avisos e menu | Ligados | Desligados |
| Velocidade | Menor | A real |

> [!nao] Medir velocidade desenvolvendo
>
> O modo de desenvolvimento faz checagens extras o tempo todo e é bem mais lento. Meça sempre em [modo de produção](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native).

> [!atencao] Dois tipos de mudança
>
> Mexeu só em JavaScript? O aplicativo instalado serve, e dá até para entregar a mudança [pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update), sem passar pela loja. Instalou uma biblioteca com **código nativo**, como a da câmera? A lona mudou: é preciso montar e instalar o aplicativo de novo.
