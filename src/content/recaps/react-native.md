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

## flatlist-no-react-native
- A FlatList desenha só os itens perto da tela, e não a lista inteira.
- Você entrega os dados e uma função que diz como é cada linha.
- Cabeçalho, rodapé e lista vazia são props, e não peças em volta.
- Nunca ponha uma FlatList dentro de uma ScrollView do mesmo sentido.

## chaves-e-identidade-dos-itens-no-react-native
- A chave diz qual item é aquele, e não em que lugar ele está.
- Com o índice como chave, apagar o primeiro passa o estado dele para o segundo.
- Use o identificador do servidor ou crie um quando o item nasce.
- Linha que sai da janela da lista é desmontada, e o estado dela some.

## sectionlist-no-react-native
- A SectionList recebe grupos, cada um com título e itens.
- O cabeçalho gruda no topo no iPhone; no Android é preciso pedir.
- Quem agrupa é você, antes de entregar os dados.
- Grupos vazios merecem sumir ou explicar por que estão vazios.

## listas-em-grade-no-react-native
- O numColumns transforma a FlatList em grade.
- O espaço entre colunas vai no columnWrapperStyle; entre linhas, no contentContainerStyle.
- Com flex 1, o item sozinho da última linha ocupa a largura toda.
- Calcular a largura do cartão resolve isso e já serve para pedir a foto certa.

## puxar-para-atualizar-e-rolagem-infinita-no-react-native
- Puxar no topo busca de novo; chegar ao fim busca a próxima página.
- O onEndReached avisa antes do fim, e a sua função deve ignorar avisos repetidos.
- A rodinha de cima só aparece quando foi a pessoa que puxou.
- Tire os itens repetidos ao juntar as páginas.
- O fim da lista precisa ser dito, e o erro precisa de um botão.

## arrastar-reordenar-e-deslizar-itens-no-react-native
- Deslizar mostra ações da linha; segurar e arrastar muda a ordem.
- Os dois gestos já vêm prontos em bibliotecas; não os escreva do zero.
- Gesto escondido precisa de outro caminho visível para a mesma ação.
- Depois de soltar, grave a nova ordem e saiba desfazer se falhar.

## flashlist-no-react-native
- A FlashList reaproveita a linha que saiu da tela para o próximo item.
- Trocar FlatList por FlashList costuma ser mudar a importação.
- O estado da linha reciclada continua lá; use useRecyclingState.
- Linhas de formatos diferentes pedem getItemType.

## expo-router
- Um arquivo em src/app é uma tela, e o nome dele é o endereço.
- O Link leva a outra tela; o useRouter faz o mesmo a partir do código.
- navigate abre, push empilha sempre, replace troca e dismissTo volta até uma tela.
- Toda tela já nasce com um endereço que pode ser aberto por fora.

## pilha-abas-e-gaveta-no-react-native
- A pilha é para ir mais fundo; as abas, para trocar de assunto.
- A tela de baixo da pilha e a aba que você deixou continuam montadas.
- Cada aba precisa ser declarada, ou não aparece.
- De três a cinco abas; o resto vai em uma aba de mais opções.

## layouts-e-grupos-de-rotas-no-react-native
- O _layout.tsx envolve todas as telas da pasta em que está.
- O layout da raiz é o lugar dos provedores, das fontes e da splash.
- Uma pasta entre parênteses agrupa telas e não entra no endereço.
- O layout continua montado enquanto se troca de tela dentro dele.

## parametros-entre-telas-no-react-native
- O parâmetro faz parte do endereço, e todo endereço é texto.
- Passe só o identificador e busque o resto na tela de destino.
- Confira o que chegou, porque um link de fora pode trazer qualquer coisa.
- Para devolver um valor, use um estado compartilhado ou o dismissTo.

## react-navigation-no-react-native
- No React Navigation, você escreve a lista de telas em código.
- A forma estática, um objeto, é a recomendada e já traz os tipos.
- As telas se conhecem por nome, e não por endereço.
- Em projeto novo com Expo, o Expo Router costuma ser a melhor escolha.

## modais-como-rotas-no-react-native
- Um modal que é rota tem endereço, histórico e o voltar funcionando.
- A mudança é uma opção do layout: presentation modal ou formSheet.
- O formSheet é a folha que sobe até meia tela.
- Aberto direto por um link, o modal precisa de uma tela embaixo.

## o-botao-voltar-do-android-no-react-native
- O voltar desfaz o último passo: fecha teclado, modal e tela, nessa ordem.
- O Expo Router já cuida do voltar entre telas; quase nunca você precisa mexer.
- Para não perder um texto digitado, use usePreventRemove.
- O BackHandler serve para fechar algo que você abriu dentro da tela.

## rotas-com-tipos-no-react-native
- O Expo lê as pastas e gera um tipo com todos os endereços.
- Um endereço errado vira erro no editor, com sugestão do certo.
- Rota com colchetes pede o objeto com pathname e params para ser conferida.
- O tipo confere o que você escreve, e não o que chega por um link de fora.

## deep-links-e-links-universais-no-react-native
- Um esquema próprio, como feirinha://, abre o aplicativo se ele estiver instalado.
- Um link universal é um https comum que o sistema entrega ao aplicativo.
- O link universal exige um arquivo no site e uma configuração no aplicativo.
- Com o Expo Router, o caminho do link já é a tela.
- Trate todo link como texto de um desconhecido.

## rotas-protegidas-por-login-no-react-native
- A sessão tem três estados: conferindo, dentro e fora.
- O Stack.Protected liga e desliga telas conforme a sessão.
- Segure a splash até saber, para o login não piscar.
- Peça o login o mais tarde possível e volte ao ponto de partida.
- Esconder a tela não protege o dado; quem protege é o servidor.

## guardar-e-restaurar-a-navegacao-no-react-native
- Em segundo plano, o sistema pode encerrar o aplicativo sem avisar.
- Ao reabrir, tudo o que estava só na memória se perdeu.
- Guarde o endereço da tela e restaure se ele ainda for recente.
- Salve o rascunho junto, ou a tela certa volta vazia.

## estado-local-e-context-no-react-native
- O que só uma tela usa fica em um useState dentro dela.
- O que telas distantes leem e muda pouco vai para um contexto no layout.
- As telas de baixo da pilha continuam montadas e também renderizam.
- Separe o contexto do valor e o das funções para poupar trabalho.

## hooks-proprios-no-react-native
- Um hook próprio é uma função use… que junta outros hooks.
- Ele reaproveita a lógica; cada tela tem o seu próprio estado.
- Todo ouvinte do aparelho aberto no hook precisa ser fechado nele.
- Contagem no celular se calcula pelo relógio, porque o timer para.

## usereducer-para-telas-complexas-no-react-native
- Vários booleanos juntos permitem combinações que não existem.
- Um campo fase com união de tipos só permite estados reais.
- O reducer recusa a ação fora de hora, como o segundo toque em pagar.
- As regras viram uma função comum, testada sem aparelho.

## estado-do-servidor-e-estado-da-tela-no-react-native
- O dado do servidor é uma cópia que envelhece; o da tela é seu.
- Cada tipo pede uma ferramenta: cache para um, useState ou store para o outro.
- Guarde o identificador e a quantidade, e calcule o resto.
- Copiar a resposta para um useState cria duas verdades.

## zustand-no-react-native
- A store fica fora das telas e não precisa de provider.
- Cada tela lê só o pedaço que usa e só renderiza se ele mudar.
- Com persist e AsyncStorage, a sacola sobrevive ao aplicativo fechado.
- A leitura do aparelho demora um instante: espere antes de decidir.

## redux-toolkit-no-react-native
- Toda mudança é uma ação registrada; dá para ver a história inteira.
- O provider fica no layout raiz e os hooks tipados vêm de withTypes.
- As DevTools abrem pelo menu do Expo, com um plugin.
- No celular, o RTK Query precisa que você avise foco e rede.

## fetch-no-celular-no-react-native
- No celular, localhost é o próprio celular, e não o seu computador.
- O fetch só falha por falta de resposta; um 404 é uma resposta.
- Fora do desenvolvimento, só endereços https funcionam.
- CORS não existe no aplicativo, e isso não é uma proteção.

## cliente-de-api-com-tipos-no-react-native
- Todo pedido passa por uma função, e nenhuma tela chama o fetch.
- O tipo do TypeScript não confere nada; quem confere é o Zod.
- No 401, renove o token uma vez e repita o pedido.
- Vários 401 ao mesmo tempo dividem uma renovação só.

## erros-novas-tentativas-e-tempo-limite-no-react-native
- O fetch não desiste por conta própria em um prazo útil; ponha um limite.
- Repita só o que pode dar certo: falta de rede, 408, 429 e os 5xx.
- Espere mais a cada tentativa, com um pouco de sorteio.
- Para criar algo, mande uma chave que identifica a tentativa.

## tanstack-query-no-react-native
- Cada resposta fica guardada com um nome e uma hora.
- A tela mostra a guardada na hora e confere no servidor por trás.
- No celular, você precisa avisar foco, rede e tela em uso.
- Sem rede, o pedido fica em pausa e continua quando ela volta.

## formularios-e-validacao-no-react-native
- No celular não há form nem register: cada campo passa por um Controller.
- As regras ficam em um esquema do Zod, fora da tela.
- Confira ao sair do campo e, depois do primeiro erro, a cada letra.
- Grave um rascunho, porque o sistema pode encerrar o aplicativo.

## atualizacao-otimista-no-react-native
- A tela muda no toque, e o pedido vai por trás.
- Antes de mudar, guarde como estava, para poder desfazer.
- Mande o valor final, e nunca “inverta”.
- Serve para o que é leve e reversível; pagamento espera a resposta.

## graphql-no-celular-no-react-native
- A tela escreve quais campos quer e recebe só eles, em um pedido.
- O Apollo guarda cada objeto uma vez, pelo tipo e pelo id.
- Foco e rede no celular precisam ser avisados, como no TanStack Query.
- Um campo publicado não pode sumir: há aplicativos antigos o usando.

## websocket-e-tempo-real-no-celular-no-react-native
- O WebSocket é uma linha aberta: o servidor fala quando quer.
- Em segundo plano a linha cai; feche ao sair e abra ao voltar.
- Ao religar, pergunte o que aconteceu enquanto você não ouvia.
- Com o aplicativo fechado, quem avisa é a notificação push.

## asyncstorage-e-mmkv-no-react-native
- Cada item é um texto com uma etiqueta; objeto vira JSON.
- O AsyncStorage responde depois; o MMKV e o kv-store podem responder na hora.
- Confira o que leu, porque pode ter sido gravado por uma versão antiga.
- Nada disso é cofre: senha e token vão no SecureStore.

## dados-sensiveis-com-securestore-no-react-native
- O SecureStore usa o cofre do sistema: Keychain no iPhone e Keystore no Android.
- Ele é para textos curtos: token, chave, código.
- No iPhone, o conteúdo pode sobreviver à desinstalação.
- Um dado grande vai cifrado em arquivo, e só a chave fica no cofre.

## sqlite-no-expo
- O SQLite é um banco inteiro em um arquivo, dentro do aplicativo.
- Valores sempre pelo ponto de interrogação, nunca colados no texto do SQL.
- Muitas gravações juntas pedem uma transação; a diferença é enorme.
- Um índice na coluna procurada evita ler a tabela inteira.

## drizzle-com-sqlite-no-react-native
- As tabelas são descritas em TypeScript, e o tipo sai delas.
- As consultas se parecem com SQL; se você sabe SQL, sabe Drizzle.
- O useLiveQuery refaz a consulta quando a tabela muda.
- O drizzle-kit compara o esquema e escreve o SQL da mudança.

## migracoes-do-banco-no-aparelho-no-react-native
- Cada aparelho tem o seu banco, parado na versão em que a pessoa atualizou.
- O banco guarda o próprio número; aplique os passos que faltam, em ordem.
- Um passo publicado nunca muda; o conserto é um passo novo.
- Teste partindo de cada versão antiga, com dados dentro.

## cache-de-imagens-no-react-native
- O expo-image guarda cada foto no disco, com o endereço como nome.
- Mesmo endereço, mesma foto: para trocar a imagem, troque o endereço.
- Endereço assinado muda sempre; dê a ele um cacheKey fixo.
- Pré-carregue o que vem a seguir, e não o catálogo inteiro.

## saber-se-ha-conexao-no-react-native
- Estar no Wi-Fi não garante internet: são duas perguntas diferentes.
- O valor pode ser nulo no começo; “não sei” não é “não”.
- Use para avisar e para retomar, e nunca para impedir a tentativa.
- Quem dá a resposta final é o próprio pedido.

## aplicativo-offline-primeiro-no-react-native
- A tela lê do banco local, com ou sem internet, pelo mesmo caminho.
- A rede não fala com a tela: ela atualiza o banco.
- Há graus: guardar o que já viu, ou poder trabalhar sem rede.
- Mostre de quando é o dado, para a pessoa decidir se confia.

## fila-de-acoes-pendentes-no-react-native
- A ação e a mudança local são gravadas juntas, na mesma transação.
- A fila mora no banco e sobrevive ao aplicativo fechado.
- Uma falha de rede para a fila; uma recusa do servidor tira o item dela.
- Cada ação tem uma chave, porque pode ser enviada duas vezes.

## sincronizacao-e-conflitos-no-react-native
- Conflito é mudar a partir de uma cópia que já não era a atual.
- Um número de versão no servidor é o que permite perceber.
- Guarde a cópia original: com ela, dá para juntar campo a campo.
- Quando não há resposta certa, pergunte a quem escreveu.

## watermelondb-no-react-native
- Ele é uma camada sobre o SQLite, com modelos e observação.
- Cada linha é um objeto que a tela pode observar.
- Ele rastreia o que mudou e traz um protocolo de sincronização.
- A última versão é de abril de 2025: confira se ela monta no seu projeto.

## permissoes-no-react-native
- O sistema mostra a janela poucas vezes; depois, só pelas configurações.
- Peça no momento do uso, com uma frase sua explicando antes.
- No iPhone, um texto em falta no app.json fecha o aplicativo.
- Muita coisa funciona sem permissão, pelo seletor do sistema.

## camera-e-galeria-no-react-native
- Para escolher uma foto, o seletor do sistema basta e não pede permissão.
- O CameraView é para quando a câmera faz parte da sua tela.
- A foto vem em um lugar temporário: copie se for guardar.
- Diminua antes de enviar, e o GPS da foto vai embora junto.

## localizacao-e-mapas-no-react-native
- A posição vem com uma margem de erro, em metros; leia os dois.
- A última posição conhecida é instantânea; a nova pode levar segundos.
- Peça só a precisão de que precisa: quanto mais fina, mais bateria.
- No Android, o mapa do Google pede uma chave de acesso.

## biometria-no-react-native
- O aplicativo nunca vê o rosto nem a digital; recebe só sim ou não.
- Ela prova que o dono do celular está ali, e não quem é o cliente.
- Para proteger de verdade, prenda o segredo ao cofre com requireAuthentication.
- Tenha sempre outro caminho: senha do aparelho ou login.

## arquivos-e-compartilhamento-no-react-native
- O aplicativo tem uma pasta só dele, e não vê a dos outros.
- document é para guardar; cache o sistema apaga quando precisa de espaço.
- Compartilhar abre a folha do sistema, e a pessoa escolhe o destino.
- O caminho muda entre atualizações: guarde o nome, e não o endereço inteiro.

## audio-e-video-no-react-native
- O tocador guarda o som e a posição; a tela é só o painel dele.
- No fim, ele para onde está: volte ao início antes de tocar de novo.
- O modo de áudio decide se a música de fora para, abaixa ou continua.
- Gravar pede permissão; tocar com o aplicativo fechado pede configuração nativa.

## sensores-de-movimento-no-react-native
- O acelerômetro sente até a gravidade: parado, ele não marca zero.
- Os números tremem; filtre antes de usar.
- Cada leitura custa: escolha o menor ritmo que serve e desligue ao sair.
- Para mover algo na tela a cada quadro, use o Reanimated.

## bluetooth-no-react-native
- BLE é o Bluetooth de poucos dados e pouca bateria; som usa outro.
- A ordem é fixa: ligar, procurar, conectar, descobrir, ler ou ouvir.
- Pare a busca ao achar o aparelho: ela é o que mais gasta.
- Os valores vêm em Base64, e os bytes têm uma ordem combinada.

## qr-code-e-codigo-de-barras-no-react-native
- A câmera avisa várias vezes por segundo: trave depois da primeira.
- Diga quais tipos procurar; menos tipos, leitura mais rápida.
- O que vem dentro é texto de um desconhecido: confira antes de agir.
- Dê sempre a opção de digitar.

## contatos-e-calendario-no-react-native
- O seletor do sistema entrega um contato sem abrir a lista inteira.
- No calendário, dá para pedir só para escrever, sem ler nada.
- Os contatos são de terceiros, que não aceitaram nada: não envie ao servidor.
- As bibliotecas mudaram: as funções soltas de antes agora dão erro.

## notificacoes-locais-e-push-no-react-native
- A local é um despertador do aparelho; a push vem do servidor.
- O push passa pela Apple ou pelo Google, e a entrega não é garantida.
- No Android, crie o canal antes de pedir a permissão e o endereço.
- O toque abre um link: trate-o com o aplicativo aberto e fechado.
- Avise pouco; quem desliga os avisos quase nunca liga de novo.

## tarefas-em-segundo-plano-no-react-native
- Fora da tela, o aplicativo é congelado em segundos, e pode ser encerrado.
- Você pede um intervalo; quem escolhe a hora é o sistema.
- A tarefa é definida fora de componente, porque não há tela.
- Trabalhe em passos curtos, que possam parar no meio.

## localizacao-em-segundo-plano-no-react-native
- A cerca avisa ao entrar e sair, e gasta muito menos que a rota.
- São duas permissões, em dois momentos: durante o uso e sempre.
- No Android, a rota exige um aviso fixo na tela enquanto dura.
- As lojas pedem justificativa, e recusam quem pede sem precisar.

## widgets-e-live-activities-no-react-native
- O widget é um cartão que o sistema desenha; o seu aplicativo nem está aberto.
- Você manda os dados prontos; dentro dele não há hooks nem busca.
- Live Activity é para algo que começa e termina, como uma entrega.
- No Android há widgets, mas não Live Activities nem linha do tempo.

## compras-no-aplicativo-no-react-native
- Conteúdo digital usa a loja; produto de verdade usa Pix ou cartão.
- O preço vem da loja, já na moeda da pessoa; não escreva no código.
- Quem libera o acesso é o seu servidor, depois de conferir o recibo.
- Finalize só depois de liberar, e recupere as que ficaram pelo meio.
- O botão de restaurar compras é obrigatório no iPhone.

## layoutanimation-no-react-native
- Chame configureNext logo antes do set; vale só para o próximo layout.
- Ela anima tudo o que mudar de lugar naquela hora, na tela inteira.
- Quem anima é o lado nativo, sem gastar o JavaScript.
- Não dá para parar no meio, voltar nem ligar ao dedo.

## animated-no-react-native
- O valor animado muda sem renderizar o componente de novo.
- Com useNativeDriver, a animação segue mesmo com o JavaScript ocupado.
- Com ele, só valem transform, opacidade e cores; nada de largura ou margem.
- Guarde o valor com useAnimatedValue e pare o que se repete ao sair.

## reanimated-e-worklets-no-react-native
- Um worklet é uma função sua que roda na thread da interface.
- O shared value é visto pelos dois lados e não renderiza o componente.
- Para mudanças de estado, a transição de CSS resolve sem worklet.
- Para voltar ao React de dentro de um worklet, use scheduleOnRN.

## animacoes-de-entrada-e-saida-no-react-native
- entering toca ao montar; exiting segura a view até a animação acabar.
- layout faz os que ficaram deslizarem para o novo lugar.
- O exiting só funciona se for o componente animado que sai, com chave estável.
- Em lista, evite que os primeiros itens animem todos na abertura.

## animacao-ligada-a-rolagem-no-react-native
- A rolagem vira um número, e cada efeito é uma conta sobre ele.
- interpolate converte faixas; o clamp segura nas pontas.
- Mude transform e opacidade, e não a altura.
- Para reagir a um ponto, avise o React só na virada.

## transicoes-entre-telas-no-react-native
- A transição da pilha é nativa e roda mesmo com o JavaScript ocupado.
- De lado é avançar; de baixo é uma tarefa à parte; esmaecer é trocar.
- Mudar a animação muda também o gesto de voltar; teste os dois.
- A tela nova deve desenhar algo já no primeiro quadro.

## gesture-handler-no-react-native
- Quem reconhece o gesto é o sistema; você recebe o significado pronto.
- O GestureDetector liga um gesto a uma Animated.View.
- No fim, decida pela posição e pela velocidade, e não só pela distância.
- Todo gesto precisa de um botão que faça o mesmo.

## gestos-combinados-no-react-native
- Simultâneos: beliscar e arrastar valem juntos.
- Exclusivos: o toque simples espera saber se vem o segundo.
- Concorrentes: o primeiro que se confirma cancela os outros.
- Contra a rolagem, diga em que direção o seu gesto começa e em qual desiste.

## resposta-tatil-no-react-native
- São três famílias: seleção, impacto e notificação; cada uma tem um sentido.
- Vibre no mesmo instante da mudança na tela.
- No Android, o performAndroidHaptics usa os toques do próprio sistema.
- Quem desligou a vibração não sente nada: ela nunca é o único aviso.

## lottie-e-rive-no-react-native
- A Lottie toca uma animação pronta, do começo ao fim.
- O Rive tem estados: a animação reage ao que acontece.
- Os dois são vetores: ficam nítidos em qualquer tamanho e pesam pouco.
- Respeite reduzir movimento mostrando o quadro final parado.

## skia-no-react-native
- O Canvas é uma view só; dentro dele há formas, e não componentes nativos.
- Um shared value vai direto na propriedade da forma, sem estilo animado.
- O leitor de tela não vê nada ali dentro: descreva por fora.
- Ele aumenta o aplicativo; para uma linha ou um ícone, não compensa.

## da-ponte-antiga-a-nova-arquitetura-no-react-native
- Na arquitetura antiga, JavaScript e celular trocavam textos por uma ponte.
- A ponte era assíncrona: ninguém podia perguntar e receber na mesma hora.
- Hoje o JavaScript segura objetos nativos e os chama direto, pelo JSI.
- Desde o React Native 0.82, só existe a arquitetura nova.
- Quem usa bibliotecas atuais não precisa ligar nem configurar nada.

## as-threads-do-aplicativo-no-react-native
- A thread do JavaScript roda o seu código, uma coisa de cada vez.
- A thread principal desenha e percebe o dedo, e só ela mexe na tela.
- Se a do JavaScript trava, a tela rola mas os botões não respondem.
- Se a principal trava, nada se mexe.

## hermes-no-react-native
- O Hermes é o motor de JavaScript do React Native, feito para celular.
- Ele recebe o código já compilado em bytecode, e não em texto.
- Compilar antes poupa tempo na abertura, que é quando a pessoa espera.
- Desde o React Native 0.84, a versão usada é o Hermes V1.

## jsi-no-react-native
- O JSI deixa o JavaScript guardar em uma variável um objeto que mora no C++.
- Chamar um método dele é uma chamada direta, sem texto e sem fila.
- A chamada pode responder na hora, e por isso pode travar a tela.
- Você usa o JSI o tempo todo, por bibliotecas, e quase nunca o escreve.

## fabric-no-react-native
- O Fabric guarda uma árvore de sombra: a tela descrita em dados.
- São três passos: calcular, medir e montar.
- A árvore nunca é alterada; cada mudança cria uma cópia do que mudou.
- Só a diferença entre a árvore velha e a nova chega às peças nativas.
- Views que só arrumam espaço somem antes de virar peça.

## turbomodules-e-codegen-no-react-native
- Um TurboModule é um recurso nativo que o JavaScript importa como módulo.
- O contrato é um arquivo TypeScript que começa com Native.
- O Codegen lê o contrato e escreve a cola em C++, Java e Objective-C.
- Se o lado nativo não cumprir o contrato, o aplicativo não compila.
- O módulo só é criado na primeira vez em que alguém o usa.

## o-caminho-de-um-toque-no-react-native
- O toque nasce na thread principal e viaja até a do JavaScript.
- O sistema descobre a peça tocada; o React descobre quem quer saber.
- A resposta volta pelo caminho contrário e aparece no próximo quadro.
- O maior atraso quase sempre é a espera na fila do JavaScript.

## react-compiler-no-react-native
- O projeto novo do Expo já vem com o React Compiler ligado.
- Ele guarda contas e pedaços de tela, e refaz só o que mudou.
- O lugar onde você escreve a conta muda o que ele consegue poupar.
- Componente que quebra as regras do React é pulado, sem erro.
- Alterar uma lista no lugar faz a tela parar de atualizar.

## codigo-por-plataforma-no-react-native
- `Platform.OS` responde em que sistema o código está rodando.
- `Platform.select` escolhe um valor entre vários.
- Arquivos `.ios`, `.android` e `.native` trocam a peça inteira.
- Quem importa não sabe qual versão recebeu.
- O código do outro sistema nem entra no pacote.

## usar-uma-biblioteca-nativa-pronta-no-react-native
- Biblioteca nativa traz Kotlin e Swift, e não só JavaScript.
- Antes de instalar, veja se ela serve à sua versão e se tem dono.
- `npx expo install` escolhe a versão que combina com o seu SDK.
- Depois de instalar, é preciso montar o aplicativo de novo.
- Importe a biblioteca em um arquivo só do seu projeto.

## config-plugins-e-prebuild-no-react-native
- O `prebuild` cria as pastas `android` e `ios` a partir do `app.json`.
- Elas são descartáveis: podem ser apagadas e refeitas.
- O que você muda à mão nelas some na próxima geração.
- Config plugin é uma função que escreve a mudança por você.
- Rodar duas vezes tem de dar o mesmo resultado que rodar uma.

## modulos-nativos-com-expo-modules
- Um módulo nativo é uma classe em Kotlin e outra em Swift, com o mesmo nome.
- Uma lista descreve o que o JavaScript enxerga: funções e eventos.
- `Function` responde na hora; `AsyncFunction` devolve uma promessa.
- `Events` avisa o JavaScript quando algo muda no aparelho.
- O módulo local mora na pasta `modules` do próprio aplicativo.

## nitro-modules-no-react-native
- No Nitro, você escreve o contrato em TypeScript e um gerador cria o resto.
- O módulo é um objeto com propriedades e métodos, e você pode ter vários.
- Ele pula etapas de conversão, e cada chamada custa pouco.
- O ganho só aparece com milhares de chamadas.
- Bibliotecas como o MMKV já usam: você ganha sem escrever nada.

## componentes-nativos-proprios-no-react-native
- Uma view nativa é uma peça de tela escrita em Kotlin e em Swift.
- No React, ela vira uma tag como as outras.
- O que entra são propriedades; o que sai são eventos.
- Comandos, como limpar, chegam pelo `ref`.
- Quem decide o tamanho é o React; quem pinta por dentro é o nativo.

## colocar-react-native-em-um-aplicativo-que-ja-existe
- Brownfield é um aplicativo nativo que ganha telas em React Native.
- No modo integrado, os dois códigos moram e são montados juntos.
- No modo isolado, a parte em React Native vira uma biblioteca pronta.
- Os dois lados conversam por mensagens e por um estado comum.
- O aplicativo carrega o motor de JavaScript mesmo que só uma tela o use.

## por-que-separar-em-camadas-no-react-native
- Uma tela que faz tudo é rápida de escrever e lenta de mudar.
- Se a regra mora na tela, só dá para testá-la montando a tela.
- A mesma regra acaba copiada em outras telas, com diferenças.
- Separar é pôr cada decisão em um lugar que dá para achar.
- Aplicativo de três telas pode viver sem isso.

## dominio-aplicacao-dados-e-tela-no-react-native
- Domínio: as regras, sem React, sem rede e sem banco.
- Aplicação: os passos de uma tarefa da pessoa, em ordem.
- Dados: onde se lê e se grava, de fato.
- Tela: o que aparece e o que acontece ao tocar.
- Cada camada responde a uma pergunta diferente.

## a-regra-da-dependencia-no-react-native
- A regra é uma só: o que é detalhe conhece a regra, e nunca o contrário.
- Na prática, olhe a direção dos `import`.
- O domínio não importa nada das outras camadas.
- Quando a aplicação precisa de um dado, ela define o contrato.
- O formato do servidor para na camada de dados e é traduzido ali.

## entidades-e-casos-de-uso-no-react-native
- Entidade é uma coisa do negócio com as suas regras: a encomenda.
- Ela só nasce válida; não existe encomenda pela metade.
- Caso de uso é uma tarefa da pessoa: fechar a encomenda.
- Ele não decide a regra; chama a entidade e cuida da ordem.
- Os dois são funções comuns, testadas sem celular.

## pastas-por-funcionalidade-no-react-native
- Por tipo: todos os componentes juntos, todos os hooks juntos.
- Por funcionalidade: tudo o que é da encomenda, junto.
- Cada funcionalidade tem uma porta de entrada, o `index.ts`.
- As outras partes só usam o que passa por essa porta.
- Os arquivos em `src/app` ficam finos: só ligam a rota à tela.

## portas-e-adaptadores-no-celular-no-react-native
- Porta é um contrato escrito com as palavras do seu aplicativo.
- Adaptador é o código que cumpre o contrato com uma peça de verdade.
- O mesmo contrato pode ter vários: GPS, web e teste.
- Os erros do sistema viram respostas que o aplicativo entende.
- Um teste só confere todos os adaptadores.

## repositorios-rede-banco-e-cache-no-react-native
- O repositório responde a perguntas do aplicativo sobre os dados.
- Quem pede não sabe se veio da rede ou do aparelho.
- A regra de validade mora ali: até quando a cópia serve?
- Sem internet, uma cópia velha com aviso vale mais que um erro.
- Não guarde a mesma lista em dois caches de memória.

## injecao-de-dependencia-sem-biblioteca-no-react-native
- Injetar é receber pronto, em vez de buscar por conta própria.
- Em TypeScript, passar um argumento já é injeção de dependência.
- Um arquivo só, a montagem, escolhe as peças de verdade.
- O Context leva os serviços até as telas.
- No teste, a tela recebe serviços de mentira pela mesma porta.

## telas-sem-regra-de-negocio-no-react-native
- A tela desenha o que recebe e avisa quando alguém toca.
- Um hook traduz o que o caso de uso respondeu em estado de tela.
- O estado é um só valor: arrumando, enviando, feita ou recusada.
- Textos e formatos são da tela; contas e limites, não.
- Cada situação pode ser vista e testada sem servidor.

## erros-como-valores-no-react-native
- Um erro esperado é uma resposta, e não uma surpresa.
- O tipo `Resultado` traz o valor ou o erro, nunca os dois.
- O TypeScript não deixa usar o valor sem conferir.
- `throw` fica para o que não devia acontecer.
- Um erro novo sem mensagem para de compilar.

## regras-de-importacao-com-eslint-no-react-native
- Regra que depende de memória dura até a primeira semana corrida.
- O ESLint lê cada `import` e compara com uma lista de proibições.
- O plugin necessário já vem com a configuração do Expo.
- A mensagem deve dizer o que fazer, e não só o que é proibido.
- Vale no editor, antes do commit e na integração contínua.

## monorepo-com-expo
- Monorepo é um repositório com vários projetos dentro.
- Os workspaces do npm ligam um projeto ao outro por atalhos.
- O Expo percebe o monorepo sozinho; não precisa configurar o Metro.
- Todos os projetos devem usar a mesma versão de React.
- Só compensa quando há código de verdade para dividir.

## compartilhar-codigo-com-a-web-no-react-native
- Regras, tipos e chamadas ao servidor servem aos dois.
- O Expo também gera um site a partir das mesmas telas.
- O arquivo `.web.tsx` troca só a peça que muda.
- Com os papéis certos, o texto vira título e lista de verdade no HTML.
- Dividir a tela inteira nem sempre compensa.

## feature-flags-no-react-native
- Uma chave decide, com o aplicativo já instalado, se algo aparece.
- No celular isso pesa mais: não dá para desfazer uma versão publicada.
- Sem resposta do servidor, vale o último valor guardado, e depois o padrão.
- A pessoa sorteada hoje precisa ser a mesma amanhã.
- Toda chave tem data para sair do código.

## registro-de-decisoes-no-react-native
- O código mostra o que foi feito; o registro conta por quê.
- Uma decisão por arquivo, em uma página.
- Escreva o que foi descartado e o motivo.
- Diga o que faria vocês mudarem de ideia.
- Decisão nova não apaga a antiga: aponta para ela.

## migrar-um-projeto-baguncado-aos-poucos-no-react-native
- Reescrever do zero para as entregas e repete defeitos já resolvidos.
- Primeiro, impeça a bagunça de crescer.
- Depois, escreva um teste que fotografa o que a tela faz hoje.
- Tire uma peça por vez, com o aplicativo sempre funcionando.
- Comece pela tela em que vocês já iam mexer.

## os-16-milissegundos-de-cada-quadro-no-react-native
- A tela é uma sequência de fotos, trocadas pelo menos 60 vezes por segundo.
- Em 60 fotos por segundo, cada uma tem 16,67 ms para ficar pronta.
- Passou do prazo, a foto velha fica na tela: é o engasgo.
- São duas contagens: a da thread do JavaScript e a da thread da tela.
- Tela de 120 Hz dá metade do tempo: 8,3 ms.

## medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native
- O modo de desenvolvimento faz trabalho a mais: avisos, conferências, mensagens.
- Só o modo de produção mostra a velocidade que a pessoa vai sentir.
- Meça no pior aparelho que você quer atender, não no seu.
- Repita e use a mediana: uma medida sozinha não prova nada.
- Registre a condição junto do número.

## medir-com-o-react-native-devtools
- O DevTools abre com a tecla j no terminal do Expo.
- O painel Performance grava a linha do tempo do JavaScript.
- O painel Profiler mostra quais componentes foram desenhados, e por quê.
- `performance.measure` põe o seu nome na gravação.
- Ele não enxerga dentro do código nativo.

## perfil-nativo-com-android-studio-e-instruments-no-react-native
- O DevTools vê o JavaScript; estas ferramentas veem o aparelho inteiro.
- No Android: Profiler do Android Studio, na tarefa Capture System Activities.
- No iOS: Instruments, com os modelos Animation Hitches e Time Profiler.
- Leia por thread: quem passou da linha dos 16 ms?
- Sempre com o aplicativo em modo de produção.

## renderizacoes-desnecessarias-no-react-native
- Quando um estado muda, o React chama de novo o componente e tudo abaixo dele.
- Desenhar de novo não é erro; desenhar 200 linhas por letra digitada é.
- O primeiro conserto é o lugar: o estado mora perto de quem o usa.
- O segundo é passar a parte cara como `children`.
- Meça antes: a maioria dos desenhos extras não pesa.

## memo-usememo-e-usecallback-no-react-native
- `memo` pula o desenho do componente se as props forem as mesmas.
- `useMemo` guarda um resultado; `useCallback` guarda uma função.
- Função ou objeto criado na hora é sempre novo, e derruba o `memo`.
- Projetos novos do Expo já ligam o compilador, que faz isso sozinho.
- O compilador não alcança tudo; meça o que ficou.

## listas-que-nao-travam-no-react-native
- Lista grande em `ScrollView` com `map` monta tudo de uma vez.
- FlatList e FlashList montam só o que está perto da tela.
- Depois da troca, o que pesa é a linha: deixe-a leve.
- `getItemLayout` poupa medições quando a altura é fixa.
- Cada ajuste troca memória por espaço em branco; meça.

## trabalho-pesado-fora-da-thread-do-javascript-no-react-native
- `async` não tira o trabalho da thread; só espera por ele.
- Primeiro pergunte se o trabalho pode ser do servidor ou do banco.
- Fatiar devolve a vez à tela a cada poucos milissegundos.
- `runOnRuntimeAsync` roda a função em outra thread.
- Levar os dados de uma thread à outra também custa.

## imagens-no-tamanho-certo-no-react-native
- O arquivo é comprimido; na memória, a foto é aberta inteira.
- A conta é largura × altura × 4 bytes.
- Peça ao servidor o tamanho em que ela será vista, vezes a densidade.
- Na lista, miniatura; na tela do produto, a maior.
- Antes de enviar uma foto, reduza no próprio aparelho.

## animacoes-que-nao-perdem-quadros-no-react-native
- Animação com `useState` pede um desenho do React por quadro.
- Com Reanimated ou `useNativeDriver`, o movimento segue sem o JavaScript.
- Prefira `transform` e `opacity`: não obrigam a refazer o layout.
- Trabalho pesado espera o movimento terminar.
- Respeite quem pediu menos movimento.

## adiar-o-que-nao-e-urgente-no-react-native
- A letra digitada é urgente; a lista filtrada pode esperar.
- `useDeferredValue` deixa um valor chegar atrasado ao que é caro.
- `startTransition` marca uma mudança de estado como não urgente.
- `requestIdleCallback` roda quando a thread estiver livre.
- O InteractionManager foi retirado do React Native.

## tempo-de-abertura-no-react-native
- A abertura a frio cria o processo do zero; é a mais lenta.
- São quatro etapas: sistema, pacote JavaScript, primeira tela, dados.
- Espere só pelo que a primeira tela precisa, tudo ao mesmo tempo.
- Ponha um limite: a tela de abertura nunca pode ficar presa.
- O número que importa é quando a pessoa já consegue tocar.

## bytecode-do-hermes-e-carregamento-tardio-no-react-native
- O Hermes recebe o JavaScript já traduzido para bytecode.
- Assim, o celular não perde tempo lendo texto na abertura.
- Carregar o arquivo não é o mesmo que rodar cada módulo.
- `lazy` deixa uma tela pesada para quando ela for aberta.
- `inlineRequires` faz isso de forma automática, com um cuidado.

## analisar-o-pacote-javascript-no-react-native
- O pacote JavaScript leva o seu código e o de todas as bibliotecas.
- O Expo Atlas mostra o tamanho de cada parte em um mapa.
- Importar do índice da biblioteca pode trazer tudo que há nela.
- Antes de instalar, pergunte se o aparelho já não faz aquilo.
- Meça antes e depois: o palpite costuma errar.

## tamanho-do-aplicativo-no-react-native
- O arquivo que você gera não é o que a pessoa baixa.
- No Android, publique em App Bundle: a loja corta o que não serve.
- Fontes, imagens e vídeos costumam pesar mais que o seu código.
- O R8 tira código nativo sem uso; no Expo, liga-se por plugin.
- Meça na loja, por modelo de aparelho.

## vazamento-de-memoria-no-react-native
- O motor apaga da memória só o que ninguém mais alcança.
- Um ouvinte esquecido segura a tela inteira a que pertence.
- Todo `useEffect` que liga algo precisa devolver como desligar.
- Sinal: a memória sobe a cada visita à mesma tela e não volta.
- Cache sem limite também é vazamento.

## rede-menos-pedidos-e-menos-dados-no-react-native
- Cada pedido paga a viagem de ida e volta, mesmo que traga pouco.
- Pedidos em fila somam as viagens; juntos, pagam uma.
- Peça só os campos que a tela mostra, uma página por vez.
- A compressão encolhe muito o JSON, e o aparelho já a aceita.
- O pedido mais rápido é o que não precisou ser feito.

## bateria-e-aquecimento-no-react-native
- Tela, rádio, GPS e processador são os grandes gastadores.
- Um pedido a cada cinco segundos não deixa o aparelho descansar.
- Pare o que se repete quando a tela sai ou o aplicativo se esconde.
- Peça a localização com a menor precisão que serve.
- Aparelho quente fica mais lento, e a sua tela engasga junto.

## orcamento-de-performance-no-celular-no-react-native
- Orçamento é um limite combinado antes, com número e condição.
- Limite em tamanho dá para conferir em cada mudança, sem aparelho.
- Limite em tempo pede aparelho e modo de produção.
- Passou do limite? Corta, troca ou aumenta o limite por escrito.
- Comece pelo que você tem hoje, e não por um número bonito.

## testes-de-regressao-de-performance-no-react-native
- Regressão é algo que era bom e piorou sem ninguém notar.
- Contar desenhos é exato; cronometrar varia de uma vez para outra.
- O Reassure repete o cenário e compara com a medida anterior.
- Compare na mesma máquina, uma versão logo depois da outra.
- O teste vê o React, e não o celular.

## performance-nos-aparelhos-dos-usuarios-no-react-native
- O seu aparelho é um; os dos usuários são centenas de modelos.
- As lojas já medem abertura, travamento e quedas para você.
- Olhe o percentil 90, e não só a média.
- Meça poucos momentos: abrir, buscar, pagar.
- Não mande dado pessoal junto com a medida.

## login-com-oauth-e-pkce-no-react-native
- A pessoa digita a senha no site do serviço, e não no seu aplicativo.
- O login abre no navegador do sistema, nunca em uma janela embutida.
- O serviço devolve um código, que é trocado por tokens.
- O PKCE garante que só quem começou o login consegue fazer a troca.
- O aplicativo não tem segredo fixo: qualquer um pode abri-lo.

## guardar-e-renovar-tokens-no-react-native
- O token de acesso dura pouco e vai em cada pedido.
- O de renovação dura muito, vai só para um endereço e mora no cofre.
- AsyncStorage não é cofre: o conteúdo fica legível no aparelho.
- Vários pedidos com 401 devem esperar a mesma renovação.
- Renovação recusada quer dizer sair, e não tentar de novo.

## chaves-que-nao-podem-ir-no-aplicativo-no-react-native
- O aplicativo publicado é um arquivo que qualquer pessoa baixa e abre.
- EXPO_PUBLIC_ quer dizer público, no nome e na prática.
- Embaralhar atrasa; não esconde.
- Chave que gasta dinheiro ou lê dados de todos fica no servidor.
- Chave feita para o celular precisa de restrição no painel do serviço.

## certificate-pinning-no-react-native
- O HTTPS comum já protege a grande maioria dos aplicativos.
- O pinning recusa certificados válidos que não sejam os seus.
- Fixe a chave pública, e não o certificado, que muda sempre.
- Sem uma chave reserva, uma troca no servidor derruba todos.
- Ele não impede o dono do aparelho de olhar o tráfego.

## protecao-contra-captura-de-tela-no-react-native
- Proteja telas específicas: saldo, código, documento.
- Um hook liga a proteção enquanto a tela está montada.
- No iPhone, a lista de aplicativos abertos pede um ajuste à parte.
- Detectar a captura serve para avisar, e não para punir.
- Nada impede a foto feita com outro celular.

## integridade-do-aparelho-e-do-aplicativo-no-react-native
- O aplicativo não pode atestar a si mesmo: quem o alterou altera a resposta.
- Google e Apple assinam um atestado, e o seu servidor confere.
- Use em ações que custam caro, e não em toda tela.
- Aparelho reprovado nem sempre é golpe; há gente honesta no meio.
- Amarre o atestado ao pedido, para não ser reaproveitado.

## dependencias-seguras-no-react-native
- Cada pacote instalado traz outros, que você não escolheu.
- O lockfile trava as versões; em robô, use `npm ci`.
- O npm 12 não roda scripts de instalação sem a sua aprovação.
- Espere alguns dias antes de adotar uma versão recém-lançada.
- `npm audit` aponta; a decisão é sua, e não do `--force`.

## privacidade-e-lgpd-no-aplicativo-no-react-native
- O melhor dado para proteger é o que você não coletou.
- Consentimento é um dos dez motivos previstos em lei, e não o único.
- Cada finalidade pede uma escolha separada, que dá para desfazer.
- Quem cria conta no aplicativo precisa poder apagá-la nele.
- O que você declara à loja inclui o que as bibliotecas coletam.

## acessibilidade-no-react-native
- O leitor de tela fala o nome, o papel e o estado de cada peça.
- Botão só com ícone precisa de um nome escrito por você.
- Junte em uma parada o que se lê junto.
- Gesto escondido, como arrastar, precisa de outro caminho.
- Teste ligando o TalkBack ou o VoiceOver e fechando os olhos.

## tamanho-de-fonte-e-contraste-no-react-native
- A pessoa escolhe o tamanho da letra no aparelho, e o Text obedece.
- O que quebra é a altura fixa, e não a letra grande.
- Quando a letra cresce muito, troque a linha por coluna.
- Texto comum pede contraste de 4,5 para 1; texto grande, 3.
- Cor sozinha não informa: junte uma palavra ou um ícone.

## traducao-e-formatos-regionais-no-react-native
- Idioma e região são duas escolhas: português no Brasil, português em Portugal.
- Frases ficam em arquivos, com chave; o código não tem texto solto.
- Plural tem regra em cada língua; não some um s.
- Data, número e moeda são do Intl, e não da tradução.
- Para línguas com mais de duas formas de plural, complete o Hermes.

## o-que-testar-em-um-aplicativo-no-react-native
- Teste primeiro onde a queda dói: dinheiro, dados perdidos, tela que não abre.
- Quatro níveis: verificação sem rodar, regra, tela e caminho completo.
- Use o nível mais barato que consegue pegar o defeito.
- Caminho completo é caro: escolha de três a cinco.
- Aplicativo publicado não se conserta na hora, então o teste vale mais.

## testes-do-dominio-sem-celular-no-react-native
- Regra em função comum se testa no computador, sem emulador.
- Uma tabela de casos mostra os limites de uma olhada.
- Data entra por argumento; nunca leia o relógio dentro da regra.
- Fixe o fuso horário: o servidor de testes costuma usar outro.
- Teste de propriedade sorteia valores e procura o que você não pensou.

## jest-e-react-native-testing-library
- O Jest roda os testes; a Testing Library desenha e toca na tela.
- Procure pelo que a pessoa vê: papel e nome, depois texto.
- Tudo devolve promessa na versão 14: não esqueça o await.
- findBy espera aparecer; queryBy serve para provar que não está lá.
- Nada disso roda em um celular: o layout não é calculado.

## testes-de-ponta-a-ponta-com-maestro-no-react-native
- O Maestro usa o aplicativo instalado, por fora, como uma pessoa.
- O teste é uma lista de passos em um arquivo YAML.
- Ele espera cada coisa aparecer; não é preciso mandar esperar.
- O texto procurado tem de ser o texto inteiro, ou uma expressão.
- Três a cinco passeios essenciais bastam para começar.

## simular-rede-e-modulos-nativos-no-react-native
- No Jest não há celular nem servidor: alguém precisa fazer o papel deles.
- Se o código tem portas, passe um objeto de mentira e acabou.
- O MSW responde no lugar do servidor, e o seu fetch nem percebe.
- O jest.mock troca um pacote inteiro, como o do GPS.
- Dublê que nunca falha só testa os dias bons.

## testes-visuais-no-react-native
- Há dois tipos: comparar a descrição da tela ou comparar a imagem dela.
- O snapshot do Jest compara texto e não enxerga a tela.
- A captura de tela mostra o que a pessoa vê, em um aparelho fixo.
- O limite de semelhança engana: um preço que some é menos de 1% da tela.
- Recorte a região que importa e suba o limite.

## detox-no-react-native
- O Detox instala um ajudante dentro do aplicativo de teste.
- O ajudante avisa quando rede, tela e animações terminaram.
- O teste é JavaScript, rodado pelo Jest.
- Animação sem fim e pedido que não termina travam o teste.
- Confira a compatibilidade: ele demora a acompanhar o React Native.

## testes-em-varios-aparelhos-no-react-native
- O que muda entre aparelhos: tela, letra, sistema, memória e fabricante.
- Escolha pelos extremos, e não pelo celular da equipe.
- Largura pequena com letra grande acha a maioria dos cortes.
- Fazenda de aparelhos aluga celulares de verdade pela internet.
- O Google Play testa sozinho cada versão que você envia.

## icone-splash-e-identidade-no-react-native
- Uma imagem quadrada de 1024 pontos, sem transparência, gera os ícones do iPhone.
- O Android recorta o ícone em formas diferentes: deixe folga nas bordas.
- A tela de abertura é uma cor de fundo com um desenho pequeno no meio.
- O identificador do aplicativo não muda depois de publicado.
- Um script de conferência pega o ícone errado antes da loja.

## ambientes-desenvolvimento-homologacao-e-producao-no-react-native
- São três aplicativos: o de quem programa, o de quem testa e o do público.
- Cada um tem identificador, nome e servidor próprios.
- Identificadores diferentes deixam os três instalados no mesmo celular.
- O arquivo `app.config.ts` escolhe os valores por uma variável.
- Ambiente desconhecido deve parar a montagem, e não virar produção.

## versoes-e-numeros-de-build-no-react-native
- Há dois números: a versão, para pessoas, e o número de build, para a loja.
- O número de build só sobe, e cada envio precisa de um novo.
- A EAS pode guardar e aumentar esse número por você.
- Comparar versões como texto erra: “1.10.0” fica antes de “1.9.0”.
- O servidor precisa saber qual é a versão mais velha que ainda aceita.

## assinatura-do-aplicativo-no-react-native
- A assinatura prova quem fez o pacote e que ele não foi alterado.
- No Android há duas chaves: a de envio, sua, e a de assinatura, do Google.
- No iPhone são duas peças: o certificado e o perfil de provisionamento.
- Perder a chave de envio tem conserto: o Google troca, a pedido.
- Chave nenhuma entra no repositório.

## builds-com-eas-build
- A EAS Build monta o pacote na nuvem, inclusive o do iPhone sem você ter um Mac.
- O `eas.json` guarda perfis: desenvolvimento, teste e produção.
- APK instala direto no Android; AAB só serve para a Play Store.
- O que o `.gitignore` esconde não chega ao servidor.
- Dá para montar no próprio computador com `--local`.

## teste-interno-e-testflight-no-react-native
- Há três caminhos: um link direto, o teste interno da loja e o teste aberto a convidados.
- No Android, o teste interno aceita até 100 pessoas e sai em minutos.
- No iPhone, o TestFlight separa a sua equipe, sem revisão, dos convidados, com revisão.
- Conta pessoal nova na Play Store precisa de 12 testadores por 14 dias.
- Um teste sem roteiro e sem lugar para reclamar não ensina nada.

## google-play-e-app-store-no-react-native
- O código é metade do trabalho: a outra é conta, ficha e formulários.
- Google cobra 25 dólares uma vez; a Apple, 99 dólares por ano.
- A loja quer entrar no aplicativo: deixe um usuário de teste que funcione.
- Fruta se paga fora da compra da loja; assinatura digital, dentro.
- Quem deixa criar conta precisa deixar apagar.

## liberacao-gradual-e-volta-atras-no-react-native
- No celular não existe desfazer: quem baixou continua com o pacote.
- A Play Store libera na porcentagem que você escolher, e você pode parar.
- A App Store segue sete dias fixos e deixa pausar.
- Pouca gente e pouco tempo provam pouco: faça a conta.
- Voltar atrás é publicar o código antigo com número novo.

## ci-cd-para-react-native
- Primeiro conferir em toda proposta; depois montar, só na linha principal.
- Tipos, regras, testes e empacotamento pegam quase tudo sem um celular.
- Montar é caro: a impressão digital diz quando dá para pular.
- As chaves das lojas ficam em cofre, nunca no arquivo da automação.
- Deixe uma pessoa entre a automação e o público.

## atualizacoes-pelo-ar-com-eas-update
- O pacote tem duas partes: a nativa, fixa, e a de JavaScript, trocável.
- A versão de execução garante que a atualização caiba no pacote instalado.
- Por padrão, a pessoa só vê a novidade na segunda abertura.
- Uma troca de texto viajou em 3 KB, em vez de 2,8 MB.
- Serve para corrigir e ajustar, nunca para esconder uma função nova da loja.

## relatorio-de-falhas-em-producao-no-react-native
- Quase ninguém reclama: a pessoa desinstala, e você nunca fica sabendo.
- Há cinco jeitos de um aplicativo falhar, e nem todos têm pilha de JavaScript.
- Sem o mapa de código, a pilha aponta para a linha 17, coluna 192, de um arquivo só.
- O mapa de outra versão mostra uma linha errada, e com ar de certeza.
- Limpe o relatório antes de enviar: nome, telefone e token não vão.

## monitorar-depois-de-publicar-no-react-native
- Compare sempre com a versão anterior, no mesmo dia da semana.
- O Google esconde da busca quem falha demais: 1,09% das pessoas por dia.
- Um aplicativo sem falha nenhuma pode estar quebrado: olhe também as encomendas.
- Alarme bom tem dono, limite e resposta combinada.
- As avaliações da loja são um sensor lento e valioso.

## atualizar-a-versao-do-react-native
- No Expo, uma versão do SDK fixa a do React Native e a das bibliotecas.
- Suba um SDK por vez, mesmo que faltem três.
- Deixe o `expo install --fix` escolher as versões das bibliotecas.
- Leia a lista de quebras antes de mexer no código.
- Quem para no tempo é barrado pelas lojas, e não pelo React Native.

## cheat-sheet-de-react-native
- Todo texto vai dentro de `Text`.
- O padrão é coluna, sem unidade: `padding: 16` são 16 pontos.
- Lista longa é `FlatList` ou FlashList, e não `map` dentro de `ScrollView`.
- Desempenho se mede em pacote de produção, e não no de desenvolvimento.

## cheat-sheet-do-expo-e-da-eas
- `npx expo` cuida do projeto no seu computador.
- `eas` conversa com os servidores da Expo e pede conta.
- Biblioteca se instala com `npx expo install`, e não com `npm install`.
- Na dúvida, `npx expo-doctor`.

## feirinha-sem-internet-com-react-native
- Cinco mil produtos no aparelho, com busca, sacola e encomenda, mesmo sem sinal.
- Cinco perigos guiam o desenho: sinal, resposta perdida, estoque, morte no meio e volume.
- O servidor decide o estoque, e a pessoa combina antes o que fazer se faltar.
- O projeto inteiro roda no seu computador: servidor, testes e versão web.

## feirinha-sem-internet-com-react-native-arquitetura
- O domínio e a aplicação não importam React, Expo nem SQLite.
- As portas dizem o que a aplicação precisa, com as garantias escritas.
- A sacola responde da memória e grava no aparelho em seguida.
- Um arquivo só, a montagem, escolhe as peças de verdade.

## feirinha-sem-internet-com-react-native-dominio
- Uma função só muda a encomenda, e evento fora de hora não faz nada.
- O item guarda o preço que a pessoa viu, e não o de agora.
- A pessoa combina antes o que fazer se faltar produto.
- Preço que sobe sempre pergunta; preço que cai é cobrado menor.

## feirinha-sem-internet-com-react-native-fila
- Encomenda e carta entram na mesma transação: ou as duas, ou nenhuma.
- Quem entrega pega a carta emprestada por trinta segundos.
- A ordem vale dentro de cada encomenda, e não na fila inteira.
- As escritas fazem fila, porque a conexão com o banco é uma só.

## feirinha-sem-internet-com-react-native-conflitos
- O celular pede, e só o servidor vende.
- A mesma chave recebe a mesma resposta, sem separar o produto de novo.
- Uma proposta aceita vira pedido novo, e pode ser recusada de novo.
- O cancelamento vale até quando chega antes do pedido.

## feirinha-sem-internet-com-react-native-lista
- O aparelho pede ao servidor só o que mudou desde a última marca.
- Mil produtos entram no banco em um comando só.
- A página seguinte começa depois do último nome, e não na posição 40.
- O produto que não mudou continua o mesmo objeto, e a linha dele fica quieta.

## feirinha-sem-internet-com-react-native-desempenho
- As duas versões usam o mesmo servidor, o mesmo SQLite e a mesma medição.
- O maior ganho veio de fazer menos: gravar menos vezes e desenhar menos linhas.
- Reabrir o aplicativo ficou igual, e dizemos por quê.
- São números de Node e de Chromium: servem para comparar, e não para prometer.

## feirinha-sem-internet-com-react-native-testes-e-entrega
- Quase todos os testes rodam no Node, com SQLite e servidor de verdade.
- O teste de caos sorteia falhas e confere se as contas fecham no fim.
- Plantamos seis defeitos, e os testes acharam os seis.
- A versão web provou o caminho inteiro, com o banco de verdade.
