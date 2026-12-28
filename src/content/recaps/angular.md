## o-que-e-angular
- O Angular é um framework para construir aplicações web com TypeScript.
- Rotas, formulários, requisições e testes já vêm no pacote oficial.
- A tela é feita de componentes, e os dados vivem em signals.
- Compensa mais em aplicações grandes e em times com várias pessoas.
- Esta trilha usa o Angular 22.

## primeiro-projeto-angular
- O comando npm init @angular@latest cria o projeto e faz algumas perguntas.
- O ng serve liga o servidor de desenvolvimento na porta 4200.
- Ao salvar um arquivo, a página se atualiza sozinha.
- O ng build gera os arquivos que vão para a internet.

## angular-cli
- O ng é o comando da CLI, e já vem instalado dentro do projeto.
- ng serve desenvolve, ng test testa e ng build monta para publicar.
- ng generate cria componentes, serviços e outros arquivos no padrão certo.
- ng add instala um pacote e já o configura; ng update cuida das versões.

## estrutura-do-projeto-angular
- O seu código mora em src/app; o resto é configuração.
- O main.ts liga a aplicação e o app.config.ts reúne os ajustes dela.
- O angular.json diz à CLI como servir, montar e testar.
- Desde a versão 20, os arquivos não levam mais .component ou .service no nome.

## inicializacao-do-angular
- O bootstrapApplication recebe o componente principal e a configuração.
- O app.config.ts lista os recursos ligados, um por função provide.
- O provideAppInitializer roda uma tarefa antes da primeira tela.
- Se a tarefa devolver uma promessa, o Angular espera por ela.

## ferramentas-do-angular
- O Angular Language Service dá sugestões e erros dentro do HTML.
- O Angular DevTools mostra componentes, signals e injetores no navegador.
- O compilador confere os tipos também nos templates.
- A CLI tem um servidor MCP para assistentes de IA consultarem a documentação atual.

## componentes-no-angular
- Um componente é uma classe com @Component, um seletor e um template.
- O seletor vira a etiqueta que os outros componentes usam.
- Quem usa um componente precisa listá-lo em imports.
- Todo componente é standalone por padrão: não precisa de NgModule.
- Comece com um arquivo só e separe o HTML quando ele crescer.

## interpolacao-no-angular
- Entre chaves duplas vai uma expressão, e o resultado vira texto.
- Para ler um signal no template, chame-o com parênteses.
- null e undefined aparecem como texto vazio.
- Contas longas ficam na classe, com computed.
- O texto é escapado: HTML vindo de fora não é executado.

## propriedades-no-template-do-angular
- Colchetes em volta do nome dizem que o valor é uma expressão.
- Sem colchetes, o valor é um texto fixo.
- O Angular liga a propriedade do elemento, e não o atributo do HTML.
- Para atributos sem propriedade, use o prefixo attr.

## classes-e-estilos-no-angular
- Use [class.nome] para ligar ou desligar uma classe.
- Use [class] com objeto ou lista para várias de uma vez.
- Use [style.largura.px] só para valores que nascem do dado.
- Prefira class e style a ngClass e ngStyle em código novo.

## eventos-no-angular
- Parênteses em volta do nome do evento ligam um método a ele.
- O $event carrega os detalhes do que aconteceu.
- Filtros como keydown.enter escutam uma tecla só.
- Dê ao método o nome do que ele faz, e não do evento.

## variaveis-no-template-do-angular
- O @let dá nome a uma expressão e se atualiza com ela.
- Não dá para mudar um @let: ele só acompanha.
- O jogo da velha dá um apelido a um elemento ou componente.
- Os dois só valem dentro do bloco em que foram criados.

## if-no-angular
- O @if cria o conteúdo quando a condição vale e o remove quando deixa de valer.
- @else if e @else cobrem os outros casos.
- Com "; as nome" você guarda o resultado da condição.
- Remover do DOM apaga o estado do que estava dentro.

## for-e-track-no-angular
- O @for desenha o bloco uma vez para cada item da lista.
- O track é obrigatório e deve usar um identificador único.
- Com o track certo, o Angular move os elementos em vez de recriá-los.
- O @empty mostra algo quando a lista está vazia.

## switch-no-angular
- O @switch compara um valor com cada @case, usando três iguais.
- Só um caso aparece, e não existe break.
- Casos seguidos dividem o mesmo conteúdo.
- @default never faz o compilador cobrar os casos esquecidos.

## signals-no-angular
- Um signal é uma caixa com um valor dentro, que avisa quando muda.
- Para ler, chame com parênteses. Para trocar, use set ou update.
- Quem lê um signal no template passa a acompanhá-lo.
- Uma propriedade comum muda sem avisar, e a tela pode ficar velha.
- Exponha com asReadonly o que os outros só devem ler.

## signals-com-objetos-e-listas
- O signal compara o valor novo com o antigo e só avisa se forem diferentes.
- push e atribuição a um campo mexem no mesmo objeto, e nada é avisado.
- Crie uma cópia com a mudança: use três pontos, map e filter.
- Para um objeto dentro do outro, copie cada nível do caminho.

## computed-no-angular
- O computed cria um valor a partir de outros signals.
- Ele guarda o resultado e só recalcula quando uma entrada muda.
- A conta só roda quando alguém lê o resultado.
- É só de leitura: não existe set.
- Dentro dele, apenas calcule. Nada de salvar, buscar ou trocar outros signals.

## effect-no-angular
- O effect roda uma vez no início e de novo quando um signal lido muda.
- Serve para falar com o mundo de fora, como localStorage e bibliotecas de gráfico.
- Para calcular um valor, use computed, e não effect.
- O onCleanup desfaz o que a execução anterior deixou.
- Ele nasce no construtor e morre junto com o componente.

## linked-signal
- O linkedSignal começa com um valor calculado, como o computed.
- Você pode trocá-lo com set e update, como um signal.
- Quando a origem muda, a conta roda de novo e a troca manual é descartada.
- Com source e computation, dá para olhar o valor anterior e mantê-lo.

## untracked-e-igualdade-no-angular
- untracked lê um signal sem criar dependência.
- Por padrão, um valor é novo quando Object.is diz que é diferente.
- A opção equal troca essa comparação pela sua.
- Trocar por um valor igual não avisa ninguém.

## deteccao-de-mudancas-no-angular
- Detectar mudanças é comparar o que o template pede com o que está na tela.
- Desde a versão 22, OnPush é o padrão: só se confere quem foi avisado.
- Avisam: signal lido no template, entrada nova, evento do componente e markForCheck.
- Eager é o modo antigo, que confere o componente sempre.

## angular-sem-zonejs
- O Zone.js espionava timers, cliques e respostas para disparar a conferência.
- Desde a versão 21, projetos novos nascem sem ele.
- Sem o Zone.js, quem avisa são os signals, os eventos e o markForCheck.
- Um dado comum mudado num setTimeout não aparece mais na tela.
- Projetos antigos podem continuar com ele e migrar aos poucos.

## input-no-angular
- input declara o que o componente aceita receber de quem o usa.
- input.required faz a montagem falhar se o pai esquecer.
- Uma entrada é um signal só de leitura.
- transform converte o que chega, como texto em número.
- Os dados descem do pai para o filho, nunca ao contrário.

## output-no-angular
- output declara um aviso que o componente pode dar.
- emit dispara o aviso e pode levar um dado junto.
- O pai escuta com parênteses e recebe o dado em $event.
- O aviso não sobe sozinho: só o pai direto escuta.

## model-no-angular
- model cria uma entrada que o filho também pode trocar.
- O pai liga com colchetes e parênteses juntos, e passa o signal sem chamá-lo.
- Por baixo, é uma entrada mais uma saída com o final Change.
- Use em componentes cuja função é editar um valor.

## projecao-de-conteudo-no-angular
- ng-content marca onde entra o que foi escrito entre as etiquetas.
- Com select, cada pedaço vai para o seu lugar.
- O texto dentro de ng-content é o padrão, usado se nada vier.
- O conteúdo pertence a quem o escreveu, e não à moldura.

## ng-template-no-angular
- O que está em ng-template não vai para a página sozinho.
- ngTemplateOutlet desenha o molde no lugar escolhido.
- O molde pode receber dados com let-nome.
- ng-container agrupa sem criar elemento na página.

## elemento-host-no-angular
- O host é a etiqueta do componente na página, como app-botao.
- A propriedade host liga classes, atributos e eventos a ela.
- Prefira host a HostBinding e HostListener.
- window: e document: escutam a página inteira e se desligam sozinhos.

## consultas-no-angular
- viewChild acha algo no template do próprio componente.
- contentChild acha algo que veio entre as etiquetas.
- O resultado é um signal, e vale undefined quando não há nada.
- Mexa no DOM só depois de desenhado, com afterNextRender.
- Antes de usar, veja se um dado ou evento não resolve.

## ciclo-de-vida-no-angular
- Construtor, ngOnInit, depois do desenho e destruição são os momentos que mais importam.
- No ngOnInit, as entradas já chegaram.
- afterNextRender roda com a página pronta e nunca no servidor.
- DestroyRef e ngOnDestroy servem para desligar o que ficou ligado.
- Com signals, boa parte dos ganchos antigos deixou de ser necessária.

## componentes-dinamicos-no-angular
- NgComponentOutlet desenha o componente guardado numa variável.
- Um dicionário liga cada tipo de dado ao seu componente.
- ViewContainerRef cria componentes pelo código, com inputBinding e outputBinding.
- Para poucos casos conhecidos, @switch continua mais claro.

## diretivas-no-angular
- Uma diretiva é uma classe que age sobre um elemento que já existe.
- Um componente é uma diretiva com template.
- O seletor entre colchetes liga a diretiva pelo nome de um atributo.
- hostDirectives embute diretivas prontas dentro de um componente.

## diretivas-estruturais-no-angular
- O asterisco transforma o elemento num molde, sem criar nada na tela.
- A diretiva recebe o molde e o lugar, e decide quando criar a cópia.
- Para condição e lista comuns, use os blocos @if e @for.
- ngTemplateContextGuard ensina o compilador a conferir os tipos.

## pipes-no-angular
- O pipe recebe um valor, devolve outro e não altera o original.
- Dois-pontos passam opções, e vários pipes podem ser encadeados.
- Sem configurar o idioma, tudo sai no formato dos Estados Unidos.
- Registre pt-BR com LOCALE_ID e os dados do idioma.

## pipe-personalizado-no-angular
- Um pipe é uma classe com @Pipe e o método transform.
- Pipes são puros: rodam de novo só quando a entrada muda.
- Trocar um item dentro da mesma lista não faz o pipe rodar.
- Deixe a conta numa função comum e o pipe só a chama.

## servicos-no-angular
- Um serviço guarda dados e regras que não pertencem a uma tela só.
- @Service cria um exemplar único para o aplicativo inteiro.
- O componente pede o serviço com inject, e nunca com new.
- Antes da versão 22, escrevia-se @Injectable com providedIn root.

## injecao-de-dependencia-no-angular
- A classe declara do que precisa, e o Angular entrega.
- O injetor guarda os exemplares e as receitas para criá-los.
- Trocar a peça real por uma de teste não muda a classe.
- Pedir algo que ninguém ensinou a criar dá o erro NG0201.

## providers-no-angular
- Um provider liga um pedido a uma entrega.
- useClass entrega outra classe, e useValue entrega algo já pronto.
- useFactory decide na hora, e useExisting cria um apelido.
- No app.config, a receita vence a que veio dentro do serviço.

## tokens-de-injecao-no-angular
- Uma interface some depois da montagem, e por isso não serve de pedido.
- O InjectionToken é um objeto que representa o pedido e carrega o tipo.
- Com factory, o token já vem com um valor padrão.
- Com multi, várias peças respondem ao mesmo pedido, numa lista.

## hierarquia-de-injetores-no-angular
- O pedido começa no componente e sobe até a raiz.
- Quem estiver mais perto entrega, e a busca para ali.
- providers num componente cria um exemplar por componente na tela.
- O exemplar morre junto com o componente que o criou.

## contexto-de-injecao-no-angular
- inject funciona nos campos, no construtor e nas funções que o Angular chama.
- Num clique ou depois de um await, ele dá o erro NG0203.
- A saída comum é pedir num campo e usar depois.
- injectAsync baixa um serviço pesado só quando ele é preciso.

## observables-no-angular
- Um Observable pode entregar zero, um ou muitos valores.
- Nada acontece até alguém chamar subscribe.
- Ele termina de um de três jeitos, que são completar, dar erro ou ser cancelado.
- Para estado na tela use signals, e para acontecimentos no tempo use RxJS.

## operadores-do-rxjs
- Um operador recebe um fluxo e devolve outro, sem mexer no original.
- pipe encaixa os operadores na ordem em que o valor passa.
- tap serve para espiar, sem mudar o valor.
- combineLatest acompanha fontes vivas, e forkJoin espera todas terminarem.

## subjects-no-angular
- Um Subject é um fluxo em que você solta os valores com next.
- Todos os assinantes ouvem o mesmo valor, na mesma hora.
- O BehaviorSubject guarda o último, e o ReplaySubject guarda vários.
- Para guardar estado, hoje um signal faz esse papel melhor.

## switchmap-e-companhia
- Os quatro trocam cada valor por um fluxo novo, e diferem no que fazem com o anterior.
- switchMap cancela o anterior e serve para busca.
- concatMap faz fila, e mergeMap faz todos juntos.
- exhaustMap ignora os novos enquanto está ocupado e serve para salvar.

## inscricoes-no-angular
- Um fluxo que não termina continua rodando depois que o componente some.
- toSignal e o pipe async assinam e cancelam sozinhos.
- takeUntilDestroyed cancela uma assinatura feita à mão.
- Chamadas HTTP terminam sozinhas, mas ainda podem responder tarde.

## rxjs-com-signals-no-angular
- toSignal transforma um fluxo em signal e cancela a assinatura sozinho.
- toObservable transforma um signal em fluxo, para usar operadores.
- Sem valor inicial, o signal começa como undefined.
- Signals cuidam do estado, e o RxJS cuida do tempo.

## httpclient-no-angular
- O HttpClient já vem pronto e basta pedi-lo com inject.
- Os métodos devolvem um Observable, e nada sai sem assinatura.
- O tipo entre sinais de menor e maior é uma promessa sua, não uma conferência.
- Guarde as chamadas num serviço por assunto.

## salvar-dados-no-angular
- post cria, put troca tudo, patch muda uma parte e delete exclui.
- A gravação só acontece quando alguém assina.
- Trave o botão enquanto grava, para o clique duplo não criar dois.
- Depois de gravar, recarregue a lista ou ajuste-a com a resposta.

## interceptadores-no-angular
- Um interceptador vê toda chamada, antes de sair e depois de voltar.
- O pedido não se altera, e por isso se faz uma cópia com clone.
- A ordem da lista é a ordem em que eles agem na ida.
- Envie o token só para a sua API.

## resource-no-angular
- resource refaz a busca sozinho quando o parâmetro muda.
- Ele traz o valor, o erro e o carregamento em signals.
- Leia o valor só depois de hasValue, porque no erro a leitura falha.
- Se params devolver undefined, nada é buscado.

## http-resource-no-angular
- httpResource é um resource que usa o HttpClient por baixo.
- Mudou um signal do endereço, ele cancela e busca de novo.
- Ele sai na hora, sem esperar ninguém assinar.
- Serve para ler, e para gravar use o HttpClient direto.

## busca-com-espera-no-angular
- Sem espera, cada tecla vira uma ida ao servidor.
- Entre 200 e 400 milissegundos costuma bastar.
- debounced faz isso com signals, e ainda é experimental.
- Com RxJS, debounceTime faz o mesmo e é estável.

## erros-de-http-no-angular
- Todo erro chega como HttpErrorResponse, com o status.
- Status 0 quer dizer que nem houve resposta.
- Tente de novo só leituras, e só em falhas passageiras.
- Traduza o erro no serviço, para a tela mostrar algo útil.

## tratamento-de-erros-no-angular
- Trate os erros esperados onde eles acontecem.
- O ErrorHandler recebe o que sobrou, para registrar.
- O bloco @boundary isola um trecho da tela que pode quebrar.
- @boundary é prévia para desenvolvedores na versão 22.

## rotas-no-angular
- Uma rota liga um endereço a um componente.
- O router-outlet marca onde a tela da rota aparece.
- A primeira rota que combina vence, e a ordem importa.
- O caminho com dois asteriscos fica por último e pega o resto.

## navegacao-no-angular
- routerLink cria um link de verdade, que abre em outra aba.
- Com barra no começo o caminho é absoluto, e sem barra é relativo.
- router.navigate serve para ir depois de salvar ou de entrar.
- routerLinkActive marca no menu a página atual.

## parametros-de-rota-no-angular
- Dois-pontos no caminho marcam um pedaço que varia.
- Com withComponentInputBinding, o parâmetro chega como input.
- O valor sempre chega como texto, e se converte com transform.
- Mudou só o número, o componente é reaproveitado.

## filtros-na-url-com-angular
- O que vem depois da interrogação são dados opcionais da tela.
- O endereço é a fonte do filtro, e o componente só o lê.
- Com merge, você muda um filtro sem apagar os outros.
- Passar null remove o parâmetro do endereço.

## rotas-aninhadas-no-angular
- children lista as telas que aparecem dentro da tela mãe.
- A tela mãe precisa do seu próprio router-outlet.
- Um caminho filho vazio é o que abre primeiro.
- Uma rota mãe sem caminho serve só para dar um layout.

## carregamento-sob-demanda-no-angular
- loadComponent baixa uma tela, e loadChildren baixa um grupo de rotas.
- O primeiro acesso fica mais leve, e o segundo clique pode demorar.
- O pré-carregamento busca as outras telas com calma, depois.
- Um import comum no topo do arquivo desfaz o ganho.

## guards-no-angular
- Um guard devolve true, false ou outro endereço.
- canMatch evita até baixar o código da tela.
- canDeactivate protege contra sair sem salvar.
- Guard é conforto da tela, e quem protege os dados é o servidor.

## resolvers-no-angular
- Um resolver busca dados enquanto a tela antiga ainda aparece.
- O resultado chega ao componente como uma entrada.
- Se ele falhar, a navegação falha, e é preciso tratar.
- Em muitas telas, abrir já e mostrar o carregamento é melhor.

## titulos-e-transicoes-no-angular
- title na rota muda o título da aba.
- Uma TitleStrategy põe o nome do site em todos os títulos.
- withInMemoryScrolling volta ao topo ou à posição anterior.
- withViewTransitions suaviza a troca, onde o navegador permitir.

## formularios-no-angular
- Signal Forms é o caminho para código novo, estável desde a versão 22.
- Formulários reativos estão na maioria dos projetos existentes.
- Formulários por template moram no HTML e servem para o que é pequeno.
- Para um campo solto, um signal e um evento já bastam.

## signal-forms
- Os dados ficam num signal comum, que você já sabe usar.
- form cria uma árvore com o mesmo desenho dos dados.
- O campo sem parênteses é o caminho, e com parênteses é o estado.
- Comece todo campo com um valor, e nunca com undefined.

## validacao-com-signal-forms
- As regras ficam na segunda parte do form, todas juntas.
- Cada regra leva a sua mensagem, já em português.
- Mostre o erro só depois que a pessoa saiu do campo.
- Regras entre dois campos usam valueOf.

## envio-com-signal-forms
- formRoot cuida do envio e impede a página de recarregar.
- A ação só roda quando nenhuma regra falhou.
- submitting diz se há um envio em curso, para travar o botão.
- Erros do servidor voltam para o campo certo.

## listas-em-formularios-no-angular
- Acrescentar uma linha é acrescentar um item na lista do signal.
- Cada item da lista vira um campo, com estado próprio.
- applyEach escreve as regras uma vez e aplica em todas as linhas.
- No for, acompanhe pelo próprio campo, e não pela posição.

## controles-personalizados-no-angular
- Um model chamado value faz do componente um campo de valor.
- Um model chamado checked faz dele um campo de marcar.
- Erros, travado e obrigatório chegam como entradas opcionais.
- No sistema antigo, o mesmo papel era do ControlValueAccessor.

## formularios-reativos-no-angular
- O formulário é um objeto que você monta na classe.
- FormControl é um campo, FormGroup é um grupo e FormArray é uma lista.
- As regras entram na criação de cada controle.
- As mudanças chegam por Observables, e não por signals.

## formularios-por-template-no-angular
- ngModel liga um campo a uma propriedade, nos dois sentidos.
- As regras são os atributos do HTML, como required e minlength.
- Todo campo dentro de um form precisa do atributo name.
- Serve para poucos campos e perde força quando cresce.

## estado-no-angular
- Estado é tudo o que a tela precisa lembrar.
- Guarde cada dado no lugar mais perto de quem o usa.
- Dado do servidor é uma cópia, e pede cuidado diferente.
- Um serviço com signals resolve a maioria dos projetos.

## signal-store
- O SignalStore monta um serviço a partir de blocos.
- withState guarda, withComputed calcula e withMethods age.
- patchState muda só o que você passar.
- De fora, ninguém altera o estado direto.

## entidades-e-features-no-signal-store
- withEntities guarda uma lista de itens com id.
- Há funções prontas para incluir, trocar e remover um item.
- signalStoreFeature transforma um trecho repetido num bloco seu.
- rxMethod liga o store ao tempo, com espera e cancelamento.

## ngrx-store
- A tela conta o que aconteceu, e não o que mudar.
- O reducer é uma função pura que calcula o novo estado.
- Effects conversam com o servidor e contam o resultado.
- Vale em times grandes, e pesa em projetos pequenos.

## persistir-estado-no-angular
- Recarregar a página apaga todos os signals.
- Um effect grava o valor sempre que ele muda.
- Ao ler, desconfie, porque o dado pode ser velho ou inválido.
- Nada secreto vai para o localStorage.

## estilos-de-componente-no-angular
- O CSS do componente só alcança o HTML do template dele.
- O que vale para o site inteiro fica no styles.css.
- Variáveis CSS são a ponte oficial entre pai e filho.
- Evite ng-deep, porque ele vaza para o resto da página.

## animacoes-no-angular
- animate.enter põe uma classe quando o elemento chega.
- animate.leave segura o elemento até a despedida acabar.
- A animação em si é CSS comum.
- O pacote antigo, @angular/animations, está obsoleto.

## angular-material
- É a biblioteca visual mantida pela equipe do Angular.
- Cada componente é importado separado, onde for usado.
- O tema se define uma vez, com mat.theme, e vira variáveis CSS.
- Se o desenho da empresa for muito diferente, o CDK pode servir melhor.

## angular-cdk
- O CDK traz comportamento pronto, sem cor nem forma.
- A rolagem virtual desenha só as linhas visíveis.
- Arrastar e soltar funciona com três diretivas e uma função.
- O Angular Material é feito em cima dele.

## angular-aria
- São diretivas sem visual, para padrões como abas, menu e lista.
- Setas, Home, End, foco e atributos ARIA vêm prontos.
- O HTML e o CSS são inteiramente seus.
- Para um botão ou um campo comum, o HTML já basta.

## acessibilidade-no-angular
- Comece pelo HTML certo, e só depois pense em ARIA.
- Ao trocar de tela, leve o foco para o título novo.
- Mudanças silenciosas precisam ser anunciadas.
- O lint do Angular aponta vários erros no template.

## desempenho-no-angular
- Separe dois problemas: abrir devagar e travar no uso.
- Meça sempre com o build de produção.
- O Profiler mostra qual componente demora.
- Conta pesada vai para um web worker.

## defer-no-angular
- O que está no bloco sai do arquivo principal.
- Um gatilho diz a hora: ao aparecer, ao clicar, depois de um tempo.
- Reserve o espaço no placeholder para a página não pular.
- Não adie o que já aparece na primeira tela.

## tamanho-do-pacote-no-angular
- O número que importa é o inicial, já comprimido.
- O orçamento faz o build falhar quando o site engorda.
- O arquivo de estatísticas mostra quem ocupa espaço.
- O que ninguém importa fica de fora sozinho.

## imagens-no-angular
- Troque src por ngSrc e informe largura e altura.
- Marque com priority a imagem principal da tela.
- As outras só descem quando chegam perto da tela.
- Um loader pede ao serviço de imagens o tamanho certo.

## ssr-no-angular
- Sem SSR, o navegador recebe uma página vazia e monta tudo.
- Com SSR, o HTML já chega com o conteúdo.
- O resultado das buscas viaja junto, sem repetir o pedido.
- Em produção, diga quais domínios o servidor aceita.

## modos-de-renderizacao-no-angular
- Prerender monta uma vez, no build, e serve arquivos.
- Server monta a cada visita.
- Client deixa tudo para o navegador.
- Cada rota escolhe o seu modo.

## hidratacao-no-angular
- Hidratar é ligar os eventos no HTML que já está na tela.
- O servidor e o navegador precisam montar o mesmo HTML.
- No servidor não existe window nem localStorage.
- O clique feito cedo demais não se perde.

## hidratacao-incremental-no-angular
- O bloco aparece pronto e fica dormindo.
- Um gatilho hydrate diz quando acordar.
- O código daquele pedaço só desce nessa hora.
- Quem nunca precisa de clique pode dormir para sempre.

## testes-no-angular
- O corredor de testes padrão é o Vitest.
- O TestBed monta um pedacinho de Angular para o teste.
- Teste o que a pessoa vê e faz, e não os detalhes de dentro.
- Muitos testes pequenos, alguns de telas, poucos de ponta a ponta.

## testar-componentes-no-angular
- Monte com createComponent e espere com whenStable.
- Clique e digite nos elementos, sem chamar métodos da classe.
- Confira o texto que apareceu.
- Entradas e saídas se ligam na hora de montar.

## testar-servicos-no-angular
- TestBed.inject entrega o serviço pronto, com as dependências.
- Troque o vizinho com providers, igual na aplicação.
- Cada teste começa com tudo novo.
- Relógio falso evita esperar o tempo de verdade.

## testar-http-no-angular
- Nenhum pedido sai da máquina.
- expectOne confere que houve um pedido, e só um.
- flush responde, com dados ou com erro.
- verify garante que nada ficou sem resposta.

## testar-rotas-no-angular
- Use as rotas de verdade da aplicação no teste.
- RouterTestingHarness navega e entrega a tela.
- Teste o guard pelo resultado, a tela em que a pessoa caiu.
- O RouterTestingModule é o jeito antigo.

## harnesses-no-angular
- O harness conhece o HTML de dentro, e o teste não.
- O Material já traz um harness para cada componente.
- Ele espera a tela se atualizar por conta própria.
- Escreva o seu para componentes usados em muitos lugares.

## testes-e2e-no-angular
- O teste usa o site montado, como a pessoa usa.
- O ng e2e não traz ferramenta, e pergunta qual você quer.
- Ache os elementos pelo papel e pelo nome.
- Faça poucos, para os caminhos que dão prejuízo se quebrarem.

## seguranca-no-angular
- O texto entre chaves duplas nunca vira código.
- O innerHTML passa por uma limpeza automática.
- O bypassSecurityTrust desliga a proteção, então use quase nunca.
- Tudo que vai para o navegador pode ser lido por qualquer pessoa.

## autenticacao-no-angular
- A sessão mora num serviço, com um signal.
- O guard decide a tela, e o interceptador trata a sessão vencida.
- Prefira cookie HttpOnly, que o JavaScript não lê.
- Papel escondido na tela não substitui a checagem no servidor.

## internacionalizacao-no-angular
- O atributo i18n marca o que deve ser traduzido.
- O extract-i18n junta tudo num arquivo.
- O build gera uma cópia do site para cada idioma.
- Datas, números e moeda acompanham sozinhos.

## pwa-com-angular
- Um comando deixa o site instalável.
- O service worker guarda os arquivos e responde sem rede.
- A versão nova só entra na próxima abertura, então avise.
- Só funciona no build de produção, com HTTPS.

## organizacao-de-projeto-angular
- Separe por assunto, como agenda e pets, e não por tipo de arquivo.
- O que muda junto mora junto, inclusive o teste.
- Um assunto não entra na cozinha do outro.
- O lint vigia a regra no lugar das pessoas.

## bibliotecas-no-angular
- Biblioteca é código sem aplicação, feito para ser importado.
- Só o que está no public-api.ts é visível de fora.
- Angular entra como dependência de quem usa.
- Só publique quando houver mais de um interessado.

## monorepo-com-angular
- Um workspace do Angular aceita várias aplicações e bibliotecas.
- Uma mudança atravessa todas num só commit.
- A versão do Angular é a mesma para todos.
- O Nx ajuda quando o build de tudo fica demorado.

## angular-elements
- O componente vira uma etiqueta do próprio navegador.
- Entradas viram atributos, e saídas viram eventos.
- Serve para levar uma peça a um site que não é Angular.
- O Angular vai junto, então pese o tamanho.

## build-do-angular
- O ng build já usa a configuração de produção.
- Cada configuração muda só o que for diferente.
- Os arquivos de ambiente são escolhidos na hora do build.
- Nada de segredo, porque tudo vai para o navegador.

## deploy-do-angular
- Sem SSR, publicar é copiar a pasta browser.
- Endereço sem arquivo precisa devolver o index.html.
- Arquivos com código no nome ficam guardados, e o index não.
- Com SSR, é preciso um servidor Node ligado.

## ng-update
- Sai uma versão principal por ano, com dois anos de suporte.
- O ng update troca os pacotes e adapta o seu código.
- Suba uma versão principal por vez.
- Testes verdes antes e depois são a sua segurança.

## angularjs-e-angular
- AngularJS é a versão 1, sem suporte desde o fim de 2021.
- Angular é da 2 em diante, reescrito do zero.
- Um tutorial com $scope é do antigo.
- Não existe atualização automática de um para o outro.

## ngmodules-no-angular
- Projeto novo não precisa de NgModule.
- Você ainda vai encontrar muitos em código existente.
- Em declarations fica o que é do grupo, e em exports, o que ele empresta.
- Um comando converte tudo em três passos.

## sintaxe-antiga-do-angular
- O código antigo funciona, e você precisa saber ler.
- Quase tudo tem um conversor automático.
- Converta uma coisa por vez, com testes no meio.
- O conversor pula o que não tem certeza, e avisa.

## angular-react-ou-vue
- Os três servem para quase todo projeto.
- O Angular decide por você, e o React deixa decidir.
- O Vue fica no meio, com um núcleo oficial menor.
- O que o time já sabe costuma pesar mais que tudo.

## erros-comuns-no-angular
- Todo erro do Angular tem um código, e o código tem uma página.
- Is not a known element quase sempre é um import que falta.
- Tela parada costuma ser um campo comum, sem signal.
- Leia a primeira mensagem, porque as outras são consequência.

## projeto-clinica-com-angular
- Três partes: a lista, o formulário, e os testes com a publicação.
- Uma API de mentira dentro do projeto dispensa servidor.
- Um serviço guarda a busca, e a tela só mostra.
- No fim desta parte, a agenda aparece e se filtra por nome.

## projeto-clinica-agendamento-com-angular
- O formulário nasce de um signal com os dados vazios.
- O horário ocupado aparece ao lado do campo da hora.
- Deu certo, a pessoa volta para a agenda atualizada.
- Sair com o formulário pela metade pede confirmação.

## projeto-clinica-testes-e-publicacao-com-angular
- Os testes usam a aplicação inteira, com a API de mentira.
- Cada teste conta um caminho da pessoa.
- A máquina confere tudo antes de publicar.
- Trocar para a API real é apagar o interceptador.

## cheat-sheet-de-angular
- Signal se lê com parênteses, no template e na classe.
- Entradas descem com input, avisos sobem com output.
- Valor calculado é computed. Efeito para fora é effect.
- Usou uma peça no template? Ela precisa estar no imports.

## cheat-sheet-de-rxjs-rotas-e-formularios-no-angular
- Uma rota sem loadComponent vai para o pacote inicial.
- Parâmetro da rota chega como entrada do componente.
- Formulário novo nasce de um signal.
- Na dúvida entre operadores, troque com switchMap e enfileire com concatMap.

## central-de-emergencias-com-angular
- O painel mostra cinco mil chamados abertos, em ordem de urgência, mudando a cada instante.
- Cinco perigos guiam o desenho: avalanche, tempo, silêncio, disputa e curiosos.
- A urgência sobe sozinha quando a espera aumenta, sem ninguém avisar.
- Na medição final, a tela ocupada caiu de 99% para 8% num processador lento.

## central-de-emergencias-com-angular-arquitetura
- O domínio não importa o Angular, e o servidor usa as mesmas funções que a tela.
- A função impedimento diz por que uma ação não pode ser feita, e quem pode.
- A central recebe rede e relógio por portas, e o main.ts entrega os de verdade.
- Um InjectionToken é a única ligação entre os componentes e a central.

## central-de-emergencias-com-angular-prioridades
- Cada chamado sabe a hora exata em que vai subir de nível.
- Um único despertador toca na próxima mudança, e só quem mudou é mexido.
- A lista fica sempre em ordem: tirar e pôr um item custa treze comparações, e não uma ordenação.
- O relógio que vale é o do servidor, porque o da mesa pode estar errado.

## central-de-emergencias-com-angular-signals
- Um signal por chamado faz uma mudança acordar só a linha dele.
- As notícias entram numa caixa, aberta uma vez por quadro da tela.
- Notícia velha, com versão menor, é descartada.
- Assumir um chamado espera a confirmação do servidor antes de aparecer na tela.

## central-de-emergencias-com-angular-reconexao
- O servidor dá um pulso a cada cinco segundos; doze segundos de silêncio valem como queda.
- Ao religar, o painel diz onde parou e recebe só o que perdeu.
- Se o servidor recomeçou ou já esqueceu, manda uma fotografia completa.
- A espera entre tentativas cresce e é sorteada, para ninguém bater na porta junto.

## central-de-emergencias-com-angular-lista
- A lista tem a altura de cinco mil linhas, mas só cria as que cabem na tela.
- Cada linha é posicionada com transform, conforme o seu lugar na ordem.
- O leitor de tela ouve o lugar verdadeiro, como 30 de 5000.
- Sem a janela, um signal por chamado não bastou: a tela ficou 99% ocupada.

## central-de-emergencias-com-angular-acesso
- O canMatch impede até o download do código da tela proibida.
- Esconder um botão é gentileza; quem protege é o servidor.
- O telefone de quem ligou nem sai do servidor para o telão.
- Ao sair, a central esvazia tudo o que estava na memória da página.

## central-de-emergencias-com-angular-desempenho-e-entrega
- As duas versões ouvem o mesmo servidor, com o mesmo ritmo de mudanças.
- Com 200 mudanças por segundo, a tela ocupada caiu de 99% para 8%.
- Dez vezes mais mudanças quase não alteraram o trabalho da versão rápida.
- Doze testes provocam os perigos, quatro deles num navegador de verdade.
