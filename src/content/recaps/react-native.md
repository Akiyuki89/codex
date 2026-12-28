## o-que-e-o-react-native
- O React Native usa React e TypeScript para fazer aplicativos de Android e iPhone.
- Cada peça que você escreve vira uma peça de verdade do sistema do celular.
- Não é um site dentro de um aplicativo: não há HTML nem página.
- O Expo é a caixa de ferramentas recomendada para criar, testar e publicar.
- Esta trilha usa Expo SDK 58, React Native 0.88 e React 19.3.

## react-native-e-react-na-web
- Componentes, props, estado e hooks funcionam igual nos dois.
- No lugar de div, p e button, entram View, Text e Pressable.
- O estilo é um objeto de JavaScript, sem cascata e sem seletores.
- Não há document, window do navegador nem CORS.
- A tela não rola sozinha: quem rola é um componente.

## como-o-javascript-vira-aplicativo-no-react-native
- O Metro junta todos os arquivos em um só pacote de JavaScript.
- O Hermes transforma esse pacote em bytecode, que o celular lê mais depressa.
- O bytecode viaja dentro do aplicativo, ao lado do código nativo.
- Durante o desenvolvimento, o pacote vem do seu computador pela rede.
- O JavaScript decide a tela, e o sistema a desenha.

## react-native-flutter-ou-nativo
- Nativo é escrever um aplicativo para cada sistema, na linguagem dele.
- O React Native usa as peças do sistema, comandadas por React.
- O Flutter desenha cada ponto da tela por conta própria, com Dart.
- O time que você tem pesa mais do que qualquer comparação de velocidade.

## quando-nao-usar-react-native
- Jogos, edição de vídeo e áudio ao vivo pedem ferramentas próprias.
- Se o público só precisa ler, um site bem feito resolve sem loja.
- Um aplicativo de um sistema só ganha pouco com o React Native.
- Precisar de uma parte nativa não obriga a abandonar o resto.

## expo-ou-react-native-puro
- O Expo é um framework sobre o React Native, gratuito e de código aberto.
- A própria documentação do React Native recomenda começar por um framework como ele.
- O Expo aceita qualquer código nativo; a fama de limitado é antiga.
- As pastas android e ios podem ser geradas a partir de um arquivo de configuração.
- O caminho puro serve mais a quem encaixa React Native em um aplicativo já pronto.

## expo-e-o-primeiro-projeto
- Você precisa do Node.js e de um celular; nada mais para começar.
- O create-expo-app cria a pasta já com TypeScript e navegação.
- O npx expo start liga o servidor e mostra um QR Code.
- O celular e o computador precisam estar na mesma rede.
- Ao salvar um arquivo, a tela do celular muda em um instante.

## emulador-simulador-e-celular-de-verdade-no-react-native
- O emulador do Android imita o aparelho inteiro e roda em qualquer computador.
- O simulador do iPhone só existe no Mac e imita o sistema, não o hardware.
- Câmera, sensores, bateria e desempenho só se conferem em um aparelho.
- Teste cedo em um Android barato: é nele que os problemas aparecem.

## expo-go-e-development-build
- O Expo Go traz um conjunto fixo de recursos nativos, que você não muda.
- A development build é o seu aplicativo, com as bibliotecas que você escolheu.
- Mudou só JavaScript? A mesma build continua servindo.
- Instalou uma biblioteca nativa ou mexeu no app.json? Monte de novo.
- Use o Expo Go para aprender e passe para a build antes de crescer.

## estrutura-de-pastas-do-projeto-no-react-native
- Cada arquivo em src/app vira uma tela; o caminho do arquivo é o endereço.
- Tudo o que não é tela mora fora de src/app.
- O app.json descreve o aplicativo para as lojas e para o sistema.
- As pastas android e ios são geradas, e não entram no Git.

## fast-refresh-e-o-menu-de-desenvolvimento-no-react-native
- Ao salvar, só o arquivo mudado é trocado, e o estado da tela continua.
- Um arquivo que exporta mais do que componentes pode perder o estado.
- A tecla m no terminal abre o menu; a tecla j abre o DevTools.
- O DevTools mostra console, rede, memória e a árvore de componentes.
- Nada disso existe na versão publicada.

## typescript-no-react-native
- O projeto do Expo já nasce em TypeScript, no modo estrito.
- StyleProp é o tipo certo para receber um estilo de fora.
- Referências usam os tipos terminados em Instance, como TextInputInstance.
- Só vale importar da raiz do react-native; caminhos internos não compilam.
- O celular roda mesmo com erro de tipo: quem barra é o tsc.

## metro-o-empacotador-no-react-native
- O Metro resolve os import, traduz cada arquivo e junta tudo em um.
- Ele guarda o que já traduziu, e só refaz o que mudou.
- O final do nome do arquivo escolhe a versão de cada plataforma.
- Quando algo parece velho, ligue com --clear.

## ler-as-mensagens-de-erro-no-react-native
- Descubra primeiro onde o erro nasceu: ao juntar, ao rodar ou no lado nativo.
- Leia a primeira frase e a primeira linha que cita um arquivo seu.
- Tela vermelha é JavaScript; aplicativo que fecha sozinho costuma ser nativo.
- O adb logcat mostra o que o Android sabe e o JavaScript não viu.

## view-e-text-no-react-native
- View é uma caixa: agrupa, pinta o fundo e organiza os filhos.
- Text é a única peça que desenha letras.
- A cor da letra não passa da View para o Text; só de um Text para outro.
- numberOfLines corta o texto comprido com reticências.
- Uma View com accessible junta os filhos em uma leitura só.

## image-e-imagebackground-no-react-native
- Imagem do projeto entra com require; da internet, com o endereço.
- A foto da internet não tem tamanho até você dizer um.
- O contentFit decide entre cortar a foto e deixar sobra.
- O expo-image guarda as fotos no disco e mostra um borrão enquanto baixa.
- O ImageBackground do React Native está de saída; use uma View com a imagem atrás.

## pressable-e-o-toque-no-react-native
- Pressable transforma qualquer conteúdo em algo tocável.
- O style pode ser uma função que recebe se está pressionado.
- A área de toque deve ter uns 48 pontos de lado; hitSlop aumenta sem mudar o desenho.
- Todo botão precisa de role e, se só tiver ícone, de um rótulo.
- Trave o botão enquanto o pedido está em andamento.

## textinput-no-react-native
- O valor mora no estado, e o onChangeText avisa a cada letra.
- O keyboardType escolhe o teclado que sobe.
- O autoComplete deixa o celular preencher e-mail, senha e código.
- O onSubmitEditing leva ao próximo campo.
- Guarde só os números e formate na hora de mostrar.

## keyboardavoidingview-e-o-teclado-no-react-native
- O teclado sobe por cima da tela, e não a encolhe.
- KeyboardAvoidingView com behavior padding abre espaço embaixo.
- keyboardShouldPersistTaps evita o toque perdido no botão.
- Formulário longo fica melhor com o react-native-keyboard-controller.
- Teste no aparelho: cada teclado tem uma altura.

## switch-e-seletores-no-react-native
- O Switch liga e desliga na hora, sem botão de salvar.
- Até cinco opções, mostre todas; acima disso, use um seletor.
- O @expo/ui traz os seletores nativos do Android e do iPhone.
- Uma escolha entre várias precisa dos papéis radiogroup e radio.

## scrollview-no-react-native
- No celular, só rola o que está dentro de uma peça que rola.
- A ScrollView monta todos os filhos de uma vez, mesmo os escondidos.
- O style é da janela; o contentContainerStyle é do conteúdo.
- Conteúdo curto e variado, ScrollView; lista que cresce, FlatList.
- Com horizontal e snapToInterval, ela vira um carrossel.

## activityindicator-e-telas-de-espera-no-react-native
- Toda tela que busca dado tem quatro caras: espera, erro, vazia e pronta.
- Espera muito curta não deve mostrar nada, para a tela não piscar.
- O esqueleto mostra a forma do que vem e evita o salto do layout.
- Erro sempre traz um botão de tentar de novo.

## modal-no-react-native
- O Modal cobre a tela toda e prende a atenção até ser fechado.
- O onRequestClose é o botão voltar do Android; sem ele, a pessoa fica presa.
- Para uma pergunta de sim ou não, o Alert do sistema basta.
- Folha que sobe de baixo vem pronta no @expo/ui.
- Se dá para abrir por link, faça do modal uma rota.

## statusbar-no-react-native
- A barra de status é do sistema e fica por cima do seu aplicativo.
- Você decide se os ícones são claros ou escuros, e se ela aparece.
- O estilo auto acompanha o tema do celular.
- Não há mais cor de fundo para ela: pinte a tela atrás.

## area-segura-e-as-bordas-da-tela-no-react-native
- O aplicativo ocupa a tela inteira, inclusive atrás das barras do sistema.
- Os insets dizem quantos pontos desviar em cada borda.
- O fundo vai até a borda; quem desvia é o conteúdo.
- O cabeçalho e as abas do Expo Router já cuidam da parte deles.
- Não use o SafeAreaView do react-native: ele está obsoleto.

## componentes-proprios-e-props-no-react-native
- Repetiu três vezes com o mesmo significado? Virou componente.
- Uma prop variante com nomes vale mais do que vários sim ou não.
- Repasse as props da peça de base com o resto do objeto.
- O estilo que vem de fora entra por último no array.
- Componente de aparência não busca dado nem decide regra.

## componentes-compostos-no-react-native
- Muitas props de mostrar e esconder pedem peças separadas.
- As peças dividem o estado por um contexto privado.
- Quem usa escolhe a ordem e o que entra no meio.
- Uma peça usada fora do conjunto deve avisar com um erro claro.

## uma-biblioteca-de-componentes-da-equipe-no-react-native
- Comece com seis ou sete peças tiradas do que já existe.
- Cores e medidas vêm de tokens, e nunca de números soltos.
- Uma tela de galeria mostra todas as peças em todos os estados.
- Uma regra do ESLint avisa quem usa a peça crua do React Native.
- Só vira pacote separado quando há mais de um aplicativo.

## stylesheet-no-react-native
- Estilo é um objeto JavaScript, com nomes parecidos com os do CSS.
- Um array junta estilos, e o último ganha o empate.
- Não há seletores nem herança entre View; cada peça diz o que veste.
- O create confere os nomes na escrita e mantém os objetos fora do render.

## flexbox-no-celular-no-react-native
- Toda View já é flex, e a direção padrão é a coluna.
- O justifyContent age no sentido da fila; o alignItems, no sentido contrário.
- O flex 1 pega toda a sobra; dois irmãos com flex 1 dividem igual.
- Texto comprido em uma linha precisa de flex 1 ou flexShrink para quebrar.

## unidades-e-densidade-de-pixels-no-react-native
- Um ponto vale 1, 2, 3 ou mais pixels, conforme a tela.
- O mesmo número dá quase o mesmo tamanho na mão, em qualquer aparelho.
- Fotos precisam de mais pixels do que pontos para não borrar.
- Texto cresce com a escolha da pessoa; não prenda a altura dele.

## telas-de-tamanhos-diferentes-no-react-native
- Primeiro deixe o flexbox resolver; medir a tela vem depois.
- Pergunte a largura da janela com useWindowDimensions, que avisa quando muda.
- Decida pelo espaço, e não pelo modelo do aparelho.
- Limite a largura do texto, para a linha não atravessar o tablet.

## tema-claro-e-escuro-no-react-native
- As telas usam nomes de cor, e uma tabela diz o valor em cada tema.
- O useColorScheme avisa quando o tema do sistema muda.
- Ofereça três escolhas, com a do sistema como padrão.
- Guarde a escolha e aplique antes de a primeira tela aparecer.

## fontes-e-icones-no-react-native
- A fonte do sistema é uma boa escolha e não custa nada.
- Embutir a fonte na montagem é melhor do que carregar na abertura.
- Uma fonte por família, com os pesos declarados, deixa o fontWeight funcionar.
- Ícone sozinho no botão precisa de um nome para o leitor de tela.

## sombras-bordas-e-gradientes-no-react-native
- O boxShadow funciona igual nos dois sistemas e substitui as props antigas.
- Raio de dentro é igual ao de fora menos o recheio.
- O gradiente cabe em uma linha de backgroundImage.
- Use poucas alturas de sombra, com significado.

## orientacao-da-tela-e-tablets-no-react-native
- Travar em pé só vale para celular; em tela grande, o Android ignora a trava.
- Em tela larga, mostre a lista e o detalhe lado a lado.
- Decida pela largura da janela, e não por ser ou não um tablet.
- Girar não pode apagar o que a pessoa escreveu.

## nativewind-no-react-native
- Você escreve className e o NativeWind entrega estilo de verdade à peça.
- A versão 4 usa o Tailwind 3; a 5, com o Tailwind 4, está em fase final.
- Nem toda classe da web existe no celular, e cor de letra não é herdada.
- Nome de classe montado com variável não funciona.

## tokens-de-design-no-react-native
- Um token é um nome para uma decisão, como a cor de erro.
- Primeiro vêm os valores crus; por cima, os nomes com significado.
- As telas só usam os nomes com significado.
- Uma escala curta de espaços alinha o aplicativo inteiro.

## unistyles-e-estilos-por-tema-no-react-native
- O Unistyles troca só a importação do StyleSheet; o resto é igual.
- O estilo recebe o tema e as medidas do aparelho como parâmetros.
- Ao mudar o tema, a troca acontece no nativo, sem novo render.
- Exige um development build; no Expo Go não funciona.
