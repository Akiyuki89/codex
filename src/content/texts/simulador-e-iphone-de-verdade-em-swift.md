> [!definicao]
>
> O **simulador** é uma janela no Mac que se comporta como um iPhone. O **aparelho de verdade** é o que está no seu bolso. Você vai usar os dois: um para a rapidez, outro para a verdade.

> [!analogia] O manequim e a pessoa
>
> A costureira prova a roupa no **manequim**. Ele não reclama, não se mexe e está sempre ali. Ajustar a barra nele é rápido. Só que o manequim não senta, não sua e não levanta o braço. Antes de entregar, a roupa precisa ir **no corpo de alguém**.

```animacao
manequim-e-pessoa-sw
```

## O simulador

No topo do Xcode, escolha um iPhone na lista de destinos e aperte o botão de rodar (`⌘R`). O **Device Hub** abre uma janela com o aparelho e o seu aplicativo dentro.

O Device Hub chegou no Xcode 27 e ocupou o lugar do antigo programa Simulator. Ele cuida dos aparelhos simulados **e** dos de verdade. Se um tutorial mandar abrir o Simulator, é dele que se trata.

O mouse vira dedo:

| No iPhone | No Mac |
| --- | --- |
| Tocar | Clicar |
| Segurar | Clicar e segurar |
| Rolar | Rolar no trackpad ou no mouse |
| Girar o aparelho | Botão de girar embaixo da moldura |
| Voltar à tela inicial | **Controls > Home** |

No inspetor da direita, com a janela expandida, dá para trocar o tema claro e escuro e o **tamanho do texto**. O **modo de redimensionar** estica a tela para qualquer medida, e mostra na hora se o seu layout aguenta um aparelho maior.

## O que o simulador esconde

| Assunto | No simulador | No aparelho |
| --- | --- | --- |
| Velocidade | A do Mac | A do iPhone |
| Memória | A do Mac, enorme | Pouca: o sistema fecha quem abusa |
| Câmera e sensores | Limitados ou ausentes | De verdade |
| Vibração | Não há | Há |
| Rede | A do Mac, estável | Elevador, metrô, sinal fraco |
| Mão | Ponteiro fino | Polegar largo, tela no sol |

A própria Apple avisa que o simulador **não reproduz o desempenho** nem todos os recursos do aparelho. A lista desliza lisa no Mac e engasga no iPhone de quatro anos atrás.

O código pode perguntar onde está, para oferecer um caminho alternativo:

```swift Fotos.swift
#if targetEnvironment(simulator)
let fonteDaFoto = "imagem de exemplo"
#else
let fonteDaFoto = "câmera"
#endif
```

`#if` é decidido **na compilação**: o trecho que não vale nem entra no programa.

## No seu iPhone, passo a passo

1. **Entre com a sua conta** em **Xcode > Settings > Apple Accounts**. A conta comum serve.
2. **Escolha o time.** No projeto, aba **Signing & Capabilities**, clique em **Set Up Signing**, escolha o seu time e um bundle identifier só seu.
3. **Conecte.** Use o cabo e toque em **Confiar** no iPhone. A partir do iOS 27, dá para parear sem fio, pelo botão **+** do Device Hub.
4. **Ligue o Modo de Desenvolvedor.** No iPhone, em **Ajustes > Privacidade e Segurança**. O aparelho reinicia e pede confirmação. Essa opção **só aparece** depois que o pareamento com o Mac começou.
5. **Rode.** Escolha o seu iPhone na lista de destinos e aperte `⌘R`.

O nome do passo 2 é **assinatura**: o Xcode põe no aplicativo uma marca que diz quem o fez. Sem ela, o iPhone não instala. O assunto inteiro está em [certificados e perfis](/conceitos/certificados-e-perfis-em-swift).

## Não rodou?

| O que acontece | O que olhar |
| --- | --- |
| O iPhone não aparece na lista | Cabo, tela desbloqueada, e se você tocou em Confiar |
| Não acho o Modo de Desenvolvedor | Comece o pareamento no Mac e volte aos Ajustes |
| O identificador não está disponível | Alguém já usa esse nome. Troque o bundle identifier |
| Funcionou ontem, hoje não abre | A instalação gratuita dura sete dias. Rode de novo pelo Xcode |

> [!sim] Um aparelho de verdade por semana, no mínimo
>
> Não precisa ser novo. Um iPhone velho, com a versão mais antiga de iOS que você aceita, mostra mais problemas do que três novos.

> [!atencao] Simulador de outra época
>
> O Xcode 27 simula do iOS 17 em diante, e o seu aplicativo pode aceitar desde o iOS 15. Existe, então, uma faixa que você **não consegue** ver no Mac. Ou você arranja um aparelho antigo, ou sobe a versão mínima. Prometer apoio ao que ninguém testou é a pior das três saídas.
