> [!definicao]
>
> O **Xcode** é o programa gratuito da Apple para criar aplicativos. Ele reúne o editor de código, o compilador, os aparelhos simulados, as ferramentas de medir e o envio para a loja. Só existe **para Mac**.

> [!analogia] O ateliê de costura
>
> Para pregar um botão, basta linha e agulha. Para fazer um vestido e vendê-lo, você quer um **ateliê**: mesa de corte, máquina, manequim, espelho e etiqueta. Dá para aprender o ponto em casa, com quase nada. Mas a peça que vai para a vitrine **sai do ateliê**.

```animacao
atelie-de-costura-sw
```

## O que você precisa, por objetivo

| Você quer | Precisa de | Custa |
| --- | --- | --- |
| Aprender a linguagem | Qualquer computador, com [Swift no Linux ou no Windows](/conceitos/swift-fora-do-mac) | Nada |
| Aprender e fazer telas pequenas | Um iPad ou um Mac, com o [Swift Playground](/conceitos/swift-playgrounds) | Nada, além do aparelho |
| Fazer um aplicativo completo | Um **Mac** com o **Xcode** | Nada, além do Mac |
| Usar no seu próprio iPhone | Mac, Xcode e a sua conta Apple comum | Nada |
| Publicar na App Store | Tudo isso e o **Apple Developer Program** | 99 dólares por ano, ou o valor em moeda local |

Ou seja: dá para estudar por meses sem gastar com assinatura.

## Qual Mac

O **Xcode 27** só instala em Mac com **processador da Apple** (as linhas M), com o **macOS Tahoe 26.6** ou mais novo. Mac com processador Intel ficou de fora a partir dessa versão.

Se o seu é Intel, o Xcode 26 ainda funciona nele. Serve bem para aprender. Só saiba que a App Store exige, de tempos em tempos, que os envios sejam feitos com um Xcode recente.

Reserve **bastante espaço em disco**. Além do Xcode, cada versão de iPhone simulado é um sistema inteiro, com vários gigabytes.

## Instalar

1. Abra a **App Store** no Mac, procure por Xcode e instale.
2. Abra o Xcode. Ele pergunta para quais plataformas você quer trabalhar. Marque **iOS** e deixe o resto para depois.
3. Espere baixar o suporte ao iOS, que inclui os aparelhos simulados.

Faltou uma plataforma? Ela pode ser baixada depois em **Xcode > Settings > Components**, no botão **Get**. É ali também que você apaga versões velhas para liberar espaço.

Confira no Terminal, o programa de comandos do Mac:

```bash
xcodebuild -version
swift --version
```

## As partes da janela

```ramos
Janela do Xcode
Esquerda -> navegador: arquivos, busca, erros e testes
Centro -> editor: onde você escreve
Direita do editor -> canvas: a prévia da tela, ao vivo
Embaixo -> área de depuração: o que o programa escreve e o valor das variáveis
Canto direito -> inspetor: detalhes do item escolhido
Topo -> botão de rodar, botão de parar e a escolha do aparelho
```

Três atalhos bastam no começo: `⌘R` roda, `⌘.` para, `⌘B` só compila.

## Conta gratuita e conta paga

Com a sua conta Apple comum, o Xcode cria um **time pessoal** (*personal team*). Ele deixa instalar o aplicativo no **seu** aparelho, com limites: até três aplicativos por aparelho, até três aparelhos, e tudo vence em **sete dias**. Venceu, você conecta e instala de novo.

A conta paga tira esses limites, libera recursos como avisos enviados por servidor e dá acesso ao [TestFlight](/conceitos/testflight-em-swift) e à loja.

> [!sim] Assine só quando for publicar
>
> Aprenda, monte e teste no seu aparelho com a conta gratuita. A assinatura começa a contar no dia em que você paga.

> [!nao] Não instale macOS em um PC comum para isso
>
> Além de quebrar a cada atualização, o contrato do sistema só permite usá-lo em computador da Apple. Sem Mac, o caminho são máquinas alugadas na nuvem, ou começar pela linguagem.

> [!atencao] Dois Xcodes no mesmo Mac
>
> Empresas costumam manter a versão estável e a de testes lado a lado. O comando `xcode-select -p` mostra qual delas o Terminal usa. Metade dos casos de “compila no Xcode e falha no terminal” é o Terminal apontando para a outra.
