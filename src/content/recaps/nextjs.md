## o-que-e-nextjs
- React é a biblioteca que desenha telas. Next.js é o framework que usa o React e cuida do resto do site.
- Ele traz rotas, renderização no servidor, busca de dados, cache, otimização de imagens e o build de produção.
- A página chega pronta em HTML, o que ajuda a primeira visita e os buscadores.
- Para uma tela interna, atrás de login e sem servidor, React com Vite pode bastar.

## criar-projeto-nextjs
- O comando create-next-app cria a pasta, instala os pacotes e escreve a configuração inicial.
- São três comandos do dia a dia: next dev para programar, next build para preparar e next start para servir.
- É preciso ter Node.js 20.9 ou mais novo.
- As opções recomendadas já ligam TypeScript, ESLint, Tailwind CSS e Cache Components.

## estrutura-de-pastas-do-nextjs
- A pasta app guarda as rotas. A pasta public guarda arquivos servidos como estão.
- Alguns nomes são reservados: page, layout, loading, error, not-found e route.
- Um arquivo qualquer dentro de app não vira endereço. Só page e route abrem a porta.
- Componentes e funções podem ficar fora de app, em pastas que você escolhe.

## typescript-no-nextjs
- TypeScript já vem ligado, e o build falha se houver erro de tipo.
- PageProps, LayoutProps e RouteContext são tipos globais que conhecem as suas rotas.
- O arroba com barra no import começa da raiz do projeto.
- Desde a versão 16, next build não roda mais o ESLint. Rode npm run lint à parte.

## next-config
- O arquivo fica na raiz e exporta um objeto com as opções.
- Ele é lido no servidor, ao ligar. Não vai para o navegador.
- Mudou o arquivo com next dev aberto, o servidor reinicia sozinho.
- Opções dentro de experimental podem mudar sem aviso entre versões.

## turbopack
- Empacotador é o programa que junta centenas de arquivos em poucos, do jeito que o navegador entende.
- O Turbopack é o padrão no dev e no build desde a versão 16.
- Ele prepara só a página que você abre e guarda o trabalho já feito em disco.
- Quem depende de um plugin do webpack pode usar a opção --webpack.

## fast-refresh
- Ao salvar, só o componente mudado é trocado. O estado dos hooks continua.
- Se o arquivo exporta outras coisas além de componentes, o estado pode ser perdido.
- Efeitos rodam de novo a cada salvamento, mesmo com a lista de dependências vazia.
- O comentário @refresh reset força o componente a começar do zero.

## variaveis-de-ambiente-no-nextjs
- Os arquivos .env ficam na raiz do projeto e o Next.js os carrega sozinho.
- Sem prefixo, a variável só existe no servidor.
- Com NEXT_PUBLIC, o valor é escrito dentro do JavaScript no build e qualquer pessoa pode ler.
- Mudou uma variável pública, é preciso fazer o build outra vez.

## nextjs-devtools
- O botão N aparece no canto da tela com next dev e não existe em produção.
- Issues são erros. Insights são conselhos, como um dado que está travando a página.
- Route Info mostra quais arquivos montam a página atual.
- O Navigation Inspector congela a página no estado de carregamento para você olhar com calma.

## agentes-de-ia-no-nextjs
- Assistentes de código aprenderam com versões antigas e sugerem APIs que já mudaram.
- A documentação da sua versão vem dentro do pacote next, em node_modules.
- O arquivo AGENTS.md avisa o assistente para ler essa documentação antes de escrever.
- O servidor de desenvolvimento oferece um endereço MCP com erros, rotas e registros.

## app-router
- App Router é o sistema de rotas do Next.js baseado na pasta app.
- Cada pasta é um pedaço do endereço. O arquivo page.tsx torna o endereço visitável.
- Pastas podem conter outras pastas, e o endereço cresce do mesmo jeito.
- Tudo ali dentro nasce como Server Component, a menos que você diga o contrário.

## paginas-e-layouts-no-nextjs
- page.tsx é o conteúdo de um endereço. layout.tsx é a moldura compartilhada.
- O layout recebe a página pela prop children.
- Ao navegar, o layout não é desmontado: o estado dele continua.
- O layout da raiz é obrigatório e precisa das etiquetas html e body.

## rotas-dinamicas-no-nextjs
- O nome entre colchetes vira um valor que varia, como o número do prato.
- params é uma promessa: use await no servidor ou use() no cliente.
- Três pontos dentro dos colchetes aceitam vários níveis de uma vez.
- O valor vem do visitante, então confira se existe antes de usar.

## grupos-de-rotas-no-nextjs
- Uma pasta entre parênteses organiza as rotas e some do endereço.
- Serve para dar layouts diferentes a partes do site.
- Uma pasta que começa com sublinhado fica fora das rotas, com tudo o que tem dentro.
- Dois grupos não podem gerar o mesmo endereço.

## componente-link
- Link vira uma etiqueta a comum, com navegação sem recarregar a página.
- Em produção, ele adianta o carregamento quando aparece na tela.
- Use Link para páginas do seu site e a para outros sites, downloads e rotas de API.
- onNavigate permite cancelar a saída, por exemplo com formulário pela metade.

## hooks-de-navegacao-no-nextjs
- useRouter navega por código. usePathname diz o caminho. useSearchParams lê o que vem depois do ponto de interrogação.
- Os três só funcionam em componentes com use client.
- Importe de next/navigation. O next/router é do sistema antigo.
- useSearchParams precisa de um Suspense em volta, ou o build falha.

## estado-na-url-no-nextjs
- Filtro, busca, ordem e página ficam melhor no endereço do que no useState.
- A página lê searchParams no servidor e já busca a lista filtrada.
- O componente Form, de next/form, faz a busca sem recarregar a página.
- O valor vem do visitante: confira antes de usar.

## redirecionamentos-no-nextjs
- redirect manda para outro endereço de forma temporária. permanentRedirect avisa que é para sempre.
- redirect funciona lançando um erro especial, então fica fora do try.
- Endereço antigo que mudou de nome vai no next.config.ts.
- Depois de salvar um formulário, use redirect dentro da Server Action.

## loading-no-nextjs
- Um arquivo loading.tsx na pasta aparece sozinho enquanto a página carrega.
- Ele é um Suspense que o Next.js coloca em volta da página por você.
- O menu e o layout continuam funcionando durante a espera.
- Ele não cobre o layout da mesma pasta, só o que está dentro dele.

## erros-no-nextjs
- error.tsx aparece quando algo quebra ao montar a página da pasta.
- Ele é sempre um componente de cliente e recebe error e retry.
- Em produção, o erro do servidor chega sem detalhes, só com um código chamado digest.
- catchError protege um pedaço da página, sem precisar de uma pasta.

## pagina-nao-encontrada-no-nextjs
- app/not-found.tsx é a página 404 do site inteiro.
- notFound() é chamada por você quando o item procurado não existe.
- Cada pasta pode ter o seu not-found, com uma mensagem própria.
- Se a resposta já começou a ser enviada, o código continua 200, com um aviso para buscadores.

## rotas-paralelas
- Uma pasta com arroba é uma vaga: o conteúdo dela chega ao layout como uma prop.
- A arroba não aparece no endereço.
- Cada vaga pode ter o seu loading e o seu error.
- default.tsx diz o que mostrar na vaga quando ela não tem página para o endereço atual.

## rotas-interceptadas
- Interceptar é mostrar outra versão da rota quando a navegação vem de dentro do site.
- Quem recarrega ou recebe o link vê a página completa.
- Os pontos entre parênteses dizem onde está a rota original: no mesmo nível ou acima.
- Fechar a janela é voltar no histórico, com router.back().

## template-no-nextjs
- template.tsx envolve a página como o layout, mas é recriado a cada navegação.
- O estado volta ao começo e os efeitos rodam outra vez.
- Ele recomeça quando muda o segmento do nível dele, não os níveis de dentro.
- Mudar só o que vem depois do ponto de interrogação não recria o template.

## server-components
- No App Router, todo componente é de servidor até você dizer o contrário.
- Ele pode ser async, falar com o banco e usar senhas, porque o código nunca sai do servidor.
- O navegador recebe o resultado em HTML, e o JavaScript daquele componente fica de fora.
- Ele não tem clique, estado nem efeito, e para isso existe o Client Component.
- Use servidor para mostrar e cliente para interagir.

## use-client
- A linha "use client" vai no topo do arquivo, antes dos imports.
- Ela marca uma fronteira, e tudo que aquele arquivo importa também vira cliente.
- Coloque a fronteira o mais fundo possível, no botão em vez de na página.
- Um Client Component pode receber Server Components prontos por children.
- Client Components também rodam no servidor uma vez, para gerar o HTML inicial.

## props-serializaveis
- Props do servidor para o cliente viajam pela rede, então precisam virar texto e voltar.
- Passam textos, números, listas, objetos simples, datas, Map, Set, promises e JSX.
- Não passam funções comuns nem objetos criados com classe.
- Uma função só atravessa se for uma Server Function, marcada com "use server".
- Tudo que você passa fica visível no navegador, mesmo que não apareça na tela.

## provedores-de-contexto-no-nextjs
- Context do React só funciona em Client Components.
- Crie o provedor num arquivo próprio com "use client" e receba children.
- O layout continua no servidor e só embrulha as páginas com o provedor.
- As páginas dentro do provedor seguem sendo Server Components.
- Dado que só o servidor usa não precisa de contexto, basta buscar onde for usar.

## server-only
- Escreva import "server-only" no topo do arquivo que nunca pode ir ao navegador.
- Se um Client Component importar esse arquivo, o build para com uma mensagem clara.
- Sem essa linha, o código pode ir para o navegador sem nenhum aviso.
- Existe o par client-only, para arquivos que dependem do navegador.

## rsc-payload-e-hidratacao
- O HTML chega primeiro e já mostra a página, ainda sem cliques.
- O RSC payload é a descrição da árvore que o React usa para se orientar.
- O JavaScript dos Client Components chega por último.
- Hidratar é ligar os cliques no HTML que já está na tela.
- Na navegação por Link, vem só o payload, sem HTML novo.

## erros-de-hidratacao
- O erro aparece quando o servidor desenha uma coisa e o navegador desenha outra.
- As causas comuns são hora, sorteio, localStorage, HTML mal aninhado e extensões.
- Para algo que só o navegador sabe, use browser() dentro de um Suspense.
- suppressHydrationWarning cala o aviso num elemento, sem corrigir a diferença.
- Quando a diferença existe, o React joga fora o HTML daquele pedaço e o refaz.

## estrategias-de-renderizacao
- Um pedaço da página pode ficar pronto no build, no pedido ou no navegador.
- No Next.js atual a escolha é por componente, e a mesma página mistura os três.
- O que não depende de quem visita deve ficar pronto antes.
- O que depende da pessoa ou precisa estar fresco é feito no pedido, dentro de Suspense.
- As siglas SSG, SSR, ISR e CSR são nomes para esses mesmos momentos.

## generate-static-params
- A função devolve a lista de parâmetros que o build deve preparar.
- Os endereços fora da lista continuam funcionando e são feitos na primeira visita.
- Com Cache Components, a lista precisa ter pelo menos um item.
- Não liste um milhão de produtos, liste os mais visitados.

## dados-da-requisicao-no-nextjs
- Cookies, cabeçalhos, params e searchParams só existem depois que alguém pede a página.
- Os quatro são promises, então sempre leia com await.
- Leia-os num componente pequeno dentro de Suspense, para o resto ficar pronto antes.
- Cookie se lê em qualquer componente de servidor, mas só se grava em ação ou rota.

## connection-e-io
- Hora e sorteio lidos no build ficariam congelados para todo mundo, por isso o Next.js avisa.
- Escreva await io() antes da leitura para que ela aconteça a cada visita.
- Use "use cache" se um valor compartilhado e um pouco velho serve.
- Prefira io() e deixe connection() para quando for preciso esperar um visitante real.

## streaming-no-nextjs
- Sem streaming, a página inteira espera pela consulta mais lenta.
- Com um Suspense em volta de cada parte lenta, o resto sai na frente.
- Cada Suspense chega na ordem em que fica pronto, sem esperar os outros.
- O aviso de espera deve ter o tamanho do conteúdo, para a tela não pular.
- Alguns proxies seguram a resposta e desfazem o efeito.

## partial-prerendering
- A casca é tudo que pode ser desenhado no build, incluindo os avisos de espera.
- Cada Suspense com dado do pedido vira um buraco na casca.
- A casca sai na hora, e os buracos são preenchidos na mesma resposta.
- Para aumentar a casca, aproxime o Suspense do dado e guarde o que se repete.

## dados-fora-do-suspense
- O erro diz que um dado do pedido está segurando a página inteira.
- A primeira saída é embrulhar em Suspense o componente que espera.
- A segunda é guardar o resultado com "use cache", se ele serve a todos.
- A terceira é aceitar a espera com instant = false, e raramente é a melhor.
- A opção --debug-prerender mostra o componente que causou o problema.

## status-durante-o-streaming
- O código HTTP viaja antes do conteúdo e não pode ser trocado depois.
- Como a casca sai na hora, a resposta já partiu com 200 quando notFound() roda.
- O Next.js compensa com a tela certa e uma marca noindex para os buscadores.
- Quando o código exato importa, decida no Proxy, antes da página.

## busca-em-server-components
- O componente de servidor pode ser async e esperar o dado com await.
- Busque no componente que mostra o dado, e não no topo da página.
- O fetch não guarda nada por conta própria, então cada visita busca de novo.
- Confira resposta.ok, porque o fetch não reclama de um erro 500.
- Dentro de uma mesma visita, dois fetch iguais viram uma chamada só.

## banco-de-dados-no-nextjs
- Um Server Component pode consultar o banco sem API no meio.
- Guarde a conexão num arquivo só, com server-only no topo.
- No desenvolvimento, guarde a conexão em globalThis para não abrir uma por salvamento.
- Passe valores por parâmetro, nunca colando texto no SQL.
- Banco síncrono precisa de await io() ou de "use cache" antes da leitura.

## buscas-em-paralelo
- Dois await seguidos somam os tempos, mesmo que as buscas não dependam uma da outra.
- Comece todas as buscas primeiro e espere depois.
- Promise.all espera todas, e falha se uma falhar.
- Um Suspense por componente deixa cada parte aparecer no seu tempo.
- Se a segunda busca precisa do resultado da primeira, a fila é inevitável.

## react-cache
- Embrulhe a função com cache e ela roda uma vez por desenho da página, para os mesmos argumentos.
- O resultado some quando o desenho termina, então nada passa de uma pessoa para outra.
- Os argumentos são comparados por identidade, por isso prefira textos e números.
- Para guardar entre visitas diferentes, a ferramenta é "use cache".

## promise-lida-com-use
- A busca começa no servidor, sem await, e a promise é passada como prop.
- O Client Component lê o valor com use e fica suspenso até ele chegar.
- Quem chama use precisa de um Suspense em volta.
- A promise deve nascer no servidor, porque criada no navegador ela se refaz a cada desenho.

## swr-e-tanstack-query
- Busque no navegador o que muda com a tela já aberta.
- SWR e TanStack Query guardam o resultado, repetem a busca e tratam erro por você.
- Entregue a primeira resposta pelo servidor, para a tela não começar vazia.
- Para conteúdo que só abre e se lê, o Server Component basta.

## cache-components
- Com cacheComponents ligado, nada é guardado sem você pedir.
- Você pede com "use cache", numa função, num componente ou num arquivo inteiro.
- O que não está guardado e demora precisa de um Suspense.
- Projetos novos criados com create-next-app já vêm com o modelo ligado.
- Tutoriais antigos descrevem outro modelo, em que o cache era automático.

## use-cache
- Ponha "use cache" na primeira linha de uma função assíncrona.
- A primeira chamada faz o trabalho, e as seguintes recebem o resultado guardado.
- Vale para funções, componentes e para um arquivo inteiro.
- Dentro dela não se lê cookies nem cabeçalhos, então passe o valor como argumento.
- Erro lançado lá dentro perde a classe, por isso devolva um objeto com o motivo.

## chaves-do-use-cache
- Cada combinação de argumentos tem a sua própria resposta guardada.
- Variáveis de fora usadas dentro da função contam como argumentos.
- Quanto mais valores diferentes, menos reaproveitamento.
- Passe só o necessário, como a cidade em vez do usuário inteiro.
- Mudar o código da função cria uma chave nova, e o resultado antigo deixa de ser usado.

## cache-life
- cacheLife diz por quanto tempo um resultado guardado vale.
- São três prazos, um para o navegador e dois para o servidor.
- Os perfis prontos vão de seconds a max, e hours serve para muita coisa.
- Sem cacheLife vale o perfil default, que renova a cada quinze minutos.
- Prazo muito curto tira o pedaço da casca e exige Suspense.

## use-cache-private-e-remote
- use cache guarda na memória daquele servidor e serve a todos.
- "use cache: private" pode ler cookies e guarda só no navegador da pessoa.
- "use cache: remote" guarda num armazenamento comum a todos os servidores.
- Sem configuração, remote também usa a memória local.
- Na maioria dos casos, "use cache" com um bom argumento resolve.

## cache-tag
- cacheTag cola um nome num resultado guardado.
- O mesmo nome pode estar em muitos resultados, em páginas diferentes.
- Para trocar todos, chame updateTag ou revalidateTag com o nome.
- Use uma etiqueta para o assunto e outra para o item.
- Escreva os nomes num arquivo só, porque um erro de digitação não dá aviso.

## update-tag-e-revalidate-tag
- updateTag joga fora o guardado, e a próxima leitura espera o novo.
- revalidateTag continua entregando o antigo enquanto prepara o novo.
- Depois de a própria pessoa salvar algo, use updateTag.
- Em avisos vindos de outro sistema, use revalidateTag com "max".
- updateTag só funciona dentro de Server Actions.

## revalidate-path-e-refresh
- revalidatePath renova uma página pelo endereço dela.
- Com "layout" como segundo argumento, renova a pasta inteira.
- Em rota dinâmica escrita com colchetes, o segundo argumento é obrigatório.
- refresh redesenha a tela atual sem descartar o que está em cache.
- Se o mesmo dado aparece em várias páginas, prefira etiquetas.

## camadas-de-cache-no-nextjs
- Um dado pode estar guardado no navegador, na CDN, no servidor ou em um armazenamento comum.
- A resposta traz cabeçalhos que dizem de onde ela veio.
- updateTag limpa o servidor e o navegador de quem fez a ação.
- Recarregar a página ignora a memória do navegador, e isso já elimina uma suspeita.
- Teste cache com next build e next start, porque o next dev se comporta diferente.

## isr
- ISR é uma página pronta que se refaz sozinha quando vence ou quando você avisa.
- Quem chega depois do prazo recebe a versão antiga e dispara a troca.
- Endereços que o build não preparou nascem na primeira visita.
- Se a nova versão falhar, a antiga continua no ar.
- Com Cache Components, ISR é o efeito de use cache com cacheLife numa página.

## cache-sem-cache-components
- Sem cacheComponents, quem decide é a página inteira, e não cada pedaço.
- Um cookie lido em qualquer lugar torna a página toda dinâmica.
- fetch só é guardado se você pedir com force-cache ou revalidate.
- Consultas ao banco usam unstable_cache.
- dynamic e revalidate são exportados da página, com valores escritos direto.

## migrar-para-cache-components
- Ligue a opção e deixe o build mostrar o que precisa mudar.
- Cada opção antiga da página tem um equivalente direto.
- instant = false deixa uma página para depois sem travar o projeto.
- new Date e Math.random precisam ser corrigidos mesmo nas páginas adiadas.
- Termine tirando os adiamentos, um por um.

## use-server
- `"use server"` transforma uma função `async` em algo que a tela pode chamar.
- O código fica no servidor. O navegador recebe só um número que identifica a função.
- Toda chamada é um pedido POST, e qualquer pessoa pode fazer esse pedido por fora da sua tela.
- Chame de um formulário, de um botão ou de um evento.
- Ações servem para mudar dados. Para ler, use Server Components.

## formularios-com-server-actions
- A ação recebe um FormData com tudo o que o formulário tinha, pelo `name` de cada campo.
- Campo sem `name` não é enviado.
- Use `bind` para mandar um dado extra, como o id do item.
- `formAction` num botão troca a ação só para aquele botão.
- O formulário funciona antes de o JavaScript carregar.

## validacao-no-nextjs
- A validação que vale é a do servidor. A do navegador ajuda a pessoa, mas pode ser pulada.
- Descreva o formato com Zod e use safeParse, que devolve o resultado em vez de lançar erro.
- Com useActionState, a ação ganha um primeiro argumento: o estado anterior.
- Devolva também os valores digitados e use-os em defaultValue.
- Ligue o recado ao campo com aria-describedby.

## erros-em-server-actions
- Erro esperado, como mesa ocupada, é devolvido com return e aparece no formulário.
- Erro inesperado, como banco fora do ar, é lançado e vai para o error.tsx.
- Em produção, o texto do erro lançado não chega à tela, por segurança.
- redirect funciona lançando um erro especial, então chame-o fora do try.

## envio-pendente-e-otimista
- Pendente é avisar que o envio está a caminho e travar o botão.
- useFormStatus lê o envio do formulário em volta, então mora num componente filho.
- Otimista é mostrar o resultado na hora e confirmar depois.
- Se a ação falhar, o useOptimistic volta sozinho ao valor real.
- Não use a versão otimista em pagamento ou em algo que não dá para desfazer.

## upload-de-arquivos-no-nextjs
- Num formulário, o arquivo chega à ação como um File dentro do FormData.
- Uma ação aceita até 1 MB por padrão. Mude com experimental.serverActions.bodySizeLimit.
- O Next.js não guarda arquivos por você. Use um serviço de armazenamento.
- Arquivo grande deve ir do navegador direto ao armazenamento, com um endereço temporário.
- Não confie no nome nem no tipo que o navegador informou.

## after-no-nextjs
- after recebe uma função e a executa quando a resposta já foi enviada.
- Funciona em páginas, ações, rotas e no proxy.
- Ele roda mesmo quando a página termina em erro, notFound ou redirect.
- Não há nova tentativa. Se o servidor cair, o trabalho se perde.
- Em Server Components, leia cookies e headers antes de chamar after.

## route-handlers
- Um arquivo route.ts transforma a pasta em endereço de API.
- Exporte uma função por método: GET, POST, PUT, PATCH, DELETE.
- Quem chama pode ser um aplicativo, outro sistema ou um script.
- Uma pasta não pode ter page.tsx e route.ts ao mesmo tempo.
- Com Cache Components, guarde os dados numa função à parte com use cache.

## next-request-e-next-response
- NextRequest é o Request da web com dois atalhos: nextUrl e cookies.
- NextResponse é o Response da web com cookies, redirect, rewrite e next.
- Para devolver só um JSON, o Response comum basta.
- O corpo do pedido só pode ser lido uma vez. Use clone para ler de novo.

## nextjs-como-bff
- BFF é um servidor feito para atender uma tela específica.
- Ele junta várias respostas numa só e guarda as chaves de acesso.
- Muitas vezes o Server Component já faz esse papel, sem rota nenhuma.
- Server Action serve à sua tela. Route Handler serve a qualquer cliente.
- O Next.js não substitui um backend com fila, regra pesada e muitos clientes.

## cors-no-nextjs
- CORS é uma regra do navegador: página de um site não lê resposta de outro sem autorização.
- Quem autoriza é o servidor que responde, com o cabeçalho Access-Control-Allow-Origin.
- Se a tela e a API estão no mesmo site, você não precisa de CORS.
- Pedidos com JSON fazem antes um pedido OPTIONS, que também precisa responder.
- CORS não protege a API: curl e outros servidores o ignoram.

## webhooks-no-nextjs
- Webhook é um POST que outro sistema faz na sua API quando algo acontece.
- Confira a assinatura antes de acreditar no conteúdo.
- A assinatura é calculada sobre o texto original, então leia com request.text.
- Responda rápido. Trabalho demorado vai para uma fila.
- O mesmo aviso pode chegar duas vezes, e a sua rota precisa aguentar.

## proxy-no-nextjs
- O arquivo proxy.ts, na raiz do projeto, roda antes de cada pedido.
- Até a versão 15 ele se chamava middleware.ts.
- Use matcher para dizer em quais endereços ele roda. Sem ele, roda em todos, até em imagens.
- Faça só conferências rápidas. Nada de banco de dados nem de API lenta.
- Ele não substitui a conferência de permissão dentro da página e da ação.

## redirecionar-e-reescrever-no-proxy
- redirect manda o navegador pedir outro endereço, e a barra muda.
- rewrite entrega outra página, e a barra continua igual.
- Use redirect quando o endereço antigo morreu e rewrite quando é um detalhe interno.
- Num teste A/B, sorteie uma vez e guarde a escolha num cookie.
- Todo redirecionamento precisa de uma saída, ou vira um laço sem fim.

## regras-de-rota-no-next-config
- redirects, rewrites e headers são funções que devolvem listas de regras.
- As regras são lidas no build. Mudou uma, é preciso publicar de novo.
- source é o endereço que chega e destination é para onde vai.
- has e missing deixam a regra depender de cookie, cabeçalho ou parâmetro.
- Estas regras rodam antes do proxy e não diferenciam maiúsculas.

## css-modules-no-nextjs
- globals.css, importado no layout raiz, vale para o site inteiro.
- Um arquivo terminado em .module.css vale só para quem o importa.
- O Next.js troca o nome da classe por um único, então dois cartao não brigam.
- CSS global importado numa página continua ativo quando você sai dela.
- A ordem do CSS segue a ordem dos imports.

## tailwind-css-no-nextjs
- create-next-app já traz o Tailwind configurado.
- No Next.js 16.5 com Turbopack, ele entra por uma regra no next.config.
- Com webpack, o caminho é o postcss.config.mjs.
- O Tailwind lê o seu código como texto, então a classe precisa aparecer inteira.
- As cores e fontes do projeto ficam em @theme, no próprio CSS.

## sass-e-css-in-js-no-nextjs
- Para o Sass, instale o pacote sass e use arquivos .module.scss.
- CSS-in-JS gera o estilo enquanto o componente é desenhado, então exige use client.
- Sem um registro de estilos, a página aparece pelada por um instante.
- Bibliotecas que resolvem tudo no build não têm esse custo.

## tema-escuro-no-nextjs
- Se a pessoa não escolheu nada, o CSS sozinho segue o tema do aparelho.
- Uma escolha guardada só é conhecida no navegador, e o servidor não a vê a tempo.
- Um script curto no head aplica a escolha antes de a tela ser pintada.
- suppressHydrationWarning no html evita o aviso, porque o script mudou o atributo.
- Ler um cookie no layout raiz resolveria, mas tornaria o site inteiro dinâmico.

## next-image
- Image cria versões menores da foto e o navegador baixa a que serve para a tela.
- Informe width e height, ou use fill, para a página não pular.
- Use sizes sempre que a largura mudar conforme a tela.
- A foto principal do topo merece loading eager e fetchPriority high.
- Imagem de outro site precisa ser autorizada em images.remotePatterns.

## next-font
- A fonte do Google é baixada no build. O navegador da pessoa não fala com o Google.
- Enquanto ela não chega, uma fonte provisória com medidas parecidas segura o lugar.
- Carregue a fonte uma vez, no layout raiz.
- Prefira fontes variáveis, que trazem todos os pesos num arquivo.
- Use variable para entregar a fonte ao CSS ou ao Tailwind.

## next-script
- Script de terceiros é código de outra empresa rodando na sua página.
- O padrão, afterInteractive, carrega depois que a página já começou a funcionar.
- lazyOnload espera o navegador ficar sem nada para fazer.
- beforeInteractive é raro e só vale no layout raiz.
- onLoad e onReady exigem um Client Component.

## videos-no-nextjs
- Reserve o espaço com width e height, ou com aspect-ratio.
- Use poster e preload none: o vídeo só baixa quando a pessoa dá play.
- Vídeo de fundo precisa de autoPlay, muted e playsInline juntos.
- Player de fora é pesado. Mostre a capa e carregue o iframe no clique.
- Vídeo longo pede um serviço próprio, não a pasta public.

## metadata-no-nextjs
- Exporte metadata quando o texto é fixo e generateMetadata quando ele depende de um dado.
- title.template no layout acrescenta o nome do site em todas as páginas.
- metadataBase transforma caminhos curtos em endereços completos.
- Os objetos de layout e página se juntam, mas openGraph é trocado inteiro.
- Só funciona em Server Components.

## image-response
- opengraph-image na pasta da rota define a imagem do link daquela rota.
- Pode ser um arquivo pronto (.png, .jpg) ou um código que desenha.
- ImageResponse transforma JSX em PNG de 1200 por 630.
- Só flexbox funciona. Grid e muitas propriedades de CSS, não.
- Para usar a sua fonte, leia o arquivo ttf ou otf.

## sitemap-e-robots
- sitemap.ts devolve a lista de páginas e robots.ts devolve as regras de visita.
- Com Cache Components, use use cache no sitemap, ou ele é refeito a cada visita.
- lastModified deve ser a data real de mudança, e não a data de hoje.
- robots.txt pede, não proíbe. Página secreta precisa de login.
- Para tirar uma página da busca, use robots index false nos metadados.

## json-ld
- JSON-LD descreve o conteúdo num formato que máquinas entendem.
- Escreva-o numa etiqueta script comum, não no componente Script.
- Troque o sinal de menor por \u003c, ou um texto malicioso fecha a etiqueta.
- Descreva só o que a pessoa também vê na página.

## icones-e-manifest-no-nextjs
- favicon.ico, icon e apple-icon na pasta app viram etiquetas automaticamente.
- icon.tsx pode desenhar o ícone com código.
- manifest.ts descreve o site para quem o instala no celular.
- themeColor e a escala da tela ficam em viewport, fora de metadata.

## cadastro-e-login-no-nextjs
- Autenticar é confirmar quem a pessoa é. Autorizar é decidir o que ela pode fazer.
- Nunca guarde a senha. Guarde o hash, que não volta a ser senha.
- Use um algoritmo lento feito para senhas, como argon2id, scrypt ou bcrypt.
- Responda igual quando o e-mail não existe e quando a senha está errada.
- Em projeto real, prefira uma biblioteca pronta. Entender o processo ajuda a usá-la.

## sessoes-no-nextjs
- A sessão é a prova, guardada num cookie, de que a pessoa já entrou.
- Sessão assinada leva os dados no próprio cookie. Sessão em banco leva só um código.
- O cookie precisa de httpOnly, secure, sameSite e um prazo.
- Sessão em banco pode ser cancelada na hora. A assinada vale até vencer.
- Nunca guarde a sessão em localStorage.

## data-access-layer
- Toda leitura e gravação passa por funções que conferem a permissão.
- Assim a proteção acompanha o dado, e não a tela.
- O proxy só faz uma triagem. O layout não protege as páginas de dentro.
- Procure sempre pelo dono: where id e usuarioId, juntos.
- Marque os arquivos da camada com server-only.

## forbidden-e-unauthorized
- 401 quer dizer que não sabemos quem você é. 403, que sabemos e você não pode.
- unauthorized() mostra unauthorized.tsx, e forbidden() mostra forbidden.tsx.
- O recurso é experimental e precisa de authInterrupts ligado.
- Se a página já começou a ser enviada, o status continua 200.
- Quando a existência do dado é segredo, use notFound.

## autenticacao-com-cache-components
- Leia a sessão no componente mais fundo possível, dentro de um Suspense.
- Assim o resto da página continua pronto no build.
- Para guardar dados de uma pessoa, passe o id dela como argumento da função com use cache.
- Marque a entrada com uma etiqueta que inclua o id, para poder trocá-la.
- Nunca coloque token ou e-mail nos argumentos nem nas etiquetas.

## bibliotecas-de-autenticacao-no-nextjs
- Biblioteca resolve login social, segundo fator, recuperação de senha e sessões.
- Há dois tipos: a que roda no seu servidor e o serviço de outra empresa.
- Ela cuida de quem é a pessoa. O que ela pode fazer continua com você.
- Com Cache Components, a leitura da sessão também precisa de Suspense.

## seguranca-em-server-actions
- Uma ação pode ser chamada sem abrir a sua página.
- Toda ação responde a três perguntas: quem é, se o dado é válido e se pode.
- O Next.js já confere a origem, o tamanho e cifra variáveis capturadas.
- O id que vem do formulário pode ter sido trocado.
- Devolva só o que a tela precisa, porque a resposta é visível.

## dtos-e-dados-expostos
- Toda prop de um Client Component viaja no HTML e pode ser lida.
- DTO é um objeto novo, só com os campos que a tela usa.
- Crie o DTO na camada de dados, para ninguém precisar lembrar.
- As APIs de taint são uma rede extra, e não a proteção principal.

## content-security-policy
- A CSP diz ao navegador de onde podem vir scripts, estilos e imagens.
- Ela reduz o estrago quando alguém consegue injetar código na página.
- A versão sem nonce mantém as páginas prontas no build, mas aceita scripts escritos na página.
- A versão com nonce é mais rígida e obriga a desenhar cada página na hora.
- Comece em modo de relatório, que avisa sem bloquear.

## limite-de-requisicoes-no-nextjs
- Limite o que custa caro ou é alvo de ataque, como login, e-mail, busca e IA.
- Conte por pessoa e também por endereço de rede.
- Contar na memória só funciona com um servidor. Com vários, use Redis ou banco.
- Responda 429 com Retry-After, para o cliente saber quando voltar.
- O endereço da pessoa vem num cabeçalho, que só vale se o seu proxy o escreve.

## prefetching-no-nextjs
- O Link adianta a próxima página quando aparece na tela, só em produção.
- O padrão busca a casca da rota; prefetch={true} busca também o conteúdo daquele endereço.
- prefetch={true} custa um pedido ao servidor por link: use nos poucos que quase todo mundo clica.
- useLinkStatus mostra um sinal no próprio link quando a espera é inevitável.

## partial-prefetching
- A App Shell é a parte da rota que não depende do endereço.
- Cem links para /pratos/[id] baixam uma casca, e não cem.
- await prefetch() tira o trabalho caro da casca e deixa para o prefetch do link.
- await navigation() deixa o trabalho para depois do clique.

## instant-no-nextjs
- Uma navegação é instantânea quando algo útil aparece logo após o clique.
- O next dev confere isso sozinho em cada página e aponta o componente que trava.
- As saídas são guardar o dado em cache ou cercá-lo com Suspense.
- export const instant = false declara que aquela página pode esperar.

## activity-no-nextjs
- Com Cache Components, até três páginas ficam escondidas em vez de destruídas.
- Texto digitado, estado e rolagem interna voltam como estavam.
- Os efeitos são limpos ao esconder e rodam de novo ao mostrar.
- Menus abertos e mensagens de sucesso precisam ser fechados por você.

## view-transitions-no-nextjs
- O ViewTransition do React funciona no App Router sem configuração.
- O mesmo name nas duas páginas faz o elemento viajar de uma para a outra.
- transitionTypes no Link diz se a pessoa está avançando ou voltando.
- O botão Voltar do navegador não anima.

## next-dynamic
- Cada página já baixa só o próprio código; o dynamic divide dentro da página.
- Bom para o que quase ninguém abre, como modal, editor e mapa.
- ssr: false só funciona dentro de um Client Component.
- O que aparece logo ao abrir a página deve ser importado do jeito normal.

## analise-dos-pacotes
- npx next analyze abre um mapa com o peso de cada módulo.
- O next build da versão 16 não mostra mais o tamanho do JavaScript.
- Clique em um módulo para ver a corrente de imports que o trouxe.
- O maior corte costuma ser levar o trabalho pesado para o servidor.

## react-compiler-no-nextjs
- reactCompiler: true liga o compilador; instale antes o babel-plugin-react-compiler.
- Ele evita refazer no navegador o que não mudou, sem useMemo nem useCallback.
- Comece por alguns componentes com compilationMode annotation e a diretiva use memo.
- Quem tem pouca interação na tela ganha pouco: Server Components não redesenham.

## core-web-vitals
- LCP mede quando o maior conteúdo aparece; a meta é até 2,5 segundos.
- INP mede quanto a página demora a responder a um toque; a meta é até 200 milissegundos.
- CLS mede quanto a tela pula sozinha; a meta é até 0,1.
- Vale a nota das visitas reais, e não a do seu computador.

## internacionalizacao-no-nextjs
- O idioma vira o primeiro pedaço do endereço, como /pt e /en.
- O proxy manda quem chega sem idioma para o idioma do navegador.
- Os textos ficam em dicionários, lidos só no servidor.
- next/root-params entrega o idioma em qualquer Server Component, sem passar por props.

## markdown-e-mdx
- Markdown é texto com marcas leves; MDX é Markdown que aceita componentes React.
- O pacote @next/mdx transforma o arquivo em um componente, já no build.
- O arquivo mdx-components.tsx é obrigatório e define como cada elemento aparece.
- Só use MDX com texto da sua equipe, porque ele executa código.

## draft-mode
- O Draft Mode é ligado por um cookie, só para quem abriu o endereço secreto.
- Com ele, o cache é ignorado e a página é feita na hora.
- Proteja a rota que liga o modo com um segredo.
- Para sair, use um formulário, e nunca um Link.

## pwa-com-nextjs
- Com o manifesto e HTTPS, o site pode ser instalado na tela inicial.
- O service worker é um arquivo que roda no navegador mesmo com o site fechado.
- useOffline, ainda experimental, refaz navegações e actions quando a internet volta.
- Abrir o site do zero sem internet exige um service worker que guarde as páginas.

## multi-tenant-no-nextjs
- Cada cliente (tenant) tem o próprio endereço, mas o código é um só.
- O proxy lê o domínio e reescreve para uma rota como /lojas/pizzaria.
- Toda busca no banco leva o id da loja, sempre.
- O id da loja precisa entrar na chave do cache, como argumento.

## multi-zones
- Cada zona é um projeto completo, com o próprio deploy.
- Uma aplicação principal repassa os caminhos para as outras com rewrites.
- Cada zona precisa de um assetPrefix próprio para os arquivos não se misturarem.
- Entre zonas, use a tag a: a página recarrega inteira.

## ia-em-streaming-no-nextjs
- Chame o modelo sempre no servidor, para a chave não vazar.
- Uma rota pode devolver um stream, e o navegador lê pedaço por pedaço.
- O AI SDK padroniza a conversa com modelos de empresas diferentes.
- Toda rota de IA precisa de login e de limite de uso, porque cada pedido custa dinheiro.

## tempo-real-no-nextjs
- Perguntar de tempos em tempos (polling) resolve a maior parte dos casos.
- Server-Sent Events mantém uma conexão aberta, só do servidor para a tela.
- WebSocket fala nos dois sentidos e precisa de um servidor separado do Next.js.
- Com mais de uma cópia do servidor, os avisos precisam passar por algo comum, como o Redis.

## tarefas-em-segundo-plano-no-nextjs
- after serve para o que pode se perder; workflow, para o que não pode.
- "use workflow" marca a função que coordena; "use step" marca cada etapa.
- Uma etapa que falha é tentada de novo, e as prontas não se repetem.
- Uma etapa pode rodar mais de uma vez, então escreva-a para aguentar isso.

## testes-unitarios-no-nextjs
- Teste unitário confere uma peça sozinha e roda em milissegundos.
- Regras de negócio em funções comuns são as mais baratas de testar.
- Actions e rotas são funções: chame com dados de mentira e olhe a resposta.
- Server Components async ainda não rodam no Vitest: use testes no navegador.

## testes-e2e-no-nextjs
- O teste de ponta a ponta usa o site como uma pessoa usaria.
- Rode contra o build de produção: em dev, cache e prefetch são diferentes.
- Procure elementos pelo papel e pelo nome, como getByRole.
- Poucos testes, nos caminhos que não podem quebrar.

## depuracao-no-nextjs
- console.log de Server Component sai no terminal, e o de Client Component, no navegador.
- next dev --inspect deixa pausar o código do servidor linha por linha.
- O Request Insights mostra o que demorou em cada pedido, em desenvolvimento.
- Se o defeito só existe em produção, reproduza com next build e next start.

## instrumentation-no-nextjs
- register roda uma vez, quando o servidor liga, antes do primeiro pedido.
- onRequestError recebe todo erro do servidor, com a rota e o tipo.
- instrumentation-client.ts roda no navegador antes de o React começar.
- Não envie senhas, cookies nem o corpo dos formulários para o monitoramento.

## opentelemetry-no-nextjs
- O Next.js já mede as próprias etapas; você só precisa ligar a saída.
- O pacote @vercel/otel liga tudo em uma linha e funciona fora da Vercel.
- Você pode medir as suas funções com um span próprio.
- Os dados vão para um coletor, como o Jaeger, onde a linha do tempo é desenhada.

## use-report-web-vitals
- O hook recebe cada medida da visita: LCP, INP, CLS, FCP e TTFB.
- Declare a função fora do componente, para não enviar medidas repetidas.
- Envie com sendBeacon, que funciona até quando a pessoa fecha a aba.
- Olhe o percentil 75, e não a média.

## next-build
- next build prepara a versão de produção; next start a coloca no ar.
- O build confere os tipos e desenha as páginas que não dependem do pedido.
- A tabela no fim mostra, com símbolos, como cada rota será servida.
- O lint não faz parte do build: rode à parte.

## cache-de-build-do-nextjs-no-ci
- O Next.js grava em .next/cache o que pode reaproveitar no próximo build.
- Máquinas de CI começam vazias: sem configurar, esse cache se perde.
- Guarde a pasta com uma chave que mude com os pacotes e com o código.
- Não confunda com o cache das páginas: este só acelera a compilação.

## checklist-de-producao-do-nextjs
- Teste sempre o build de produção no seu computador antes de publicar.
- Segurança primeiro: permissões nas actions, segredos fora do navegador, cabeçalhos.
- Tenha páginas próprias de erro e de página não encontrada.
- Ligue o monitoramento de erros antes do lançamento, e não depois.

## hospedar-nextjs
- O Next.js só precisa de um servidor com Node.js: npm run build e npm start.
- Vercel e parecidas tiram o trabalho de cuidar de servidor.
- Servidor próprio custa menos em dinheiro e mais em tempo.
- Site sem nada de servidor pode virar arquivos e morar em qualquer hospedagem.

## nextjs-em-servidor-proprio
- output standalone junta só os arquivos de que o servidor precisa.
- As pastas public e .next/static devem ser copiadas à mão.
- Um gerenciador, como o systemd, religa o processo se ele cair.
- Ponha o Nginx ou o Caddy na frente, com HTTPS e sem segurar o streaming.

## exportacao-estatica-no-nextjs
- output export gera a pasta out, com um HTML por página.
- Sem servidor, não há actions, cookies no servidor, proxy nem imagens otimizadas.
- Ainda não funciona com Cache Components: desligue as duas opções.
- Dados que mudam por visita precisam ser buscados no navegador.

## cdn-com-nextjs
- A CDN guarda cópias e responde de um lugar perto da pessoa.
- Arquivos de /_next/static podem ser guardados para sempre: o nome muda com o conteúdo.
- O Next.js marca páginas pessoais como private, e a CDN deve respeitar.
- revalidateTag não limpa a CDN: é preciso avisá-la também.

## varias-instancias-do-nextjs
- Construa uma vez e use o mesmo build em todas as cópias.
- Cada cópia tem a própria memória: revalidar em uma não avisa as outras.
- Um cache handler guarda os resultados em um lugar comum, como o Redis.
- deploymentId faz quem está com a versão velha recarregar a página.

## codemods-do-nextjs
- Um codemod lê os seus arquivos e reescreve o que mudou de nome ou de forma.
- npx @next/codemod upgrade atualiza as versões e oferece os codemods do caminho.
- Guarde tudo no git antes: a ferramenta se recusa a rodar com mudanças soltas.
- O que ela não consegue resolver fica marcado com um comentário no código.

## nextjs-15-para-16
- params, searchParams, cookies e headers agora só funcionam com await.
- middleware.ts virou proxy.ts, e next lint deixou de existir.
- O Turbopack é o padrão também no build; quem tem configuração de webpack precisa decidir.
- Alguns padrões mudaram calados, principalmente em imagens e na rolagem.
- O Cache Components é opcional: atualize primeiro e ligue depois.

## pages-router
- No Pages Router, cada arquivo dentro de pages é uma rota.
- Os dados vêm de uma função especial da página, e não do componente.
- getStaticProps roda no build; getServerSideProps roda a cada visita.
- Todo componente vai para o navegador: não existem Server Components aqui.
- Ele continua mantido, mas projeto novo começa no App Router.

## pages-router-para-app-router
- As pastas pages e app funcionam juntas, desde que não disputem o mesmo endereço.
- Comece criando o layout raiz e leve uma rota pequena primeiro.
- Copie o componente com "use client" e deixe a busca de dados no page.tsx.
- Só depois vá devolvendo pedaços ao servidor.

## migrar-de-cra-ou-vite-para-nextjs
- O caminho seguro tem duas fases: primeiro muda a casca, depois muda por dentro.
- Uma rota que pega todos os endereços carrega a aplicação antiga só no navegador.
- O index.html vira app/layout.tsx, e o main.tsx vira a página.
- Variáveis VITE_ e REACT_APP_ passam a se chamar NEXT_PUBLIC_.
- As vantagens do Next.js aparecem na segunda fase, rota por rota.

## webpack-para-turbopack
- Sem configuração de webpack no projeto, não há nada a fazer.
- Loaders costumam ir para turbopack.rules, e apelidos para turbopack.resolveAlias.
- Plugins do webpack não funcionam no Turbopack.
- A opção --webpack mantém o empacotador antigo enquanto você migra.

## projeto-blog-com-nextjs
- Cada arquivo da pasta conteudo vira um artigo, sem lista escrita à mão.
- Uma função só lê a pasta; lista, etiquetas, sitemap e RSS usam essa função.
- Todas as páginas saem prontas do build e servem até numa hospedagem comum.
- Publicar é criar um arquivo e fazer o build de novo.

## projeto-painel-com-nextjs
- A sessão mora no banco e o cookie guarda só um código sorteado.
- Uma função, exigirUsuario, decide quem entra, e toda busca passa por ela.
- O filtro fica no endereço, então dá para recarregar e compartilhar.
- A ação confere o cargo de novo no servidor, mesmo com o botão escondido.

## projeto-loja-com-nextjs
- O que é igual para todos fica em cache; estoque e sacola são lidos a cada visita.
- A sacola vai no cookie com ids e quantidades, nunca com preços.
- A compra confere e baixa o estoque dentro de uma transação.
- Mudou o produto? updateTag renova a vitrine na mesma resposta.

## cheat-sheet-de-nextjs
- Consulta rápida do Next.js 16 com App Router e Cache Components.
- Cada bloco leva ao artigo que explica o assunto com calma.
- Os exemplos de código foram compilados na versão 16.5.3.

## cheat-sheet-de-cache-no-nextjs
- Vale para o Next.js 16 com cacheComponents ligado.
- Nada fica em cache até você escrever use cache.
- Etiqueta serve para renovar; prazo serve para quando ninguém avisa.

## guia-de-restaurantes-com-nextjs
- O guia tem dois mil restaurantes e cento e vinte mil avaliações.
- Cinco perigos guiam o desenho: movimento, nota velha, parceiro que some, abuso e tela que pula.
- A parte igual para todos fica pronta, e a parte de cada um chega logo depois na mesma página.
- Na medição final, o primeiro byte caiu de cerca de 230 ms para 30 ms com cinquenta pessoas ao mesmo tempo.

## guia-de-restaurantes-com-nextjs-arquitetura
- O domínio não importa o Next.js, e por isso é testado sem ligar um servidor.
- O cache é tratado como uma porta: a regra diz o que mudou, e outro arquivo decide o que jogar fora.
- Os filtros são limpos num lugar só, o que protege o banco e faz o cache render mais.
- O montar.ts é o único arquivo que conhece todas as peças.

## guia-de-restaurantes-com-nextjs-dados
- A soma e a quantidade de votos ficam na linha do restaurante, e a nota sai delas.
- Avaliação e soma mudam na mesma transação: ou as duas, ou nenhuma.
- A chave da tabela garante uma avaliação por pessoa em cada restaurante.
- As linhas do SQLite viram objetos comuns antes de sair do arquivo do banco.

## guia-de-restaurantes-com-nextjs-pagina
- O nome, a foto e as avaliações ficam prontos no build ou na primeira visita.
- O parceiro tem um segundo e meio para responder e nunca segura a página.
- Uma resposta do parceiro serve a todos os visitantes por trinta segundos.
- O erro é tratado fora do trecho com cache, então uma falha nunca fica guardada.

## guia-de-restaurantes-com-nextjs-busca
- O endereço guarda os filtros, e por isso dá para copiar, voltar e marcar como favorito.
- Filtros limpos viram poucas chaves de cache, e cada uma serve a muita gente.
- Texto livre não é guardado, porque quase ninguém repete a mesma palavra.
- O formulário é do servidor e não precisa de estado no navegador.

## guia-de-restaurantes-com-nextjs-avaliacoes
- Uma Server Action é um endereço público, e tudo o que chega nela é conferido.
- O updateTag derruba a cópia na hora, para a pessoa ver a própria avaliação.
- O revalidateTag deixa a cópia antiga servir enquanto a nova é preparada.
- Erro de regra vira recado na tela; defeito do programa vai para o registro.

## guia-de-restaurantes-com-nextjs-painel
- O cookie leva quem é a pessoa e uma assinatura que só o servidor sabe fazer.
- O proxy é uma cortesia; quem protege é a página, e quem decide é o caso de uso.
- A senha é guardada embaralhada com scrypt e nunca como foi digitada.
- Cinco tentativas por minuto tiram o sentido de adivinhar senhas.

## guia-de-restaurantes-com-nextjs-desempenho-e-entrega
- O primeiro byte ficou cerca de oito vezes mais rápido, porque não espera mais o parceiro.
- A foto no celular passou de 4,1 s para 1,1 s, com um terço dos dados baixados.
- O total de páginas por segundo quase não mudou: o limite agora é o processador.
- Os testes emudecem o parceiro e adulteram o formulário de propósito.
