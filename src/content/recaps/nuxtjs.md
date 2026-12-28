## o-que-e-nuxt
- O Nuxt é um framework construído em cima do Vue.
- As páginas chegam ao navegador já com o conteúdo escrito.
- Criar um arquivo na pasta certa cria a rota, sem configurar nada.
- O mesmo projeto pode ter a tela e a API.
- Esta trilha usa o Nuxt 4.7 com TypeScript.

## nuxt-vue-ou-next
- O Nuxt é feito com Vue, e o Next é feito com React.
- Use Vue puro para telas internas ou pedaços de uma página.
- Use Nuxt quando precisar de servidor, SEO ou várias páginas.
- Entre Nuxt e Next, o que mais pesa é a linguagem de telas que a equipe conhece.

## primeiro-projeto-nuxt
- O comando npm create nuxt@latest monta o projeto.
- O npm run dev liga o servidor de desenvolvimento na porta 3000.
- Apague a tela de boas-vindas e crie app/pages/index.vue.
- O npm run build gera a versão de produção na pasta .output.

## estrutura-de-pastas-do-nuxt
- A pasta app guarda as telas, e a pasta server guarda o servidor.
- A pasta shared guarda o que os dois lados usam.
- O lugar do arquivo diz ao Nuxt o que ele é.
- As pastas .nuxt e .output são geradas: não edite e não envie ao Git.

## nuxt-config
- O nuxt.config.ts fica na raiz e guarda as escolhas do projeto.
- O Nuxt funciona sem quase nada escrito ali.
- A compatibilityDate trava o comportamento numa data conhecida.
- O Vite é configurado pela chave vite, e não por um arquivo à parte.
- Segredos não ficam ali: use a runtimeConfig com variáveis de ambiente.

## comandos-do-nuxt
- O nuxt dev é para programar, e o nuxt build é para publicar.
- O nuxt generate escreve todas as páginas como arquivos prontos.
- O nuxt typecheck confere os tipos, o que o build não faz.
- O nuxt cleanup resolve problemas de arquivo gerado velho.
- O DevTools mostra rotas, componentes e dados com o projeto rodando.

## paginas-no-nuxt
- Cada arquivo .vue em app/pages vira uma rota.
- O arquivo index.vue responde pelo endereço da própria pasta.
- O componente NuxtPage marca onde a página aparece.
- Cada página precisa de um único elemento na raiz.
- Pasta entre parênteses organiza sem mudar o endereço.

## rotas-dinamicas-no-nuxt
- O arquivo [slug].vue atende qualquer valor naquele trecho do endereço.
- O valor chega em useRoute().params.
- Colchetes duplos tornam o trecho opcional.
- Três pontos, como em [...caminho].vue, pegam vários trechos.
- Valide o parâmetro e responda 404 quando ele não existir.

## rotas-aninhadas-no-nuxt
- Um arquivo e uma pasta com o mesmo nome criam pai e filhas.
- A página pai precisa ter um NuxtPage para mostrar a filha.
- Ao trocar de filha, a parte do pai continua na tela.
- Se só a moldura se repete, um layout costuma servir melhor.

## nuxtlink
- Use NuxtLink no lugar da tag a para páginas do próprio site.
- O NuxtLink busca o código da próxima página antes do clique.
- Use navigateTo quando a troca vem depois de uma ação.
- Sempre escreva await ou return antes de navigateTo.
- Para sair do site por código, passe external: true.

## layouts-no-nuxt
- Um layout é um componente em app/layouts com um slot para a página.
- O arquivo default.vue vale para todas as páginas que não escolhem outro.
- O app.vue precisa ter NuxtLayout em volta do NuxtPage.
- A página escolhe o layout com definePageMeta.
- Com um layout só, o próprio app.vue já resolve.

## definepagemeta
- O definePageMeta diz ao Nuxt o layout, o middleware e outras regras da página.
- Ele é lido no build, antes de o componente rodar.
- Por isso não pode usar ref nem dados da própria página.
- As informações ficam disponíveis em route.meta.
- Título e descrição para buscadores são outro assunto, do useSeoMeta.

## middleware-de-rota-no-nuxt
- O middleware de rota roda antes de a página abrir.
- Sem retorno, a pessoa passa; com navigateTo, é desviada.
- O arquivo com .global roda em toda troca de página.
- Na primeira visita, ele roda no servidor e de novo no navegador.
- Ele protege telas, e não dados: a API precisa da própria verificação.

## auto-imports-no-nuxt
- Funções do Vue e do Nuxt chegam sem import.
- Seus componentes, composables e utils também.
- Só o que você usa entra no pacote final.
- No servidor, importe as funções de nuxt/server à mão.
- Composables do Nuxt precisam ser chamados dentro do setup, de um plugin ou de um middleware.

## componentes-no-nuxt
- Um arquivo em app/components pode ser usado em qualquer página, sem import.
- O nome da tag junta as pastas e o arquivo.
- O prefixo Lazy baixa o código só quando o componente aparece.
- Para componente dinâmico, importe de #components.

## composables-no-nuxt
- A pasta composables guarda lógica que usa ref, watch ou recursos do Nuxt.
- A pasta utils guarda funções que recebem e devolvem valores.
- Só o primeiro nível de cada pasta é importado sozinho.
- Nunca crie ref fora da função: no servidor, ele seria de todos.

## pasta-shared-no-nuxt
- A pasta shared guarda código usado pela tela e pelo servidor.
- Funções em shared/utils e tipos em shared/types chegam sem import.
- O resto da pasta é importado com o apelido #shared.
- Nada ali pode usar Vue, Nuxt ou banco de dados.

## typescript-no-nuxt
- O TypeScript já vem configurado e não exige nada para começar.
- O build não confere os tipos; quem confere é o nuxt typecheck.
- O useFetch sabe o que cada rota da sua API devolve.
- Com typedPages, endereço errado em link vira erro de tipo.
- Não edite o tsconfig.json: ajuste pelo nuxt.config.ts.

## renderizacao-universal
- Na primeira visita, o servidor monta o HTML com o conteúdo.
- Depois o navegador roda o mesmo componente e liga os eventos.
- O script setup roda nos dois lados; cliques e onMounted, só no navegador.
- Coisas como window e localStorage não existem no servidor.
- Nas trocas de página seguintes, só o navegador trabalha.

## hidratacao-no-nuxt
- Hidratar é ligar os eventos ao HTML que o servidor mandou.
- O navegador precisa chegar ao mesmo resultado que o servidor.
- Hora, sorteio e localStorage são as causas mais comuns de diferença.
- useState leva o valor do servidor para o navegador.
- Leia os avisos em desenvolvimento: eles dizem o ponto exato.

## clientonly
- ClientOnly deixa o conteúdo de fora do HTML do servidor.
- O slot fallback mostra algo no lugar enquanto carrega.
- O sufixo .client.vue faz o mesmo para o componente inteiro.
- Reserve o tamanho para a página não pular.
- Use em mapas, gráficos e editores, e não em texto importante.

## payload-do-nuxt
- O payload leva para o navegador os dados do useFetch e do useState.
- Graças a ele, a mesma busca não é feita duas vezes.
- Ele viaja dentro do HTML ou num arquivo _payload.json.
- Tudo o que está nele pode ser lido por quem visita.
- Datas, Map e Set passam; classes e funções, não.

## spa-com-nuxt
- Com ssr false, o HTML chega vazio e o JavaScript desenha a página.
- Serve bem para painéis atrás de login.
- Dá para desligar só numa parte do site, com routeRules.
- O spa-loading-template.html mostra algo enquanto carrega.
- Ainda existe servidor para a API, se você usar nuxt build.

## geracao-estatica-no-nuxt
- O nuxt generate escreve cada página como um arquivo HTML.
- Ele acha as páginas seguindo os links a partir da inicial.
- Página sem link apontando para ela precisa entrar em prerender.routes.
- O resultado vai para qualquer hospedagem de arquivos.
- Mudou o conteúdo? É preciso gerar de novo.

## route-rules
- As routeRules ligam um padrão de endereço a um comportamento.
- Uma rota pode ser gerada no build, e outra montada a cada visita.
- Também fazem cache, redirecionamento, CORS e cabeçalhos.
- Não funcionam com nuxt generate, que não tem servidor.
- Não são proteção: verifique o acesso no código.

## swr-e-isr-no-nuxt
- Com swr, a página é montada uma vez e guardada.
- Vencido o prazo, a próxima visita ainda recebe a cópia, e outra é feita por trás.
- O isr faz a mesma coisa na CDN da Vercel ou da Netlify.
- Em servidor próprio, use swr: o isr não guarda nada ali.
- O cache padrão fica na memória e some ao reiniciar.

## server-components-no-nuxt
- O sufixo .server.vue faz o componente ser desenhado só no servidor.
- O código dele e das bibliotecas que usa não vai para o navegador.
- Ele não reage a cliques nem divide estado com a página.
- Mudar uma prop faz um pedido ao servidor.
- O recurso ainda é marcado como experimental.

## hidratacao-tardia-no-nuxt
- O componente aparece pronto, mas o JavaScript dele espera.
- Você escolhe o gatilho: ficar visível, tocar, tempo livre ou uma condição.
- Só funciona com o prefixo Lazy e o atributo escrito no template.
- Não use no que aparece no topo da página.

## buscar-dados-no-nuxt
- Dados que a página precisa para aparecer pedem useFetch.
- Clique, envio de formulário e outras ações pedem $fetch.
- Função própria, SDK ou vários pedidos juntos pedem useAsyncData.
- $fetch solto no setup roda duas vezes: no servidor e no navegador.

## usefetch
- Devolve data, status, error, refresh e clear.
- data é uma ref e pode estar vazia enquanto a resposta não chega.
- A URL e a query aceitam valores que reagem, e o pedido se refaz sozinho.
- Chame no setup, nunca dentro de uma função de clique.

## useasyncdata
- Recebe uma chave e uma função que devolve os dados.
- Serve para juntar pedidos, usar um SDK ou tratar a resposta.
- useFetch é ele com $fetch dentro.
- A função só busca. Para executar uma ação uma vez, use callOnce.

## chaves-de-dados-no-nuxt
- Cada busca guarda o resultado sob uma chave.
- Mesma chave, mesmos dados. Com dedupe defer, um pedido serve a todos.
- Sem chave, o useFetch cria uma a partir da URL, das opções e do lugar do código.
- Se o dado depende de um id, o id precisa estar na chave.

## atualizar-dados-no-nuxt
- refresh() pede de novo a busca que você tem em mãos.
- refreshNuxtData('chave') atualiza uma busca de outro componente.
- Uma ref na query refaz o pedido quando muda.
- Na atualização otimista, a tela muda antes, e volta atrás se der erro.

## estados-da-busca-no-nuxt
- Com await, o Nuxt segura a troca de página até os dados chegarem.
- Com lazy, a página troca na hora, e você mostra o carregando.
- status diz em que ponto a busca está.
- Lista vazia não é erro: escreva uma mensagem para ela.

## transformar-dados-no-nuxt
- pick escolhe campos de um objeto.
- transform é uma função sua, e serve também para listas.
- O pedido à API continua inteiro: o corte acontece antes do payload.
- Dado secreto deve ser cortado na rota do servidor, não aqui.

## cliente-de-api-no-nuxt
- createUseFetch cria um useFetch com as suas opções já dentro.
- Interceptors rodam antes do pedido e depois da resposta.
- $fetch.create faz o mesmo para o $fetch.
- Chave secreta fica no servidor: faça uma rota que repassa o pedido.

## usestate-no-nuxt
- É uma ref com nome: quem usa o mesmo nome vê o mesmo valor.
- O valor criado no servidor chega igual ao navegador.
- Some ao recarregar a página. Para lembrar, use um cookie.
- Uma ref solta fora do setup mistura dados de visitantes diferentes.

## usecookie
- useCookie devolve uma ref: mudar o valor grava o cookie.
- O servidor já lê o cookie, então a página sai certa no HTML.
- localStorage não existe no servidor e causa piscada na tela.
- Login não vai aqui: para isso há a sessão no servidor.

## pinia-no-nuxt
- Instale o módulo @pinia/nuxt e ponha as lojas em app/stores.
- As lojas são importadas sozinhas e não se misturam entre visitantes.
- Preencha a loja no servidor com callOnce.
- Dados de API que só uma página usa ficam melhor no useFetch.

## nitro
- Tudo o que está na pasta server roda só no servidor.
- Arquivos em server/api viram rotas de API.
- O mesmo código roda em Node, em contêiner ou em funções na nuvem.
- Importe as ferramentas de 'nuxt/server'.

## rotas-de-api-no-nuxt
- quartos.get.ts responde a GET /api/quartos.
- Colchetes no nome criam um parâmetro, como nas páginas.
- O que a função devolve vira JSON.
- Use o status certo, como 201 ao criar e 204 sem corpo.

## ler-a-requisicao-no-nuxt
- Parâmetro do caminho sai com getRouterParam.
- Depois do ponto de interrogação, use getQuery.
- O corpo do POST sai com readBody, que é assíncrono.
- Tudo chega como texto: converta e valide.

## validacao-no-nuxt
- A validação no navegador ajuda a pessoa. A do servidor protege.
- readValidatedBody lê o corpo e confere em um passo.
- Se algo falhar, a resposta é 400, com a lista de problemas.
- Um esquema em shared serve aos dois lados.

## erros-na-api-do-nuxt
- throw createError para a rota e responde com o status.
- 4xx quer dizer que o pedido tem problema. 5xx, que o servidor tem.
- Um erro comum vira 500, com a mensagem escondida.
- No navegador, leia error.status e error.data.

## middleware-de-servidor-no-nuxt
- Fica em server/middleware e roda antes de páginas e rotas.
- Não devolve nada: ele prepara e deixa seguir.
- Passe informações adiante com event.context.
- Não confie só nele para proteger uma rota.

## plugins-do-nitro
- Fica em server/plugins e roda antes do primeiro pedido.
- Hooks são momentos em que você pode agir: pedido, resposta, erro, desligamento.
- Use close para fechar conexões.
- O servidor não espera uma promessa feita no plugin.

## storage-no-nitro
- useStorage guarda e lê um valor por nome.
- O driver decide onde fica: memória, arquivo, Redis e outros.
- Sem configurar nada, use a gaveta data, que grava em disco.
- Consultas com filtro e relação pedem um banco de dados.

## banco-de-dados-no-nuxt
- Só o servidor fala com o banco. A página pede para a API.
- useDatabase abre um SQLite sem instalar nada, ainda em fase experimental.
- Escreva SQL com db.sql, que protege contra injeção.
- Em projetos maiores, um ORM como Drizzle ou Prisma entra no mesmo lugar.

## cache-no-nitro
- defineCachedEventHandler guarda a resposta de uma rota.
- defineCachedFunction guarda o resultado de uma função.
- maxAge diz por quantos segundos a cópia é nova.
- Nunca guarde em cache comum algo que muda por pessoa.

## upload-de-arquivos-no-nuxt
- readBody não lê arquivos. Use event.req.formData().
- Confira tamanho e tipo no servidor, e não só no formulário.
- Crie o nome do arquivo você mesmo. Nunca use o que veio.
- Em produção, prefira um serviço de armazenamento.

## tarefas-no-nitro
- Uma tarefa é um arquivo em server/tasks.
- O horário usa o formato do cron, em scheduledTasks.
- runTask dispara uma tarefa pelo código.
- É um recurso experimental e precisa ser ligado.

## tempo-real-no-nuxt
- Se só o servidor fala, use eventos (SSE).
- Se os dois lados falam, use WebSocket.
- O middleware não roda na abertura do WebSocket. Confira em upgrade.
- Com várias máquinas, é preciso algo que ligue uma à outra.

## runtime-config
- Declare o valor no nuxt.config e preencha com uma variável de ambiente.
- NUXT_API_TOKEN preenche apiToken. NUXT_PUBLIC_API_BASE preenche public.apiBase.
- Só o que está em public chega ao navegador.
- O servidor pronto não lê o arquivo .env sozinho.

## app-config-no-nuxt
- Fica em app/app.config.ts e é lido com useAppConfig.
- Serve para nome, cores, menus e textos do site.
- Vai inteiro para o navegador: nada de segredo.
- Não lê variáveis de ambiente.

## estilos-no-nuxt
- CSS global vai em app/assets/css e é listado na opção css.
- CSS de um componente vai no próprio arquivo, com scoped.
- Sass e Less pedem só a instalação do pacote.
- O Nuxt põe no HTML o CSS dos componentes que a página usa.

## tailwind-no-nuxt
- São dois pacotes, uma linha no CSS e uma no nuxt.config.
- Não é preciso um arquivo tailwind.config.
- O tema escuro sem piscada depende de o servidor saber a escolha.
- Nuxt UI é uma biblioteca de componentes sobre o Tailwind.

## transicoes-no-nuxt
- pageTransition anima a troca de página, com classes CSS.
- layoutTransition anima quando o layout muda.
- Cada página precisa de um único elemento raiz.
- Respeite quem pede menos movimento.

## assets-e-public-no-nuxt
- public/ é servida na raiz do site, com o mesmo nome.
- app/assets/ passa pelo Vite e ganha um nome com código.
- Um src montado com variável não funciona com assets.
- Use public para favicon, robots.txt e imagens com nome variável.

## nuxt-image
- Troque img por NuxtImg, com largura e altura.
- A foto é reduzida e convertida no servidor.
- Use loading lazy nas de baixo e preload na principal.
- Em hospedagem sem Node, configure um provedor de imagens.

## nuxt-fonts
- Basta usar font-family no CSS. O módulo acha a fonte.
- O arquivo é baixado no build e servido pelo seu site.
- Uma fonte reserva com as mesmas medidas evita o pulo.
- Fontes próprias ficam em public, com o peso no nome.

## nuxt-scripts
- Scripts de fora são a causa mais comum de site lento.
- useScript carrega depois que a página está pronta.
- Um gatilho adia até o clique, a rolagem ou o consentimento.
- Há integrações prontas para Analytics, mapas, vídeos e pagamentos.

## meta-tags-no-nuxt
- useSeoMeta cuida de título, descrição e prévia em redes sociais.
- useHead cuida do resto: idioma, links, scripts e classes.
- titleTemplate repete o nome do site em todos os títulos.
- A imagem da prévia precisa do endereço completo, com https.

## sitemap-e-robots-no-nuxt
- O módulo de sitemap acha as páginas fixas sozinho.
- Páginas que vêm do banco são informadas por uma rota sua.
- robots.txt orienta os robôs, mas não protege nada.
- Bloqueie o site de teste, para ele não aparecer na busca.

## plugins-do-nuxt
- Todo arquivo na raiz de app/plugins é carregado sozinho.
- É o lugar de vueApp.use e de registrar diretivas.
- O final .client ou .server escolhe onde ele roda.
- Se um composable resolve, prefira o composable.

## modulos-do-nuxt
- Um módulo roda no build e ajusta o projeto para você.
- npx nuxt add instala e registra de uma vez.
- Confira se é mantido e se aceita a sua versão do Nuxt.
- Cada módulo a mais é código a mais para atualizar.

## criar-um-modulo-nuxt
- Um arquivo em modules/ é registrado sozinho.
- defineNuxtModule recebe nome, padrões e a função setup.
- O Nuxt Kit tem as ferramentas: addComponent, addImports, addServerHandler.
- O que vai para o navegador fica em uma pasta runtime.

## layers-do-nuxt
- Uma layer tem páginas, componentes e configuração, como um projeto.
- O que está em layers/ entra sozinho.
- O arquivo do projeto vence o da layer com o mesmo nome.
- Serve para dividir um projeto grande ou servir vários sites.

## nuxt-content
- Os textos ficam na pasta content, em Markdown.
- Uma coleção define quais arquivos entram e quais campos têm.
- queryCollection filtra, ordena e busca.
- Dá para usar componentes Vue dentro do texto.

## i18n-no-nuxt
- Os textos ficam em um arquivo por idioma, e o código usa chaves.
- Cada idioma tem endereço próprio, como /en/quartos.
- Datas e preços também mudam de formato.
- Links passam por localePath, para manter o idioma.

## sessoes-no-nuxt
- O HTTP não tem memória. A sessão é a memória.
- Os dados viajam no cookie, selados com um segredo seu.
- NUXT_APP_SECRET precisa ter pelo menos 32 caracteres.
- Guarde pouco: o identificador da pessoa, e não a ficha inteira.

## login-no-nuxt
- O módulo nuxt-auth-utils traz sessão, senha protegida e login social.
- Nunca guarde a senha. Guarde um resumo que não volta atrás.
- A mensagem de erro é a mesma para e-mail e senha errados.
- Login social dispensa a pousada de guardar senhas.

## proteger-rotas-no-nuxt
- O middleware de rota melhora a experiência. Não protege dados.
- Toda rota de API com dado privado confere a sessão.
- Confira também se o dado é daquela pessoa.
- Página privada não entra em cache.

## seguranca-no-nuxt
- O Vue já escapa os textos. O perigo mora no v-html.
- Segredo nunca vai em public, no app.config nem no código da página.
- O módulo nuxt-security liga cabeçalhos e limites de uma vez.
- Atualize as dependências com frequência.

## pagina-de-erro-no-nuxt
- app/error.vue substitui a tela de erro padrão.
- throw createError mostra essa tela, com o status certo.
- clearError limpa o erro e leva a outra página.
- NuxtErrorBoundary segura o erro de um pedaço, no navegador.

## testes-no-nuxt
- Função comum: teste no Node, que é rápido.
- Componente com auto-imports ou useFetch: teste no ambiente nuxt.
- mountSuspended monta componentes com await no setup.
- registerEndpoint finge uma rota de API.

## testes-de-ponta-a-ponta-no-nuxt
- O teste usa o site construído, com servidor e tudo.
- Para a API, basta fazer pedidos, sem navegador.
- Espere a hidratação antes de clicar.
- Poucos testes, nos caminhos que não podem falhar.

## acessibilidade-no-nuxt
- O Nuxt troca de página sem recarregar, e o leitor de tela não percebe.
- NuxtRouteAnnouncer lê o título da página nova em voz alta.
- Cada página precisa de um título próprio, senão o aviso não ajuda.
- useAnnouncer avisa sobre o que mudou dentro da mesma página.
- Um link inicial leva direto ao conteúdo principal.

## desempenho-no-nuxt
- Meça antes de mexer: Lighthouse, aba Rede e nuxt analyze.
- O HTML rápido vem de routeRules e de cache.
- O JavaScript menor vem de Lazy, hidratação tardia e menos bibliotecas.
- Imagem grande costuma pesar mais que todo o código.
- Uma mudança por vez, medindo de novo.

## observabilidade-no-nuxt
- Em produção não há tela de erro: só o que você registrou.
- No servidor, um plugin do Nitro anota cada pedido e cada falha.
- No navegador, os ganchos vue:error e app:error avisam.
- Um código por pedido liga o log ao relato da pessoa.
- Nunca registre senha, cookie ou dado pessoal.

## build-do-nuxt
- nuxt build cria a pasta .output com tudo o que o site precisa.
- .output/public guarda o que o navegador baixa.
- .output/server guarda o programa que responde aos pedidos.
- O destino do build muda o formato do servidor, não o seu código.
- O mesmo build serve para teste e produção; só as variáveis mudam.

## deploy-do-nuxt-em-servidor-node
- O servidor precisa do Node e da pasta .output, e mais nada.
- As chaves chegam por variáveis de ambiente, não pelo .env.
- Um gerente de processos religa o site se ele cair.
- Um proxy na frente cuida do HTTPS.
- Teste a versão nova antes de trocar a antiga.

## deploy-do-nuxt-na-borda
- Em serviços como Vercel e Netlify, o Nuxt descobre o formato sozinho.
- Na borda, o código roda perto da pessoa, mas fora do Node completo.
- Não há disco nem memória garantida entre um pedido e outro.
- Banco longe do código estraga a vantagem da borda.
- Site sem servidor pode ser só arquivos, mais barato e mais resistente.

## atualizar-o-nuxt
- nuxt upgrade troca a versão, reinstala e limpa o que sobrou.
- Versão menor traz novidade; versão maior pode quebrar algo.
- compatibilityVersion liga antes o comportamento da próxima versão.
- compatibilityDate fixa o jeito de o servidor ser montado.
- Os módulos precisam acompanhar o Nuxt.

## migrar-do-nuxt-3-para-o-4
- O código do site passa para dentro da pasta app.
- A pasta antiga ainda funciona, então dá para mudar depois.
- data e error começam como undefined, e não null.
- Mudar um campo dentro de data não atualiza mais a tela.
- Um programa faz boa parte das trocas por você.

## erros-comuns-no-nuxt
- Quase todo erro do Nuxt vem de esquecer que o código roda em dois lugares.
- A tela de erro do modo dev mostra o arquivo e a linha.
- Os códigos NUXT_E têm uma página de explicação.
- useFetch é da montagem da página; no clique, use $fetch.
- Chave vazia em produção quase sempre é o .env que não foi lido.

## projeto-pousada-com-nuxt
- O mesmo projeto tem as páginas e a API que as alimenta.
- O filtro mora no endereço, para dar para compartilhar.
- O tipo do quarto é escrito uma vez e usado dos dois lados.
- Quarto que não existe responde 404, com uma tela sua.

## projeto-pousada-reservas-e-painel
- A mesma regra confere o formulário na tela e no servidor.
- Quem impede a reserva dupla é o banco, em um comando só.
- O painel exige login na página e, de verdade, na API.
- O preço é calculado no servidor, nunca aceito do navegador.

## cheat-sheet-de-nuxt
- O nome do arquivo em pages vira o endereço.
- Dados da página: useFetch. Clique: $fetch.
- Estado de todos os visitantes nunca fica solto fora de função.
- O que é do navegador espera o onMounted ou o ClientOnly.

## cheat-sheet-do-servidor-nuxt
- O nome do arquivo diz o caminho e o método.
- Tudo o que chega de fora é validado antes de usar.
- Segredo fica fora da parte public do runtimeConfig.
- Cada rota privada confere a sessão.

## escola-de-musica-com-nuxtjs
- O projeto tem uma parte pública, igual para todos, e uma parte de cada aluno.
- Cinco perigos guiam o desenho: movimento, mistura de alunos, vídeo copiado, progresso perdido e abuso.
- O mesmo Nuxt cuida das páginas, da API, do vídeo e do limite de pedidos.
- Na medição final, a página inicial foi de cerca de 120 para mais de 11 mil entregas por segundo.

## escola-de-musica-com-nuxtjs-arquitetura
- As regras puras ficam em shared, porque o navegador e o servidor usam as mesmas.
- Os casos de uso recebem banco, segredos e relógio de fora.
- Toda porta da área do aluno passa pela mesma função abrir.
- Um não da escola é uma Recusa com motivo; o número HTTP é decidido em outro lugar.

## escola-de-musica-com-nuxtjs-dados
- As portas dizem o que a escola precisa; o SQLite é um jeito de cumprir.
- Ler, decidir e gravar o progresso acontece dentro de uma transação só.
- O arquivo server/utils/escola.ts é o único que conhece todas as peças.
- Uma tabela pequena traduz cada recusa para um número HTTP.

## escola-de-musica-com-nuxtjs-catalogo
- Página igual para todos que muda pouco fica pronta no build.
- Página igual para todos que muda sempre é refeita no máximo uma vez por minuto.
- Página de uma pessoa só nunca para em cache.
- O robô do prerender segue links, e pode congelar uma página que deveria ser viva.

## escola-de-musica-com-nuxtjs-limite
- Cada pedido gasta uma ficha, e o balde se enche com o passar do tempo.
- Quem entrou gasta do próprio balde; quem não entrou gasta do balde do seu endereço.
- O login tem um balde menor: cinco tentativas e depois uma a cada doze segundos.
- O endereço escrito pelo próprio visitante no cabeçalho não merece confiança.

## escola-de-musica-com-nuxtjs-video
- O link leva aluno, aula, hora de vencer e uma assinatura que só o servidor sabe fazer.
- O vídeo é enviado em pedaços, porque o tocador pede só o trecho em que está.
- Quando a pessoa desiste no meio, o arquivo precisa ser fechado, e isso não é automático.
- Se o link vence com a aula aberta, o tocador busca outro e continua do mesmo segundo.

## escola-de-musica-com-nuxtjs-progresso
- O progresso é uma lista de trechos vistos; juntar duas listas nunca perde nada.
- Repetir um envio não estraga: o mesmo trecho somado duas vezes é o mesmo trecho.
- Ao fechar a aba, o sendBeacon entrega o que faltava.
- O servidor confere o ritmo: ninguém assiste a cem segundos em cinco.

## escola-de-musica-com-nuxtjs-desempenho-e-entrega
- A versão ingênua é uma camada do Nuxt: herda tudo e troca só o que muda.
- Com movimento, o catálogo pronto atende quase cem vezes mais visitas.
- Para um visitante sozinho, a diferença na tela é pequena.
- Catorze testes provocam os perigos, contra o servidor de produção e um navegador de verdade.
