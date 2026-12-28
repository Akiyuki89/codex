## o-que-e-vue
- O Vue é um framework de JavaScript para construir interfaces.
- Você muda o dado, e o Vue muda a tela.
- A tela é dividida em componentes, peças que se encaixam.
- Dá para usar numa página só ou num sistema inteiro.
- Esta trilha usa o Vue 3.5 com TypeScript e a Composition API.

## primeiro-projeto-vue
- O comando npm create vue@latest monta o projeto e faz algumas perguntas.
- O npm run dev liga o servidor de desenvolvimento.
- Ao salvar um arquivo, a página se atualiza sozinha.
- O npm run build gera os arquivos que vão para a internet.

## componente-de-arquivo-unico
- Um arquivo .vue guarda um componente inteiro.
- O bloco script tem a lógica, o template tem a marcação e o style tem o visual.
- Com scoped, o estilo vale só para aquele componente.
- O navegador não lê .vue: o Vite traduz para JavaScript e CSS.

## script-setup
- Tudo o que você declara no script setup fica disponível no template.
- O código roda uma vez para cada cópia do componente.
- Componentes importados podem ser usados direto, sem registro.
- As macros, como defineProps, não precisam de import.

## estrutura-do-projeto-vue
- O index.html é a única página, com uma div vazia.
- O main.ts cria a aplicação e a coloca nessa div.
- O App.vue é o componente que contém todos os outros.
- Você passa quase todo o tempo dentro da pasta src.

## createapp-no-vue
- O createApp recebe o componente raiz e devolve a aplicação.
- O use instala complementos, como o Router e o Pinia.
- O mount coloca tudo na página e vem sempre por último.
- Cada aplicação é isolada das outras.

## ferramentas-do-vue
- No VS Code, a extensão oficial se chama Vue (Official).
- O DevTools mostra os componentes e os dados deles, ao vivo.
- O vue-tsc confere os tipos dentro dos arquivos .vue.
- O ESLint com o plugin do Vue aponta enganos típicos.

## interpolacao-no-vue
- As chaves duplas mostram um valor como texto.
- Dentro delas cabe uma expressão, não um comando.
- O Vue escapa o conteúdo: uma tag vira texto comum.
- As chaves não funcionam em atributos. Para isso existe o v-bind.

## v-bind
- O v-bind liga um atributo a um dado.
- Dois-pontos é a forma curta: :src é o mesmo que v-bind:src.
- Se o atributo e a variável têm o mesmo nome, basta escrever :src.
- Um valor falso remove atributos como disabled.
- Um objeto liga vários atributos de uma vez.

## classes-e-estilos-no-vue
- O :class aceita texto, objeto ou lista.
- No objeto, a classe entra quando o valor é verdadeiro.
- O class comum e o :class convivem no mesmo elemento.
- O :style recebe um objeto com propriedades de CSS.

## v-if-e-v-show
- O v-if cria e destrói o elemento.
- O v-show deixa o elemento lá e muda só o display do CSS.
- Use v-show para o que abre e fecha o tempo todo.
- O v-else precisa vir logo depois do v-if.

## v-for-e-key
- O v-for repete o elemento para cada item da lista.
- A key diz ao Vue quem é quem quando a lista muda.
- Use o id do dado como key, nunca a posição.
- Filtre e ordene com computed, fora do template.

## eventos-no-vue
- O v-on escuta um evento, e o arroba é a forma curta.
- O valor pode ser um comando curto ou o nome de uma função.
- Para passar um argumento, chame a função com parênteses.
- O $event dá acesso ao evento original do navegador.

## modificadores-de-evento-no-vue
- Um modificador é um ponto e uma palavra depois do evento.
- O .prevent impede o comportamento padrão do navegador.
- O .stop não deixa o evento subir para o elemento de fora.
- O .enter e o .esc filtram a tecla apertada.
- Os modificadores podem ser encadeados, e a ordem importa.

## diretivas-do-vue
- Diretiva é um atributo que começa com v- e dá uma ordem ao Vue.
- Seis delas resolvem quase tudo no dia a dia.
- O v-html insere HTML de verdade e pede muito cuidado.
- O v-once e o v-memo servem para poupar trabalho em casos raros.

## reatividade-no-vue
- Reatividade é a ligação automática entre um dado e quem o usa.
- Uma variável comum muda sem avisar ninguém.
- Com ref, o Vue sabe quem leu o dado e quando ele mudou.
- A tela, o computed e o watch são os três que reagem.

## ref-no-vue
- O ref embrulha um valor numa caixa com a propriedade value.
- No script, leia e mude pelo .value. No template, use o nome direto.
- Serve para número, texto, lista, objeto e até null.
- Objetos dentro do ref também são vigiados por dentro.

## reactive-no-vue
- O reactive deixa um objeto inteiro reativo, sem .value.
- Ele não aceita número, texto nem booleano sozinhos.
- Trocar o objeto inteiro ou desmontá-lo quebra a ligação.
- Na dúvida, use ref. É a recomendação da documentação.

## computed-no-vue
- O computed cria um valor a partir de outros valores reativos.
- Ele guarda o resultado e só recalcula quando uma entrada muda.
- Deve apenas calcular: nada de salvar, buscar ou alterar dados.
- Com get e set, dá para escrever nele também.

## watch-no-vue
- O watch executa uma ação quando o dado observado muda.
- A função recebe o valor novo e o antigo.
- Para uma propriedade, observe uma função que a devolve.
- Com immediate, ele também roda na largada.
- Limpe o que ficou pendente com onWatcherCleanup.

## watcheffect
- O watchEffect roda imediatamente, na criação.
- Ele descobre as dependências pelo que foi lido.
- Só conta o que for lido antes do primeiro await.
- Se você precisa do valor antigo, use watch.

## nexttick
- O Vue não redesenha a cada linha: ele junta as mudanças.
- Logo após mudar um dado, a página ainda está como antes.
- O nextTick devolve uma promessa cumprida depois do redesenho.
- É preciso só quando você mexe direto no elemento.

## torefs-e-tovalue
- Tirar um campo de um objeto reativo corta a ligação.
- O toRefs transforma cada campo num ref ligado ao original.
- O toRef faz isso com um campo só.
- O toValue lê um valor, um ref ou uma função, sem você saber qual é.

## como-a-reatividade-funciona
- Ao ler um dado, o Vue anota quem está lendo.
- Ao escrever, ele avisa todos os anotados.
- O ref usa get e set. O reactive usa Proxy.
- As anotações são refeitas a cada execução.
- Só há anotação quando a leitura acontece dentro de um efeito.

## reatividade-rasa-no-vue
- O shallowRef só percebe a troca do valor inteiro.
- Serve para listas enormes e para objetos de bibliotecas.
- O markRaw pede ao Vue que nunca vigie aquele objeto.
- O readonly entrega o dado para leitura, sem permitir mudança.

## v-model
- O v-model liga um campo a um dado nos dois sentidos.
- Ele é um atalho para passar o valor e escutar o input.
- O .trim corta espaços das pontas, e o .number converte para número.
- O .lazy espera a pessoa sair do campo.
- O valor inicial vem do dado, não do atributo value.

## v-model-em-cada-campo
- Uma caixa de marcar sozinha guarda verdadeiro ou falso.
- Várias caixas com o mesmo v-model enchem uma lista.
- No rádio e no select, o dado recebe o value da opção escolhida.
- Com :value, a opção pode guardar um número ou um objeto.

## formulario-completo-no-vue
- Guarde os campos num objeto só.
- Envie com submit.prevent no form, não com click no botão.
- Todo envio tem quatro estados: parado, enviando, certo e errado.
- Desligue o botão enquanto envia, para não duplicar o pedido.

## validacao-de-formularios-no-vue
- Comece pela validação que o navegador já faz.
- Calcule os erros com computed, a partir dos campos.
- Mostre o erro depois que a pessoa sai do campo.
- Ligue a mensagem ao campo com aria-describedby.
- O servidor precisa validar de novo, sempre.

## upload-de-arquivos-no-vue
- Campo de arquivo não aceita v-model: use o evento change.
- Confira tipo e tamanho antes de enviar.
- A prévia vem de URL.createObjectURL, que precisa ser liberada.
- O envio usa FormData, sem definir o Content-Type.

## componentes-no-vue
- Um componente é uma tag que você inventou.
- Cada uso cria uma cópia com dados independentes.
- Importar no script setup já basta para usar.
- Dados descem por props, e avisos sobem por eventos.

## props-no-vue
- O filho declara o que aceita com defineProps.
- O pai entrega os valores como atributos.
- O valor padrão se escreve na desestruturação.
- O filho não altera uma prop: ele avisa o pai.

## emits-no-vue
- O filho declara os avisos com defineEmits e os envia com emit.
- O pai escuta com arroba, como num evento do navegador.
- O aviso pode levar dados junto.
- Eventos de componente não sobem além do pai direto.

## definemodel
- O defineModel cria um dado de mão dupla entre pai e filho.
- Ele devolve um ref que o filho pode ler e mudar.
- Por baixo, é uma prop modelValue e um evento update:modelValue.
- Está disponível desde o Vue 3.4.

## v-model-em-componentes
- Dê um nome ao modelo para ter mais de um por componente.
- O pai escreve v-model:nome para cada um.
- Modificadores próprios chegam pela desestruturação do defineModel.
- Com get e set, o filho transforma o valor na entrada e na saída.

## slots-no-vue
- A tag slot marca onde o conteúdo do pai vai aparecer.
- O que estiver dentro do slot no filho serve de conteúdo padrão.
- Dê nomes para ter vários encaixes.
- O conteúdo enxerga os dados do pai, não os do filho.

## slots-com-escopo-no-vue
- O filho passa dados como atributos na tag slot.
- O pai recebe esses dados no v-slot e decide a aparência.
- Serve para listas, tabelas e seletores reaproveitáveis.
- Se só há lógica, sem tela, um composable costuma ser melhor.

## atributos-herdados-no-vue
- Atributos não declarados caem no elemento raiz do filho.
- Classes e estilos se somam aos que já existem.
- Com inheritAttrs false, você escolhe onde eles entram.
- Com várias raízes, é preciso usar v-bind com $attrs.

## provide-e-inject
- O provide oferece um dado a todos os descendentes.
- O inject pega o dado do antepassado mais próximo que ofereceu.
- Use uma chave tipada para não errar o nome nem o tipo.
- Ofereça o dado só para leitura e uma função para mudá-lo.

## componentes-dinamicos-no-vue
- A tag component com :is mostra o componente indicado pela variável.
- Trocar a variável destrói um e cria o outro.
- Guarde componentes em shallowRef ou em constantes.
- Um mapa de nome para componente evita uma fila de v-if.

## ciclo-de-vida-no-vue
- O script setup roda no nascimento, antes de existir elemento na página.
- O onMounted roda quando o componente já está na tela.
- O onUnmounted é a hora de desligar o que você ligou.
- Os filhos são montados antes do pai.

## refs-de-template-no-vue
- O useTemplateRef dá acesso a um elemento pelo nome no atributo ref.
- Antes de o componente entrar na página, o valor é null.
- Num componente filho, só aparece o que ele expôs com defineExpose.
- Prefira dados e props: a ref é para foco, medida, mídia e bibliotecas.

## diretivas-personalizadas-no-vue
- Uma diretiva própria age direto sobre um elemento.
- No script setup, uma variável que começa com v já vira diretiva.
- Os ganchos principais são mounted, updated e unmounted.
- Guarde o que precisa ser desligado e desligue no unmounted.

## composables
- Um composable é uma função que usa a Composition API.
- Por convenção, o nome começa com use.
- Cada chamada cria um estado separado.
- Devolva um objeto comum com refs dentro.
- Chame no nível de cima do script setup.

## composables-flexiveis
- Passar o valor de uma prop entrega uma fotografia.
- Passe uma função para manter a ligação com a prop.
- Aceite MaybeRefOrGetter e leia com toValue lá dentro.
- Leia o parâmetro dentro do computed ou do watch, não fora.

## vueuse
- O VueUse é uma coleção de composables mantida pela comunidade.
- Cobre armazenamento, tela, mouse, rede, tempo e muito mais.
- Só o que você importa vai para o pacote final.
- As funções aceitam valores, refs e funções.

## plugins-do-vue
- Um plugin é um objeto com uma função install.
- O install recebe a aplicação e as opções.
- Dentro dele você pode oferecer dados, componentes e diretivas.
- Prefira provide com um composable a variáveis globais no template.

## estilos-com-escopo-no-vue
- Com scoped, o Vue marca os elementos e o CSS só acha a marca.
- O elemento de fora do filho recebe também a marca do pai.
- O :deep alcança o que está dentro de um filho.
- O v-bind no CSS usa um dado do script como valor.

## transition-no-vue
- O Transition anima um elemento que entra ou sai da página.
- São seis classes, três na entrada e três na saída.
- Na saída, o Vue só remove depois que a animação acaba.
- O mode out-in espera um sair para o outro entrar.

## transitiongroup
- O TransitionGroup anima vários itens de um v-for.
- Cada item precisa de uma key própria, nunca o índice.
- A classe move faz os vizinhos deslizarem.
- Quem sai deve ficar absoluto para liberar o lugar.

## teleport
- O Teleport move o HTML para outro elemento, como o body.
- Dados, eventos e props continuam funcionando como antes.
- Ele resolve janelas presas por overflow e z-index.
- O elemento dialog do navegador dispensa o Teleport em muitos casos.

## keepalive
- O KeepAlive guarda o componente que sai em vez de destruí-lo.
- Texto digitado, rolagem interna e contadores voltam como estavam.
- O onActivated e o onDeactivated avisam a volta e a saída.
- Use max ou include para não guardar tudo para sempre.

## componentes-assincronos-no-vue
- O defineAsyncComponent recebe uma função que importa o arquivo.
- O código vira um arquivo separado, baixado no primeiro uso.
- Você pode mostrar algo durante a espera e em caso de falha.
- Use em partes pesadas e pouco usadas, não em botões.

## suspense-no-vue
- O Suspense mostra um conteúdo de espera até os filhos ficarem prontos.
- Ele permite usar await direto no script setup.
- Não trata erros: use onErrorCaptured.
- Ainda é marcado como experimental na documentação do Vue.

## vue-router
- O Vue Router liga cada endereço a um componente.
- O RouterView marca onde a página da vez aparece.
- O RouterLink navega sem recarregar.
- A última rota deve cuidar dos endereços que não existem.
- Em produção, o servidor precisa devolver o index.html para qualquer caminho.

## navegacao-no-vue-router
- Use RouterLink para tudo o que a pessoa clica para ir a outro lugar.
- Use router.push quando o código decide, como depois de salvar.
- O replace troca a página sem deixar rastro no histórico.
- Navegue pelo nome da rota para não repetir endereços.

## rotas-dinamicas-no-vue
- Dois-pontos no caminho criam um parâmetro.
- Com props true, o parâmetro chega como prop.
- O valor é sempre texto: converta se precisar de número.
- Ao trocar só o parâmetro, o componente é reaproveitado.

## rotas-aninhadas-no-vue
- Uma rota pode ter filhas, na lista children.
- O componente da rota mãe precisa de um RouterView próprio.
- Filha com caminho vazio é a que aparece por padrão.
- Uma mãe sem path serve só para dar um layout às filhas.

## guardas-de-rota-no-vue
- O beforeEach roda antes de toda navegação.
- Devolver nada deixa passar. Devolver uma rota redireciona. Devolver false cancela.
- Marque as rotas com meta para dizer quais são protegidas.
- O callback next está em desuso: devolva o valor.
- Guarda no navegador é conforto. Quem protege é o servidor.

## filtros-na-url-com-vue
- Filtro, busca e página ficam bem na query da URL.
- Assim o link pode ser compartilhado e o F5 não perde nada.
- Um computed com get e set liga o campo ao endereço.
- Valide o que vem da URL, porque qualquer um edita.

## carregamento-de-rotas-no-vue
- Importe as páginas com import() para dividir o pacote.
- O scrollBehavior decide onde a página nova começa.
- Troque o título da aba no afterEach.
- Uma Transition no RouterView anima a troca.

## rotas-por-arquivos-no-vue
- Um plugin do Vite lê a pasta src/pages e monta as rotas.
- Colchetes no nome do arquivo criam um parâmetro.
- Os endereços e parâmetros ganham tipos automáticos.
- Vem no Vue Router 5, em vue-router/vite.

## pinia
- O Pinia é a biblioteca oficial de estado compartilhado do Vue.
- Uma store é criada com defineStore, um nome e uma função.
- Todos os componentes que a chamam recebem a mesma store.
- Ele substituiu o Vuex, sem as mutations.

## getters-e-actions-no-pinia
- Estado é ref, getter é computed e action é função.
- Use storeToRefs para desmontar estado e getters.
- Actions podem ser desmontadas direto e podem ser async.
- Devolva todo o estado da store, senão o Pinia não o enxerga.

## persistencia-e-plugins-no-pinia
- A store vive na memória e some ao recarregar a página.
- O subscribe avisa a cada mudança de estado.
- Um plugin do Pinia recebe cada store criada.
- Guarde só o necessário e nunca segredos.

## estado-compartilhado-no-vue
- Comece pelo mais perto: um ref no próprio componente.
- Suba o dado só quando outro componente precisar dele.
- O que faz sentido num link mora na URL.
- Dados do servidor pedem cache, não uma store comum.
- Use Pinia para o que é do cliente e aparece em muitas telas.

## buscar-dados-no-vue
- Toda busca tem quatro telas: espera, erro, vazio e dados.
- O fetch não falha sozinho em 404 ou 500: confira resposta.ok.
- Se a busca depende de um valor, use watch com immediate.
- Cancele ou ignore a resposta que ficou velha.

## composable-de-busca-no-vue
- Junte dados, erro e espera num composable só.
- Receba uma função que busca, e não um endereço.
- Use watchEffect para refazer quando a entrada mudar.
- Se precisar de cache, troque por uma biblioteca.

## tanstack-query-no-vue
- Dado do servidor é uma cópia que envelhece, e pede cache.
- Cada consulta tem uma chave que a identifica.
- Se a chave muda, uma nova busca acontece.
- Depois de salvar, invalide a chave para a lista se atualizar.
- O Pinia Colada é uma alternativa feita sobre o Pinia.

## erros-no-vue
- Trate no lugar os erros que você espera, com try e catch.
- O onErrorCaptured segura a falha de uma parte da tela.
- O errorHandler é a última rede, boa para registrar.
- Devolver false no onErrorCaptured impede o erro de subir.

## typescript-no-vue
- O lang ts liga o TypeScript no script e também no template.
- Deixe o Vue inferir e escreva o tipo só quando faltar informação.
- O servidor de desenvolvimento não confere tipos.
- Quem confere é o editor e o vue-tsc, que roda no build.

## tipar-componentes-no-vue
- Descreva props com interface e reaproveite tipos importados.
- Uma união de tipos impede combinações sem sentido.
- O defineSlots documenta o que cada encaixe recebe.
- A ref de um filho ganha o tipo do que ele expôs.

## componentes-genericos-no-vue
- O atributo generic declara um tipo que o componente descobre no uso.
- O tipo liga a prop, o modelo e o slot entre si.
- Com extends, você exige um mínimo, como ter um id.
- Use só quando o tipo de entrada reaparece na saída.

## testes-no-vue
- O Vitest executa os testes e o Vue Test Utils monta os componentes.
- O jsdom imita o navegador dentro do Node.
- Um teste tem três passos: preparar, agir e conferir.
- Teste o que a pessoa vê e faz, não os detalhes de dentro.

## testar-componentes-no-vue
- Entregue props e slots na montagem.
- Aja com trigger e setValue, sempre com await.
- Confira texto, atributos e eventos emitidos.
- Evite espiar variáveis internas do componente.

## testar-composables-e-stores-no-vue
- Um composable sem ciclo de vida se testa chamando a função.
- Com onMounted ou inject, monte um componente mínimo em volta.
- Crie um Pinia novo antes de cada teste de store.
- Em componentes, o createTestingPinia troca as actions por falsas.

## testar-rotas-e-requisicoes-no-vue
- Não dependa da rede: troque o módulo da API com vi.mock.
- O flushPromises espera todas as respostas pendentes.
- Use um roteador de verdade com histórico na memória.
- Teste os quatro estados: espera, erro, vazio e dados.

## acessibilidade-no-vue
- Use o elemento certo: button para ação, link para ir.
- Ligue cada campo ao seu rótulo com useId.
- Ao trocar de rota, mova o foco e avise a mudança.
- Numa janela, o foco entra, fica preso e volta ao botão.

## seguranca-no-vue
- As chaves duplas mostram o texto como texto, nunca como código.
- O v-html desliga essa proteção: limpe o conteúdo antes.
- Confira o começo de todo link vindo de usuários.
- Nada do que está no navegador é segredo nem barreira.

## desempenho-no-vue
- Meça primeiro: a suspeita costuma estar errada.
- Separe o problema: demora para abrir ou demora ao usar.
- Props que não mudam evitam redesenhar os filhos.
- Contas caras vão em computed, não no template.

## listas-grandes-no-vue
- O peso está nos elementos da página, não na lista em memória.
- Primeiro tente paginar ou filtrar.
- A lista virtual desenha só o trecho visível.
- O v-memo evita refazer linhas que não mudaram.

## organizacao-de-projeto-vue
- Comece com as pastas do create-vue e só divida quando doer.
- Num projeto grande, agrupe por assunto, não por tipo de arquivo.
- As páginas montam, os componentes mostram, os composables pensam.
- Um assunto não mexe nas peças internas de outro.

## build-e-deploy-no-vue
- O build confere os tipos e gera a pasta dist.
- Qualquer servidor de arquivos estáticos publica a dist.
- Mande endereços desconhecidos para o index.html.
- Guarde os assets por muito tempo e o index.html, nunca.

## como-o-vue-renderiza
- O template vira uma função de JavaScript durante o build.
- A função devolve uma descrição leve da tela, o virtual DOM.
- O Vue compara a descrição nova com a anterior.
- O compilador marca o que pode mudar, e o resto nem é olhado.

## funcoes-de-renderizacao-no-vue
- A função h descreve um elemento: tipo, atributos e filhos.
- Um setup pode devolver uma função em vez de usar template.
- Slots são funções que você chama.
- Prefira o template: ele é mais claro e o compilador o otimiza.

## ssr-no-vue
- No SSR, o servidor manda o HTML pronto.
- A hidratação liga os eventos ao HTML que já está na tela.
- O servidor e o navegador precisam desenhar a mesma coisa.
- Na prática, use o Nuxt em vez de montar tudo à mão.

## vapor-mode
- O Vapor compila o componente sem virtual DOM.
- Você escreve o mesmo código e liga por componente.
- Em dezembro de 2026, ele está na versão de testes 3.6.
- Só funciona com script setup.

## options-api
- Na Options API, o componente é um objeto com seções fixas.
- O this dá acesso a dados, props e métodos.
- Ela continua funcionando no Vue 3.
- Em código novo, prefira a Composition API com script setup.

## migrar-do-vue-2
- O Vue 2 não recebe correções desde o fim de 2023.
- Passe antes pela 2.7 e troque o que já tem substituto.
- O pacote de compatibilidade avisa o que ainda falta.
- Migre as bibliotecas primeiro: são elas que travam.

## vue-ou-react
- O componente Vue roda uma vez; o do React roda a cada desenho.
- O Vue descobre sozinho de quais dados você depende.
- O React tem mais vagas e mais bibliotecas.
- Escolha pelo time, pelo projeto e pela região onde você trabalha.

## erros-comuns-no-vue
- Tela parada costuma ser reatividade perdida.
- Não altere props: avise o pai.
- Um watch que só calcula deveria ser computed.
- Leia os avisos amarelos do console: eles dizem o arquivo.

## projeto-loja-de-plantas-com-vue
- Os dados começam fixos no código: a API entra na parte 2.
- A busca mora no endereço, e o carrinho mora numa store.
- O cartão só mostra e avisa. Quem decide é a página.
- Cada passo termina com algo funcionando na tela.

## projeto-loja-de-plantas-dados-e-testes
- As plantas passam a vir por fetch, com espera, erro e nova tentativa.
- A página de detalhe lê o número no endereço.
- O carrinho é guardado no navegador e conferido ao voltar.
- Os testes trocam a API por uma falsa e mantêm o resto real.

## cheat-sheet-de-vue
- O script setup roda uma vez; o template acompanha os dados.
- No script, ref pede .value. No template, não.
- Props descem, eventos sobem.
- Valor calculado é computed. Efeito para fora é watch.

## cheat-sheet-de-vue-router-e-pinia
- useRoute diz onde você está; useRouter leva a outro lugar.
- Ao desmontar uma store, use storeToRefs para o estado.
- Nos testes, espere: await no clique e flushPromises na rede.
- Vale para Vue Router 5 e Pinia 4.

## salao-de-festas-com-vuejs
- O projeto desenha a planta de uma festa e cuida de quem senta com quem.
- Cinco perigos guiam o desenho: volume, conta demorada, resposta velha, duas abas e arrependimento.
- A conta dos lugares roda fora da tela, em outra thread, e pode ser cancelada.
- Na medição final, cada movimento do mouse caiu de cerca de 135 ms para 8 ms num processador lento.

## salao-de-festas-com-vuejs-arquitetura
- Mesas, lugares e pedidos são descritos sem Vue, sem navegador e sem worker.
- Toda mudança guarda o valor de antes e o de depois, e desfazer é inverter os dois.
- A aplicação recebe mapas comuns; o main.ts entrega mapas reativos, e ela não percebe.
- As portas dizem o que é preciso, e a pasta infra diz com que ferramenta.

## salao-de-festas-com-vuejs-reatividade
- O Vue anota quem leu cada valor e só acorda esses leitores.
- Num componente único, qualquer mudança refaz o desenho das duzentas mesas.
- Um Map com shallowReactive avisa por chave: mudar a mesa 3 acorda só quem leu a mesa 3.
- Cada mesa é um componente que recebe só o id e busca o resto sozinha.

## salao-de-festas-com-vuejs-camera
- A câmera são três números: um deslocamento em x, outro em y e o aumento.
- Só entram no HTML as mesas que aparecem na tela, e os nomes só de perto.
- A mesa arrastada vai para uma camada própria, e o salão não é repintado.
- O salão só muda ao soltar, então um arrasto longo é um passo só no histórico.

## salao-de-festas-com-vuejs-arrumacao
- Testar todas as arrumações é impossível; trocar cadeiras ao acaso e guardar o que melhora funciona.
- No começo a conta aceita algumas trocas ruins, para não ficar presa cedo demais.
- Cada troca recalcula só os conhecidos das duas pessoas, e não a festa inteira.
- Os dados viram listas de inteiros, rápidas de percorrer e baratas de enviar a outra thread.

## salao-de-festas-com-vuejs-historico
- O worker calcula em outra thread, e a tela segue desenhando durante a conta.
- As listas são transferidas, e não copiadas: mudam de dono.
- Um número de edição diz se o salão mudou durante a conta; se mudou, o resultado é descartado.
- Desfazer só mexe no que ainda está como deixamos.

## salao-de-festas-com-vuejs-abas
- Cada mudança leva um carimbo: um contador e o nome da aba. O mais novo vence.
- As notícias podem chegar repetidas ou fora de ordem, e o resultado é o mesmo.
- Se duas pessoas ganham a mesma cadeira, a marcação mais nova fica e a outra aparece em pé.
- A aba que abre pergunta às outras o que elas sabem.

## salao-de-festas-com-vuejs-desempenho-e-entrega
- As duas versões recebem a mesma festa e o mesmo roteiro, com o processador quatro vezes mais lento.
- O arrasto ficou cerca de 17 vezes mais leve, e a tela não para durante a conta.
- O zoom melhorou menos, porque o navegador ainda repinta tudo o que está à vista.
- Quinze testes provocam os perigos, sete deles num navegador de verdade.
