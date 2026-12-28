> [!definicao]
>
> O **emulador** do Android é um celular inteiro imitado por programa. O **simulador** do iPhone roda o iOS usando o processador do próprio Mac. O **aparelho** é o que a pessoa tem na mão, com bateria, calor e sinal ruim.

> [!analogia] O simulador da autoescola
>
> Na cabine, você treina embreagem, seta e baliza sem gastar pneu. Dá para repetir a mesma curva dez vezes e até pedir chuva. Mas ninguém tira a carteira só ali: falta o sol no para-brisa, o buraco e a moto que surge do nada. A cabine serve para **treinar rápido**. A rua serve para **saber a verdade**.

```animacao
cabine-da-autoescola-rn
```

## Comparando

| | Emulador Android | Simulador iOS | Aparelho |
| --- | --- | --- | --- |
| Roda em | Windows, Linux, Mac | Só Mac | — |
| Vem com | Android Studio | Xcode | O seu bolso |
| Muitos tamanhos de tela | Sim | Sim | Só o que você tem |
| Fingir GPS e idioma | Sim | Sim | Com trabalho |
| Câmera | Uma cena falsa | Não | Sim |
| Bluetooth | Muito limitado | Não | Sim |
| Velocidade real | Não | Não | Sim |
| Toque real, com o polegar | Não | Não | Sim |

## Ligar o emulador do Android

Ele vem com o **Android Studio**, o editor oficial do Google. Na instalação padrão, ele traz o **Android SDK** (as ferramentas para montar aplicativos) e pede que você aceite as licenças do Google. Depois:

1. Abra o **Device Manager** e crie um aparelho virtual.
2. Diga ao terminal onde está o SDK. No Linux, por exemplo:

```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools
```

3. Com o aparelho virtual aberto, rode `npx expo start` e aperte **`a`**.

O emulador precisa da **virtualização** do processador, um recurso que deixa o computador rodar outro sistema quase sem perda. Se ele se arrasta, quase sempre é porque ela está desligada na BIOS, ou porque falta memória.

## Ligar o simulador do iPhone

Só em Mac, com o **Xcode** instalado. Aperte **`i`** no terminal do Expo, e ele abre sozinho. No Xcode 27, o aplicativo Simulator foi trocado pelo **Device Hub**, que faz o mesmo papel.

Sem Mac, há dois caminhos: um iPhone de verdade, ou um simulador alugado na nuvem.

## Ligar um Android no cabo

O **`adb`** é o programa que conversa com o Android pelo cabo USB. Nas configurações do celular, toque sete vezes em *Número da versão* para liberar as **Opções do desenvolvedor**, e ali ligue a **Depuração USB**.

```bash
adb devices
```

O aparelho deve aparecer na lista com a palavra `device`. Se disser `unauthorized`, olhe para o celular: há uma pergunta esperando na tela. O cabo também serve quando o wi-fi não deixa os dois se verem.

## Qual usar, e quando

**Em um dia comum**

```fluxo
Escrever a tela: emulador ou simulador, o que for mais rápido
Terminou a tela: aparelho de verdade
Antes de juntar a mudança: Android e iPhone
Antes de publicar: um Android barato, em modo de produção
```

> [!sim] Tenha um Android simples
>
> Com 3 ou 4 GB de memória e alguns anos de uso. Se a lista de produtos desliza bem nele, desliza em qualquer lugar.

> [!nao] Testar só no seu celular
>
> Quem desenvolve costuma ter um aparelho bom. Quem compra na Feirinha talvez não. O que é instantâneo no seu pode levar segundos no outro.

## O que só o aparelho mostra

- O **polegar** não alcança o botão do canto de cima.
- O texto cinza-claro **some** no sol.
- O teclado do fabricante é **mais alto** e cobre o campo.
- O aplicativo é **encerrado** quando a pessoa abre a câmera, porque faltou memória.
- A internet **cai no meio** do pedido.

> [!atencao] Um iPhone sem Mac
>
> O Expo Go abre o seu projeto em um iPhone a partir do Windows ou do Linux. Para instalar o **seu** aplicativo nele, com código nativo próprio, é preciso montá-lo na nuvem e ter a conta paga de desenvolvedor da Apple. Descubra isso antes de prometer a data.
