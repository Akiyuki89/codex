> [!definicao]
>
> O **perfil nativo** é uma gravação do aparelho inteiro: todas as threads do aplicativo, o desenho da tela e o sistema. É feito com as ferramentas de cada plataforma, o **Android Studio** e o **Instruments**, da Apple.

> [!analogia] O carro erguido na oficina
>
> O painel do carro avisa que algo vai mal, e às vezes basta. Quando não basta, o mecânico **ergue o carro** e olha por baixo. Lá estão peças que o motorista nunca vê. Ninguém ergue o carro para trocar o rádio. E ninguém acha vazamento de óleo olhando o painel.

```animacao
oficina-rn
```

## Quando ir até aqui

```ramos
Por onde começar
A tela engasga
├── Uma função sua aparece larga no DevTools: fique lá
├── O DevTools está calmo, e a tela não: perfil nativo
├── Só engasga em um modelo de aparelho: perfil nativo
└── O problema está no seu módulo nativo: perfil nativo
```

## No Android

Você precisa da pasta `android`, do Android Studio e de um aparelho no cabo. Em um projeto Expo, a pasta nasce com `npx expo prebuild`.

1. Abra a pasta `android` no Android Studio.
2. Rode o projeto como **profileable**: um modo próximo da produção, que aceita ser medido.
3. No painel Profiler, escolha a tarefa **Capture System Activities**.
4. Faça o gesto que engasga e pare a gravação.

Tutoriais antigos mandam usar o comando `systrace`. Ele foi **retirado** das ferramentas do Android. A gravação exportada pelo Android Studio também abre no [Perfetto](https://perfetto.dev/), no navegador.

## Ler a gravação

A tela mostra uma faixa por thread. Estas interessam:

| Faixa | Quem é | O que faz |
| --- | --- | --- |
| Nome do pacote ou `UI Thread` | Thread da tela | Mede, posiciona, desenha |
| `mqt_js` | Thread do JavaScript | O seu código |
| `mqt_native_modules` | Módulos nativos | Chamadas a módulos |
| `RenderThread` | Desenho | Manda o desenho ao processador gráfico |

Ligue o destaque do **VSync**: ele pinta listras de 16 ms. Uma faixa colorida que atravessa a listra é um quadro perdido.

```ramos
Quem atravessou a listra?
Quadro perdido
├── mqt_js: é JavaScript. Volte ao DevTools
├── UI Thread: visões demais sendo criadas ou medidas
└── RenderThread, em DrawFrame: desenho pesado. Sombra, transparência, imagem grande
```

Os nomes das faixas vêm da documentação atual do React Native. Eles podem mudar entre versões, então confie também no que está escrito **dentro** de cada barra.

## No iOS

É preciso um Mac com Xcode. No Xcode, use **Product › Profile**, que abre o Instruments. Confira no esquema se a configuração do Profile é `Release`. Depois escolha um modelo:

| Modelo | Responde |
| --- | --- |
| Animation Hitches | Que quadro atrasou, e em que etapa |
| Time Profiler | Que função usou o processador |
| App Launch | O que aconteceu na abertura |
| Allocations | Quem está guardando memória |

A Apple usa duas palavras. **Hang** é a demora em responder a um toque. **Hitch** é o tranco no movimento. Ela recomenda resolver os hangs primeiro: são mais fáceis de entender, e costumam ser a causa dos outros.

## O que costuma aparecer

| Achado | Conserto comum |
| --- | --- |
| Muitas visões criadas durante a rolagem | Lista que reaproveita, em [FlashList](/conceitos/flashlist-no-react-native) |
| Imagem enorme sendo aberta | [Imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-no-react-native) |
| Bloco complexo animado inteiro | `renderToHardwareTextureAndroid` durante o movimento |
| Leitura de arquivo na thread da tela | Mudar para outra thread, no módulo nativo |

A opção `renderToHardwareTextureAndroid` guarda o bloco como uma figura pronta e move a figura. Ela gasta memória gráfica: ligue durante a animação e desligue no fim.

## Não testamos aqui

Este artigo vem da documentação do React Native, do Android e da Apple. Não tivemos aparelho, Android Studio nem Mac para gravar um perfil. Por isso não há números nem telas nossas nele.

> [!sim] Compare com o que funciona
>
> Grave também uma tela que rola lisa, no mesmo aparelho. Lado a lado, a diferença salta aos olhos. Sozinha, uma gravação cheia de barras assusta sem ensinar.

> [!atencao] Aparelho de verdade
>
> O simulador e o emulador usam o processador e a placa de vídeo do computador. O perfil deles mostra o **seu computador**. Para engasgo, só vale o celular.
