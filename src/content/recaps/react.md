## o-que-e-o-react
- React é uma biblioteca para construir interfaces. Você descreve a tela para cada estado, e ele atualiza a página.
- A tela é dividida em componentes, e os dados descem do pai para o filho.
- O Virtual DOM é uma cópia leve da tela, usada para descobrir o que mudou. Ele não é sinônimo de velocidade.

## instalacao-do-react
- Há dois caminhos: Vite, para um SPA ou para aprender, ou um framework, como o Next.js.
- O `create-react-app` foi descontinuado em fevereiro de 2025.
- `npm run dev` serve só para desenvolver. O que vai para o ar é a pasta `dist`, criada por `npm run build`.

## estrutura-de-pastas-do-react
- O `index.html` fica na raiz, o `main.tsx` liga o React à página, e o `App.tsx` é o primeiro componente.
- Arquivos em `public` são servidos como estão. Os de `src/assets` passam pelo build.
- Comece com poucas pastas e separe quando a bagunça aparecer.

## o-que-e-um-componente
- É uma função que recebe dados e devolve a descrição de uma parte da tela.
- O que ela devolve não é HTML: são elementos React, que são objetos.
- Um componente não precisa ter estado.

## criando-e-aninhando-componentes
- O nome começa com letra maiúscula, e o componente é usado como uma tag.
- O que vai entre a abertura e o fechamento da tag chega em `children`.
- Aninhar é usar um componente dentro de outro, e nunca declarar um dentro do outro.

## componentes-elementos-e-instancias
- O componente é a receita, o elemento é o pedido, e a instância é o que existe na tela, com o seu próprio estado.
- O mesmo componente usado duas vezes tem duas instâncias separadas.
- `ReactDOM.render` foi removido no React 19. Use `createRoot`.

## jsx
- JSX parece HTML, mas vira JavaScript comum antes de rodar.
- As chaves aceitam expressões. Use `className` e `htmlFor`, feche todas as tags e devolva um só elemento na raiz.
- `false`, `null` e `undefined` não aparecem na tela, mas o `0` aparece.
- Textos entre chaves são escapados. A exceção é o `dangerouslySetInnerHTML`.

## componentes-e-props
- Props são os dados que o componente recebe de quem o usa, como os argumentos de uma função.
- São somente leitura. Para mudar algo, o filho chama uma função que o pai entregou.
- Não copie a prop para o estado: a cópia não acompanha as mudanças.

## estado-no-react
- Estado é a memória do componente. Quando ele muda, a tela é atualizada.
- Cada renderização vê uma foto do estado. A variável não muda no meio da função.
- Troque objetos e listas por novos, em vez de alterar os que existem.
- Guarde o mínimo: o que dá para calcular não precisa ser estado.

## renderizacao-condicional
- Use JavaScript comum: retorno antecipado, ternário, `&&` ou `return null`.
- `itens.length && …` mostra um 0 na tela. Escreva `itens.length > 0 && …`.
- Prefira um estado que diz a situação a vários booleanos que podem se contradizer.

## componentes-funcionais
- São funções que recebem props e devolvem JSX. É a forma recomendada desde o React 16.8, com os Hooks.
- Função comum e função de seta funcionam igual aqui.
- `React.FC` não é obrigatório: tipe as props direto no parâmetro.

## componentes-de-classe
- São a forma antiga: uma classe que estende `Component`, com `render`, `this.state` e `this.setState`.
- Métodos comuns perdem o `this` quando passados a um evento. Use uma função de seta.
- Ainda são necessárias para criar um Error Boundary. Não é preciso reescrever as que já funcionam.

## metadados-no-componente
- No React 19, `title`, `meta` e `link` escritos no componente vão para o `head`.
- O conteúdo do `title` precisa ser um texto só. Monte-o antes com um template string.
- Dois componentes com `title` geram dois títulos: o React não escolhe por você.

## como-o-react-renderiza
- Renderizar é executar o componente. Mexer na tela vem depois, e só no que mudou.
- As etapas são render, reconciliação e commit.
- Quem dispara é o estado. A prop nova é consequência de o pai ter renderizado.
- No desenvolvimento, o Strict Mode chama o componente duas vezes para revelar código impuro.

## ciclo-de-vida-de-componentes
- As fases são montagem, atualização e desmontagem.
- A limpeza do efeito roda ao desmontar e também antes de cada nova execução.
- Em funções, pense em sincronizar com algo de fora, e não em fases.

## listas-e-chaves
- Use `map` para transformar cada item em um elemento, com uma `key`.
- A `key` é a identidade do item: deve vir do dado, ser única entre os irmãos e não mudar.
- Com o índice, o estado e o texto digitado trocam de linha quando a ordem muda.

## introducao-aos-eventos
- Os eventos são escritos em camelCase, como `onClick`, e recebem uma função.
- Passe a função, e não a chamada: `onClick={aoClicar}`.
- Use `button` para ações e um link para ir a outra página. Uma `div` ignora o teclado.

## manipulacao-de-eventos
- O `currentTarget` é o elemento que tem o manipulador. O `target` é onde o clique caiu.
- Para passar parâmetros, use uma função de seta: `onClick={() => excluir(id)}`.
- Criar essa função a cada renderização quase nunca pesa.

## eventos-sinteticos
- O React envolve o evento do navegador em um objeto com a mesma interface em todos eles. O original está em `nativeEvent`.
- Use `addEventListener` para o que está fora do componente, como a janela, dentro de um efeito com limpeza.
- `evento.persist()` não faz mais nada desde o React 17.

## eventos-de-formulario
- `onSubmit` trata o envio, `onChange`, cada alteração, `onBlur`, a saída do campo, e `onFocus`, a entrada.
- Dentro de um `form`, um botão sem `type` envia o formulário.
- Um `value` sem `onChange` trava o campo. Para o valor inicial, use `defaultValue`.

## prevencao-do-comportamento-padrao
- `preventDefault()` cancela o que o navegador faria sozinho, como recarregar a página no envio.
- Um botão fora de um formulário não recarrega nada, então não precisa dele.
- Ele não impede o evento de subir. Isso é papel do `stopPropagation()`.

## propagacao-de-eventos
- O evento sobe do elemento clicado até os de fora. Isso se chama bubbling.
- `stopPropagation()` interrompe a subida. Use pouco, pois outros podem depender do evento.
- `onClickCapture` roda na descida, antes dos demais.

## eventos-personalizados
- `CustomEvent` e `dispatchEvent` são recursos do navegador, e não do React.
- Entre componentes React, prefira uma função por prop, estado no pai ou contexto.
- Servem para falar com código fora do React. O evento avisa, mas não guarda o último valor.

## refs-no-react
- Uma ref guarda algo entre as renderizações sem atualizar a tela. O uso mais comum é alcançar um elemento.
- Serve para foco, rolagem, medidas, vídeo e bibliotecas de fora.
- Texto, cor e classe são trabalho de estado e props, e não de ref.

## ref-como-prop
- No React 19, a `ref` chega como uma prop comum. O `forwardRef` deixou de ser necessário.
- Uma biblioteca que ainda atende o React 18 precisa manter o `forwardRef`.
- Exponha só o que for preciso, com `useImperativeHandle`.

## render-props
- O componente recebe uma função que devolve JSX: ele cuida da lógica, e você, do visual.
- Um callback reage a um evento. Uma render prop devolve o que aparece na tela.
- Hoje, um hook personalizado resolve a maioria dos casos.

## componentes-de-alta-ordem
- Um HOC é uma função que recebe um componente e devolve outro, com algo a mais.
- Crie-o fora do componente e repasse as props.
- Hoje, prefira hooks. Esconder a página não protege os dados: isso é papel do servidor.

## activity
- `Activity` esconde uma parte da tela sem perder o estado dela.
- Enquanto está escondida, os efeitos são desligados, mas o elemento continua no DOM. Um vídeo segue tocando.
- Use em abas e telas às quais a pessoa provavelmente vai voltar.

## introducao-aos-hooks
- Hooks ligam o componente aos recursos do React. O nome começa com `use`.
- Chame-os sempre no topo, e nunca dentro de condições ou laços.
- Chame-os só em componentes e em outros hooks.
- O React reconhece cada um pela ordem das chamadas. O lint avisa quando a regra é quebrada.

## use-state
- Devolve o valor atual e a função que o atualiza.
- Quando o novo valor depende do anterior, passe uma função: `setTotal((n) => n + 1)`.
- A função set agenda a próxima renderização. Não adianta usar `await` nela.
- Para um valor inicial caro, passe uma função: `useState(() => ler())`.

## efeitos-no-react
- `useEffect` liga o componente a algo de fora do React, como uma conexão ou um timer.
- Não serve para calcular valores nem para responder a cliques.
- A função do efeito não pode ser `async`. Crie uma função assíncrona dentro dela.

## array-de-dependencias
- Sem array, o efeito roda após toda renderização. Com `[]`, na montagem. Com valores, quando um deles muda.
- A lista vem do que o efeito usa. Não esconda um item para calar o lint.
- Se ele roda demais, mude o código para precisar de menos coisas.

## cleanup-do-use-effect
- É a função que o efeito devolve, e ela desfaz o que ele fez.
- Roda antes da próxima execução e ao desmontar.
- Todo efeito que liga algo precisa desligar: timer, evento, conexão ou requisição.

## quando-nao-usar-use-effect
- Se não há nada de fora do React, você provavelmente não precisa de um efeito.
- Calcule durante a renderização e responda às ações no próprio evento.
- Para recomeçar quando um dado muda, use uma `key`.

## o-que-e-o-react-router
- É uma biblioteca que escolhe qual componente aparece conforme o endereço.
- Troca de tela sem recarregar a página e mantém os botões de voltar e avançar.
- Se você já usa o Next.js, ele tem o próprio roteador.

## modos-do-react-router
- Declarative só cuida das rotas. Data acrescenta loaders e actions. Framework inclui o build e o servidor.
- Cada modo inclui o que o anterior oferece.
- Para aprender, use o Declarative. Em um SPA de verdade, o Data.

## configurando-o-react-router
- Instale `react-router`, sem o `-dom`.
- Envolva a aplicação em `BrowserRouter` e declare as rotas em `Routes` e `Route`.
- Ao publicar um SPA, configure a hospedagem para devolver o `index.html` em qualquer endereço.

## navegacao-entre-paginas
- `Link` troca de tela sem recarregar. Para outro site, use um `a` comum.
- O `..` sobe um nível das rotas, e não um pedaço do endereço.
- Não use um botão para navegar: a pessoa perde a nova aba e o copiar endereço.

## link-ativo
- O `NavLink` sabe se é o link da página atual e recebe a classe `active` sozinho.
- Use `end` no link do início, para ele não ficar sempre ativo.
- Não destaque só com cor. O `activeClassName` não existe mais.

## rotas-dinamicas
- `path="/posts/:postId"` atende a todos os posts, e `useParams` lê o valor.
- O parâmetro é sempre texto: converta e valide.
- Trocar de item não remonta a tela. E quem autoriza o acesso é a API.

## rotas-aninhadas
- O componente pai fica na tela, e a rota filha aparece no `Outlet`.
- Sem o `Outlet`, nada aparece, e nenhum erro é mostrado.
- Aninhe quando as telas dividem o mesmo entorno.

## pagina-404
- É uma rota com `path="*"`, que vale para o que nenhuma outra atendeu.
- Quando a rota existe, mas o item não, quem mostra a mensagem é a própria tela ou o loader.
- Em um SPA, o servidor responde 200. O status 404 de verdade exige renderização no servidor.

## search-params
- São os pares depois do `?`: filtro, busca, ordenação e página.
- `useSearchParams` lê e altera. Não copie o valor para um `useState`.
- Tudo é texto e pode faltar. Nunca coloque segredos ali.

## redirecionamento-de-url
- Use `useNavigate` em um evento, `Navigate` na renderização e `redirect` em um loader.
- Com `replace`, a página atual não fica no histórico.
- Confira o destino que vem do endereço, para não mandar a pessoa a um site falso.

## carregando-dados-com-loaders
- O `loader` busca os dados da rota antes de a tela aparecer. A `action` recebe os envios.
- Depois de uma action, os loaders da página rodam de novo.
- O loader não tem cache. Se isso pesar, combine com o TanStack Query.

## protegendo-rotas
- Proteger a rota no navegador é conforto. Quem protege os dados é o servidor.
- Uma rota de layout confere a sessão e protege todas as filhas de uma vez.
- Espere a sessão carregar antes de decidir. Senão, quem está logado cai no login.

## react-router-8
- O pacote `react-router-dom` acabou: importe tudo de `react-router`.
- Para atualizar, vá à última versão 7, ligue as future flags, troque os imports e instale a 8.
- Quem ainda está no React 18 deve ficar na versão 7.

## introducao-ao-gerenciamento-de-estado
- É decidir onde cada dado mora, quem o altera e quem precisa saber.
- Separe o que é local, do servidor, da URL, de formulário e global. O derivado se calcula.
- Comece local e suba só o necessário.

## introducao-ao-contexto
- A Context API entrega um valor a toda uma parte da árvore, sem passar props em cada nível.
- Os passos são criar o contexto, criar o provider, envolver a aplicação e ler o valor.
- Desde o React 19, o próprio contexto é o provider, sem `.Provider`.
- Combina com tema, idioma e usuário: muitos leem, e muda pouco.

## contexto-em-um-hook
- Um hook como `useContador` esconde o `useContext` e confere se há um provider.
- O erro fica claro, e o tipo deixa de incluir `null`.
- Exporte só o provider e o hook.

## contexto-mais-complexo
- Um tema alternável cabe em `useState`. Uma lista com várias ações pede `useReducer`.
- Os componentes despacham a intenção, e o reducer guarda as regras.
- Crie um contexto por assunto, e não um com tudo dentro.

## consumindo-contexto
- Leia com `useContext`, com `use` ou, em código antigo, com `Consumer`. Em classes, com `contextType`.
- Só o `use` pode ser chamado dentro de uma condição.
- Vale o provider mais próximo acima. Um componente não lê o provider que ele mesmo desenha.

## atualizacoes-do-contexto
- Quem lê o contexto renderiza quando o valor muda. Não copie o valor para um estado.
- O `memo` não segura essa renderização, e o contexto não permite ler só um campo.
- Memorize o objeto do `value` e separe o valor das ações.

## estado-local-e-contexto
- O que só um componente usa fica nele. O que muitos leem vai para o contexto.
- Um formulário mantém o rascunho local e só envia ao contexto ao salvar.
- Para recomeçar o rascunho quando o dado muda, use uma `key`.

## multiplos-contextos
- Separe por assunto: sessão, tema e carrinho.
- A ordem só importa quando um provider lê o outro.
- Para acabar com a escada, junte os providers em um componente, e não os valores.

## dados-assincronos-no-contexto
- O provider busca e entrega dados, carregamento e erro.
- Cancele a busca na limpeza, confira o status e trate a falha.
- Para dados do servidor, um cache como o TanStack Query resolve melhor.

## introducao-ao-redux
- O Redux guarda o estado em uma store e só o muda por actions.
- São três princípios: uma fonte da verdade, estado somente leitura e mudanças com funções puras.
- Não comece por ele: vale quando muitas telas dividem um estado com muitas regras.

## configurando-o-redux
- Instale `@reduxjs/toolkit` e `react-redux`.
- Crie um slice, monte a store com `configureStore` e envolva a aplicação no `Provider`.
- Crie hooks com tipo e use-os nos componentes. Formulários continuam no `useState`.

## conceitos-do-redux
- State é o dado, action é o que aconteceu, reducer é a regra, e store é quem guarda tudo.
- O `getState` devolve o próprio estado, e não uma cópia. Só leia.

## fluxo-de-dados-do-redux
- A tela despacha uma action, o reducer calcula, a store guarda, e a tela se atualiza.
- Chamar `somou()` sem `dispatch` não faz nada e não dá erro.
- O `dispatch` é síncrono: na linha seguinte, o `getState()` já traz o valor novo.

## actions-do-redux
- Uma action tem `type`, que diz o que aconteceu, e `payload`, que leva os dados.
- O `createSlice` cria as actions para você.
- Para o que demora, use `createAsyncThunk`. Para só buscar e guardar, o RTK Query.

## reducers-do-redux
- É uma função pura: recebe o estado e a action e devolve o próximo estado.
- Nada de requisições, datas ou números aleatórios dentro dele.
- No `createSlice`, você pode escrever como se alterasse, graças ao Immer. Fora dele, crie cópias.

## store-do-redux
- `configureStore` junta os reducers e já liga o thunk e o DevTools.
- `preloadedState` começa com um estado salvo.
- Selecione só o que o componente usa. No servidor, crie uma store por requisição.

## normalizacao-no-redux
- Guarde cada item uma vez, em uma tabela por tipo, e ligue um ao outro pelo `id`.
- O `createEntityAdapter` traz as operações e os selectors prontos.
- Uma lista que ninguém edita pode ficar como veio.

## selectors-do-redux
- Um selector lê ou calcula algo a partir do estado.
- Devolver uma lista nova a cada vez, com `filter` ou `map`, renderiza à toa. Memorize com `createSelector`.
- Não guarde no estado o que dá para calcular.

## middleware-do-redux
- Fica entre o `dispatch` e o reducer e vê cada action passar.
- Ele chama `next(action)` para seguir. Se não chamar, a action para ali.
- Para reagir a uma action, use o `createListenerMiddleware`.

## redux-devtools
- Mostra cada action, o que mudou no estado e permite voltar no tempo.
- O `configureStore` já liga o DevTools, inclusive em produção. Desligue-o lá.
- Não guarde segredos no estado: tudo que está no navegador pode ser lido.

## zustand
- É uma store pequena usada como um hook, sem provider.
- Leia um campo por vez. Um selector que cria um objeto novo entra em laço infinito, salvo com `useShallow`.
- O `persist` salva a store no navegador.
- Separe primeiro o que é do servidor. O que sobra costuma ser pouco.

## use-ref
- Guarda um valor que sobrevive às renderizações e que não atualiza a tela.
- Se a tela precisa mudar com ele, é estado. Se não, é ref.
- Não leia nem escreva `current` durante a renderização.

## use-reducer
- Junta em uma função todas as regras que mudam um estado.
- Compensa quando vários campos mudam juntos ou quando muitos eventos mexem no mesmo dado.
- O reducer é puro e devolve um objeto novo. Devolver o mesmo não atualiza a tela.

## use-context
- Lê o valor do contexto e renderiza de novo quando ele muda.
- O valor padrão só vale quando não há provider acima.
- O contexto transporta o valor. Quem o guarda é o `useState` ou o `useReducer`.

## use-memo
- Guarda o resultado de um cálculo e só o refaz quando uma dependência muda.
- Use quando o cálculo é caro ou quando a referência importa. Meça antes.
- É uma otimização: o programa deve funcionar igual sem ele.

## use-callback
- Guarda uma função e devolve a mesma enquanto as dependências não mudam.
- Só ajuda quando alguém compara a função, como um componente com `memo` ou um efeito.
- Em um botão comum, não evita nada.

## use-layout-effect-e-use-id
- `useLayoutEffect` roda antes de o navegador pintar. Use para medir e evitar que algo pisque.
- Ele segura a tela. Comece sempre pelo `useEffect`.
- `useId` gera um id igual no servidor e no navegador, para ligar rótulos e campos. Não serve para `key`.

## hooks-personalizados
- São funções suas que começam com `use` e chamam outros hooks.
- Compartilham a lógica, e não o estado: cada componente tem o seu.
- Para ler algo de fora do React, como a conexão, use `useSyncExternalStore`.

## use-transition
- Marca uma atualização que pode esperar, sem travar cliques e teclas.
- Com função assíncrona, `isPending` diz se ela ainda está rodando. Isso é uma Action.
- Depois de um `await`, abra outra `startTransition`.
- Não a use para o valor de um campo de texto.

## use-deferred-value
- Devolve uma versão atrasada do valor, para a parte lenta da tela.
- A parte lenta precisa de `memo` ou do React Compiler. Sem isso, não há ganho.
- Não é debounce: não reduz o número de requisições.

## use-optimistic
- Mostra na hora o resultado esperado e volta sozinho se der errado.
- Só funciona dentro de uma Action.
- Evite em pagamentos, exclusões definitivas e reservas.

## use-effect-event
- Separa do efeito a parte que só lê o valor mais recente.
- A função não entra nas dependências, então o efeito não roda de novo por causa dela.
- Não a use para calar o lint quando o efeito deveria mesmo rodar de novo.

## introducao-a-estilizacao-no-react
- As opções são CSS puro, CSS Modules, utilitários, CSS-in-JS e bibliotecas de componentes.
- Use `className` para classes e `style` só para o valor que muda.
- Antes de adotar CSS-in-JS, veja como ele funciona com renderização no servidor.

## css-modules-no-react
- As classes de um arquivo `.module.css` valem só para quem o importa.
- Não há conflito de nomes, e nada roda no navegador.
- Uma classe com nome errado vira `undefined`, e o estilo some sem erro.

## styled-components-no-react
- Cria componentes já com estilo, com CSS escrito em um template string.
- Declare-os fora do componente.
- Props só de estilo levam `$` na frente, para não chegarem ao HTML.
- O `ThemeProvider` entrega o tema a todos.

## material-ui
- Traz componentes prontos do Material Design, com acessibilidade e tema.
- `Grid item xs` é ignorado sem erro nas versões atuais. Use `size`.
- Combina com sistemas internos. Para um visual muito próprio, você gasta tempo desfazendo o padrão.

## tokens-e-tema-escuro
- Tokens são valores visuais com nome. Em CSS, viram variáveis.
- O tema escuro troca o valor das variáveis, e não cada componente.
- Aplique o tema salvo antes da primeira pintura, para não piscar.
- Respeite o contraste e o `prefers-reduced-motion`.

## folhas-de-estilo-no-componente
- Com `precedence`, um `link` ou `style` no componente vai para o `head`, sem repetir e na ordem certa.
- O Suspense espera a folha carregar antes de mostrar o conteúdo.
- É útil para autores de bibliotecas. No dia a dia, o build já entrega o CSS.

## introducao-as-apis-no-react
- Uma API permite a um programa pedir dados ou ações a outro. No front-end, quase sempre é um endereço HTTP.
- Trate os quatro estados: carregando, com dados, vazio e com erro.
- Tudo que vai para o navegador é público. Chaves secretas ficam no servidor.

## buscando-dados-com-fetch
- O `fetch` não falha em um 404 ou 500: confira o `ok`.
- Cancele com `AbortController` na limpeza, para uma resposta antiga não vencer a nova.
- Valide o formato com o Zod. Em projetos reais, prefira o TanStack Query.

## axios-no-react
- O Axios já converte o JSON e lança erro em status fora da faixa 200.
- Crie uma instância com `axios.create`, com endereço base e tempo limite.
- O tipo em `get<Produto[]>` é só uma promessa: valide quando importar.
- `CancelToken` está obsoleto. Use `AbortController`.

## axios-erros-e-interceptors
- `isAxiosError` separa a resposta com erro, a falta de resposta e o defeito no código.
- Um interceptor passa por todo pedido ou resposta. No erro, devolva `Promise.reject(erro)`.
- Prefira um cookie HttpOnly a guardar o token no `localStorage`.
- Só repita sozinho o que é seguro, como um GET.

## tanstack-query
- É um cache para dados do servidor. Você diz como buscar e que nome o dado tem.
- Tudo que a busca usa entra na `queryKey`.
- Ele mostra o que já tem e busca a versão nova em segundo plano.
- A função de busca é sua e deve lançar um erro quando falhar.

## tanstack-query-mutations
- Uma mutation cria, altera ou apaga, e só roda quando você manda.
- Ao terminar, invalide a query, e a lista é buscada de novo.
- Mutations não tentam de novo por padrão, para não duplicar um envio.

## apollo-client
- Consome APIs GraphQL, com cache que reconhece cada objeto pelo tipo e pelo `id`.
- Na versão 4, os hooks vêm de `@apollo/client/react`, e o endereço vai em um `HttpLink`.
- Peça sempre o `id`. Itens novos em uma lista precisam de `refetchQueries` ou de ajuste no cache.

## busca-de-dados-com-use
- `use` lê uma Promise na renderização, e o `Suspense` acima mostra o carregamento.
- A Promise vem do servidor, de um loader ou de um cache. Nunca a crie durante a renderização.
- Se ela falhar, quem mostra o erro é o Error Boundary.

## criando-formularios
- Todo campo precisa de um rótulo: o `htmlFor` da `label` é igual ao `id` do campo.
- O placeholder não substitui o rótulo.
- Trate o envio no `onSubmit` do formulário, e não no clique do botão.

## inputs-controlados
- No controlado, o valor mora no estado. No não controlado, no próprio campo.
- Controle quando a tela reage ao que é digitado. Senão, leia tudo no envio com `FormData`.
- Comece com `""`, e não com `undefined`. O `value` é sempre texto.

## textarea-e-select-no-react
- `textarea` e `select` usam `value` e `defaultValue`, como o `input`.
- Checkbox e radio usam `checked`.
- O campo de arquivo é sempre não controlado.

## resetando-formularios
- Controlados voltam pelo estado. Não controlados, pelo `reset()` do formulário.
- Guarde o formulário antes do `await`: o `currentTarget` vira `null` depois.
- Para recomeçar tudo, troque a `key`.

## action-de-formulario
- A prop `action` recebe uma função, e ela recebe os campos em um `FormData`.
- O React cancela o recarregamento e limpa os campos não controlados no fim.
- Os campos também são limpos quando a função devolve um erro em vez de lançar.

## use-action-state
- Guarda o que a ação devolveu e diz se ela ainda está rodando.
- A ação recebe primeiro o estado anterior e só depois o `FormData`.
- Devolva os valores junto com o erro, para não perder o que foi digitado.
- Os envios entram em fila, um de cada vez.

## use-form-status
- Diz a um componente se o formulário em volta dele está sendo enviado.
- Precisa ser chamado em um filho do `form`, e não no mesmo componente.
- Desativar o botão não impede pedidos repetidos. O servidor também confere.

## react-hook-form
- Cuida de valores, validação e erros, quase sem renderizar enquanto a pessoa digita.
- O `register` já cuida do campo. Não some `value` e `onChange` por cima.
- Compensa em formulários grandes. Para um login, a `action` ou o `useState` bastam.

## validacao-de-formularios-com-zod
- Validar na tela é conforto. O servidor confere tudo de novo.
- Um esquema do Zod gera o tipo e a validação e pode ser usado nos dois lados.
- Ligue o erro ao campo com `aria-describedby` e nunca apague o que já estava certo.

## suspense-e-lazy-loading
- `lazy` baixa o código só quando ele é usado, e `Suspense` mostra algo enquanto isso.
- Chame `lazy` no topo do arquivo, e não dentro do componente.
- O Suspense não percebe um `fetch` feito em `useEffect`.
- Comece separando por rotas, que é onde está o maior ganho.

## react-compiler
- Memoriza os componentes no build, no lugar de `memo`, `useMemo` e `useCallback`.
- Só funciona em código que segue as regras do React, como não alterar as props.
- Em código novo, escreva sem memorização. No antigo, não saia removendo tudo.

## animacoes-em-react
- Comece com CSS: `transition` para mudanças simples e `@keyframes` para o resto.
- Animar a saída é mais difícil, pois o React remove o elemento na hora. O Motion resolve com `AnimatePresence`.
- O Framer Motion hoje se chama Motion.
- Não anime com `setState` a cada quadro e respeite quem pediu menos movimento.

## view-transition
- Anima a passagem de uma tela para outra com o recurso do próprio navegador.
- Só funciona dentro de uma transição, com `useDeferredValue` ou com `Suspense`.
- Dois elementos com o mesmo `name` ligam o antes e o depois. O nome não pode se repetir na tela.

## typescript-com-react
- Tipe as props no parâmetro e deixe o TypeScript deduzir o resto.
- `ComponentProps<"button">` aproveita as props de um elemento.
- `as` não confere nada. Valide o que vem de fora.

## ssr-e-csr
- Na CSR, o navegador monta a página. Na SSR, o HTML já chega pronto do servidor.
- Hidratação é o React ligar os eventos no HTML que recebeu.
- O servidor e o navegador precisam produzir a mesma tela. Datas e números aleatórios quebram isso.

## conteudo-so-do-navegador
- No React 19.3, `use(browser())` deixa o componente só para o navegador.
- É obrigatório ter um `Suspense` acima. Sem ele, a renderização no servidor falha.
- Use em mapas, editores e canvas. Um texto comum não deve depender disso.

## fragment-refs
- No React 19.3, um `Fragment` aceita `ref` e age sobre os elementos de dentro, sem criar uma `div`.
- A forma curta `<>` não aceita ref.
- É útil em componentes genéricos. Se der, ponha a ref direto no elemento.

## novidades-do-react-19
- O 19 trouxe Actions, `use`, ref como prop e metadados. O 19.2, `Activity` e `useEffectEvent`. O 19.3, `ViewTransition`, `browser()` e refs em Fragment.
- Saíram `ReactDOM.render`, `propTypes`, `defaultProps` em funções e refs em texto.
- Mantenha o React atualizado, principalmente se usar Server Components.

## children-e-composicao
- O que você escreve entre a abertura e o fechamento da tag chega ao componente na prop children.
- Quando há mais de um espaço para preencher, crie uma prop para cada um. JSX é um valor e pode ir em qualquer prop.
- Passar o componente já montado evita levar um dado por vários níveis que não o usam.
- O conteúdo recebido em children não renderiza de novo quando só o estado da moldura muda.

## fragments-no-react
- Um componente devolve um valor só. O fragment junta vários elementos em um, sem criar uma tag no HTML.
- A forma curta usa uma tag vazia e não aceita nenhuma prop.
- Em listas, use a forma longa, Fragment, porque só ela aceita a key.
- Uma div a mais pode quebrar tabelas, listas e layouts com flex ou grid.

## componentes-puros-e-strict-mode
- Um componente puro devolve a mesma tela para as mesmas props e o mesmo estado, sem mexer em nada de fora.
- Alterar durante a renderização algo que já existia antes dela é o erro mais comum. Alterar o que nasceu ali dentro pode.
- O StrictMode renderiza cada componente duas vezes em desenvolvimento, para as impurezas aparecerem cedo.
- Em produção não há repetição. Tirar o StrictMode esconde o defeito, sem corrigir.

## atualizar-objetos-e-listas-no-estado
- O React compara a referência. Se o objeto é o mesmo, para ele nada mudou, e a tela fica como estava.
- Objetos: copie com reticências e troque só o campo que mudou.
- Listas: map para alterar, filter para remover, reticências para incluir e toSorted para ordenar.
- Em dado aninhado, copie cada nível do caminho até o que mudou. O resto pode ser reaproveitado.

## compartilhar-estado-entre-componentes
- Dois irmãos não conversam direto. O dado mora no pai comum mais próximo e desce por props.
- O pai entrega o valor e uma função. O filho chama a função para pedir a mudança.
- Cada dado tem um dono só. Duas cópias sincronizadas acabam se desencontrando.
- Um componente controlado obedece às props. Um não controlado cuida do próprio estado.

## como-organizar-o-estado
- Não guarde o que dá para calcular com o que já existe.
- Vários booleanos que não podem ser verdadeiros juntos viram um texto só, com a situação atual.
- Guarde o id do item escolhido, e não uma cópia dele.
- Valores que mudam sempre juntos ficam no mesmo objeto.
- Prefira listas simples a dados dentro de dados.

## preservar-e-resetar-o-estado
- O React liga o estado ao lugar que o componente ocupa na árvore, e ao tipo dele.
- Mesmo tipo no mesmo lugar: o estado fica. Tipo diferente, ou saiu da tela: o estado some.
- Mudar a key avisa que é outro componente, e tudo recomeça do zero, inclusive os filhos.
- Componente declarado dentro de outro perde o estado a cada renderização do pai.

## batching-e-fila-de-atualizacoes
- Cada chamada do set entra em uma fila. O React só renderiza depois que o evento termina.
- Várias atualizações no mesmo evento resultam em uma renderização só.
- Passar um valor quer dizer troque por isto. Passar uma função quer dizer calcule a partir do que estiver na fila.
- O agrupamento também vale em Promises e setTimeout. O flushSync força a tela na hora, e quase nunca é preciso.

## portals-no-react
- createPortal recebe o que mostrar e o elemento da página onde mostrar.
- Só o lugar no HTML muda. Props, estado e contexto continuam funcionando como antes.
- Os eventos sobem pela árvore do React, e não pela do HTML. Um clique no portal chega ao componente pai.
- Para janelas modais, o elemento dialog já resolve a camada sem portal.

## error-boundaries
- Um erro na renderização sem ninguém para segurá-lo faz o React tirar a tela inteira.
- O error boundary segura o erro dos componentes de dentro e mostra uma reserva no lugar.
- Ele não pega erros de eventos nem de código assíncrono comum. Ali, use try e catch.
- Espalhe vários, um por área que possa falhar sozinha, e ofereça um botão de tentar de novo.

## compound-components
- São componentes feitos para serem usados juntos, como o select e o option do HTML.
- O de fora guarda o estado e o entrega por contexto. Os de dentro leem dali.
- Quem usa decide a ordem e o que entra no meio, sem uma prop para cada variação.
- Um erro claro ao usar uma peça fora do conjunto poupa muito tempo.

## componentes-headless
- Um componente headless traz estado, teclado, foco e ARIA, sem nenhum estilo.
- Você escolhe a aparência com CSS comum, CSS Modules ou Tailwind.
- A versão mais simples da ideia é um hook próprio que devolve o estado e as props do elemento.
- Para menus, selects e janelas, use uma biblioteca. O teclado e o leitor de tela dão mais trabalho do que parece.

## closures-velhas-no-react
- Cada renderização tem os próprios valores. Uma função criada ali enxerga aqueles, para sempre.
- O problema aparece em funções que vivem mais que a renderização, como timers, ouvintes e respostas de API.
- Para calcular a partir do atual, use a forma com função do set.
- Para reagir ao valor novo, declare a dependência. Para só ler o mais recente em um efeito, use useEffectEvent.

## qual-estado-usar-onde
- Faça as perguntas nesta ordem: dá para calcular, vem do servidor, cabe na URL, quem usa, com que frequência muda.
- Dado do servidor vai para um cache de servidor. Isso costuma esvaziar o estado global.
- Contexto transporta um valor. Ele é ótimo para o que muda pouco e ruim para o que muda a cada tecla.
- Misturar ferramentas é normal. Cada tipo de dado fica com a sua.

## jotai
- Um átomo é uma unidade pequena de estado, usada como o useState, só que por qualquer componente.
- Um átomo derivado é calculado a partir de outros e se atualiza sozinho.
- Só renderizam os componentes que leem o átomo que mudou.
- Declare os átomos fora dos componentes. Criado na renderização, ele é outro a cada vez.

## maquinas-de-estado-no-react
- Uma máquina tem uma lista de estados, uma lista de eventos e um mapa de quais passos são permitidos.
- Um evento que não está no mapa do estado atual é ignorado. Cliques fora de hora deixam de ser um problema.
- Um useReducer que olha primeiro a situação atual já é uma máquina de estados.
- O XState acrescenta contexto, ações, chamadas assíncronas e um diagrama do fluxo.

## rtk-query
- Você descreve os endereços da API uma vez, e a biblioteca cria um hook para cada um.
- Componentes que pedem o mesmo dado dividem uma requisição e um cache.
- Etiquetas ligam leitura e escrita. Uma mutation invalida a etiqueta, e as listas se atualizam sozinhas.
- Faz sentido para quem já usa Redux. Sem Redux, o TanStack Query é mais leve.

## receitas-de-hooks-no-react
- useDebounce devolve o valor só depois que ele para de mudar por um tempo.
- useMediaQuery lê o tamanho da tela em JavaScript. Para mudar só a aparência, o CSS basta.
- useLocalStorage guarda um estado no navegador e precisa lidar com dado velho ou estragado.
- Escreva os pequenos. Instale quando há muitos casos de borda.

## use-sync-external-store
- Serve para valores que não são do React, como APIs do navegador, uma store própria ou uma biblioteca antiga.
- Você entrega duas funções, uma que assina as mudanças e uma que tira a foto do valor atual.
- A foto precisa ser a mesma enquanto nada mudar. Criar um objeto novo a cada leitura causa laço infinito.
- A terceira função informa o valor no servidor e na hidratação.

## use-imperative-handle
- Ele escolhe o que o pai recebe ao pôr uma ref no seu componente.
- Em vez do elemento inteiro, o pai recebe um objeto com poucos métodos, como focar e abrir.
- Serve para ações do momento, como focar, rolar e tocar. O que é um estado deve ser prop.
- Desde o React 19, a ref chega como uma prop comum, sem forwardRef.

## corrida-de-requisicoes-no-react
- Requisições não chegam na ordem em que saíram. A última a chegar pode ser a mais antiga.
- No efeito, a limpeza deve ignorar ou cancelar a busca anterior.
- Em um clique, guarde o AbortController em uma ref e cancele o anterior antes de começar outro.
- Cancelar serve para leituras. Um envio cancelado pode já ter sido gravado no servidor.

## paginacao-e-scroll-infinito-no-react
- Página numerada ajuda a voltar a um ponto e a compartilhar. Lista que cresce serve para passear pelo conteúdo.
- Ponha a página na chave da busca e na URL. O placeholderData mantém a anterior na tela até a nova chegar.
- O useInfiniteQuery guarda as páginas juntas e pergunta a você qual é a próxima.
- Ofereça sempre um botão de carregar mais, porque a rolagem sozinha deixa gente de fora.

## tempo-real-no-react
- Polling pergunta de tempos em tempos. Resolve mais casos do que parece, com uma linha.
- SSE é o servidor falando sem parar com a tela. O navegador reconecta sozinho.
- WebSocket é conversa nos dois sentidos. Você cuida da reconexão.
- A conexão é aberta em um efeito e fechada na limpeza. Sem isso, cada visita deixa uma aberta.

## listas-dinamicas-em-formularios
- Cada linha precisa de uma identidade própria. A posição muda quando uma linha sai.
- O useFieldArray cuida de incluir, remover e mover, e entrega um id para a key.
- Use field.id como key, e nunca o índice.
- O Zod valida a lista inteira, com mínimo e máximo de itens, e cada item dela.

## formulario-em-etapas
- Um formulário só, com um useForm no topo. As etapas são apenas pedaços da tela.
- O trigger valida os campos da etapa atual antes de avançar.
- Voltar nunca apaga nem valida. A pessoa pode ter voltado justamente para corrigir.
- Ao mudar de etapa, leve o foco para o título, para quem usa leitor de tela perceber a mudança.

## upload-de-arquivos-no-react
- O campo de arquivo é sempre não controlado. Você lê o arquivo no onChange.
- Confira tipo e tamanho antes de enviar, para poupar tempo. O servidor confere de novo.
- A prévia usa um endereço temporário, que precisa ser liberado depois.
- O fetch não informa o progresso do envio. Para a barra, use XMLHttpRequest ou Axios.

## medir-desempenho-no-react
- Separe os dois tipos de lentidão, demora para abrir ou trava ao usar. Cada um tem a sua ferramenta.
- O Profiler das React DevTools mostra quem renderizou, quanto demorou e por quê.
- Meça na versão de produção. A de desenvolvimento faz trabalho extra e é bem mais lenta.
- Mude uma coisa por vez e meça de novo com o mesmo roteiro.

## evitar-renderizacoes-desnecessarias
- Quando um componente muda de estado, todos os filhos dele renderizam junto, por padrão.
- Descer o estado para perto de quem usa é o conserto mais barato.
- Passar a parte pesada como children a deixa fora da renderização.
- O memo só ajuda se as props forem iguais. Um objeto ou uma função nova a cada vez o anula.
- Com o React Compiler, a memorização é automática. A posição do estado continua com você.

## listas-virtualizadas-no-react
- Virtualizar é manter no HTML só as linhas visíveis e algumas de folga.
- Uma caixa interna com a altura total faz a barra de rolagem parecer verdadeira.
- O TanStack Virtual calcula quais linhas mostrar e onde. O HTML e o estilo são seus.
- Antes, tente paginar ou o content-visibility do CSS. Virtualizar tem custos, como a busca do navegador.

## tamanho-do-bundle-no-react
- O bundle é o JavaScript que o navegador baixa, lê e executa antes de a tela funcionar.
- O próprio build do Vite mostra o tamanho de cada arquivo. Olhe para a coluna gzip.
- Divida por rota com lazy, para cada página levar só o que usa.
- Importe só a função de que precisa e confira o tamanho de uma biblioteca antes de instalar.

## introducao-aos-testes-no-react
- Um teste repete para você, em segundos, a conferência que faria na mão a cada mudança.
- Vitest roda os testes, jsdom imita o navegador e Testing Library usa a tela como uma pessoa.
- Teste o que a pessoa vê e faz, e não o estado interno nem o nome das funções.
- Regras puras ficam em funções comuns, com testes pequenos e rápidos.

## testing-library-no-react
- Procure pelo papel e pelo nome, com getByRole. É como a pessoa e o leitor de tela acham as coisas.
- getBy exige que exista agora, queryBy confere que não existe, findBy espera aparecer.
- O user-event simula a ação completa, com foco, teclas e clique.
- Se o teste não acha o botão pelo papel, quem usa leitor de tela também não acha.

## testar-hooks-e-formularios-no-react
- Um hook só roda dentro de um componente. O renderHook cria um de mentira para ele.
- Em formulários, teste o que falta, o que está errado e o que dá certo.
- Para componentes que precisam de provider, crie uma função de render própria do projeto.
- Com timers, use o relógio falso e adiante o tempo, em vez de esperar de verdade.

## simular-api-com-msw
- O MSW intercepta o pedido na rede. O componente, o fetch e o cache rodam de verdade.
- Você descreve as respostas em handlers, que servem para os testes e para o navegador.
- Um teste pode trocar uma resposta só para ele, como um erro 500, com server.use.
- Configure para acusar pedidos sem handler, ou um endereço errado passa despercebido.
- A versão 3 mudou nomes. A opção onUnhandledRequest virou onUnhandledFrame.

## testes-de-ponta-a-ponta-no-react
- O Playwright abre um navegador real e usa a aplicação pronta, como uma pessoa.
- Escolha poucos caminhos, os que não podem quebrar de jeito nenhum.
- As buscas são as mesmas da Testing Library, e as conferências esperam sozinhas.
- Espera fixa de segundos é a maior causa de teste que falha às vezes. Espere por algo visível.
- Quando falhar no servidor, abra o trace. Ele mostra cada passo com a tela do momento.

## acessibilidade-no-react
- O React não torna nada acessível nem inacessível. O que conta é o HTML que sai do seu JSX.
- Uma div com onClick não recebe foco nem responde ao teclado. Use button.
- Telas que mudam sem recarregar precisam avisar, com foco no título e regiões vivas.
- Lint, axe e um passeio pelo teclado pegam problemas diferentes. Use os três.

## foco-e-modais-no-react
- O foco diz onde o teclado está. Toda mudança grande de tela precisa decidir para onde ele vai.
- O dialog com showModal prende o foco, fecha com Esc, fica por cima e devolve o foco ao botão.
- Um efeito sincroniza a prop aberto com os métodos do dialog.
- Ao remover um item com foco, leve o foco para um vizinho, e não para o nada.

## internacionalizacao-no-react
- Tire os textos dos componentes e dê uma chave a cada um. Cada idioma é um arquivo com as mesmas chaves.
- Não monte frases somando pedaços. A ordem das palavras muda de um idioma para outro.
- Plural é trabalho da biblioteca. Há idiomas com mais de duas formas.
- Datas, números e moedas saem do Intl, que já vem no navegador.
- Mude também o lang da página, para o leitor de tela usar a pronúncia certa.

## seguranca-no-react
- Todo texto entre chaves no JSX é mostrado como texto, e nunca executado.
- As portas abertas são o dangerouslySetInnerHTML, os links vindos de fora e o HTML escrito por ref.
- Se precisa mostrar HTML de alguém, limpe com o DOMPurify antes.
- Tudo que chega ao navegador é público, inclusive variáveis com o prefixo VITE_.
- Quem decide permissão é o servidor. Esconder um botão não protege nada.

## organizar-por-funcionalidade-no-react
- Agrupe por assunto, como carrinho e produtos, e não por tipo de arquivo.
- Cada pasta tem uma porta de entrada. O resto do projeto só importa por ela.
- A pasta compartilhada recebe apenas o que várias funcionalidades usam de verdade.
- As dependências andam em um sentido só, do app para as funcionalidades e delas para o compartilhado.

## autenticacao-no-react
- O servidor cria a sessão e a guarda em um cookie que o JavaScript não lê.
- Ao abrir, a aplicação pergunta quem está logado. Até a resposta chegar, a situação é desconhecida.
- Um 401 em qualquer pedido quer dizer que a sessão acabou. Trate isso em um lugar só.
- Ao sair, limpe todo o cache, para o próximo usuário não ver dados do anterior.

## design-system-e-storybook
- Um design system reúne decisões, como cores e espaços, e componentes que as seguem.
- O Storybook mostra cada componente sozinho, em todas as situações, sem abrir a aplicação.
- Uma story é uma versão do componente com as props escolhidas. Ela também serve de teste.
- Comece pelo que se repete, como botão, campo e janela, e cresça conforme o uso.

## micro-frontends-com-react
- Micro-frontend é cada time publicar o seu pedaço da tela sem esperar os outros.
- Ele resolve um problema de organização de pessoas, e não de desempenho nem de código.
- Com Module Federation, a página principal carrega os pedaços enquanto roda e divide uma cópia só do React.
- Cada pedaço pode falhar sozinho. Ponha um error boundary e um Suspense em volta de cada um.
- Antes disso, tente pastas por funcionalidade em um projeto só.

## publicar-uma-aplicacao-react
- O build gera a pasta dist, só com arquivos. Qualquer servidor de arquivos a publica.
- Toda rota desconhecida deve devolver o index.html, ou o F5 em uma página interna dá 404.
- O index.html nunca fica em cache. Os arquivos com código no nome ficam para sempre.
- Variáveis do Vite entram no build. Mudou o valor, faça outro build.
- Abas abertas durante a publicação procuram arquivos antigos. Trate o erro recarregando.

## erros-comuns-no-react
- Leia a primeira linha do erro e o nome do seu componente. O resto costuma ser arquivo do React.
- Função chamada em vez de passada, no onClick, é a causa mais comum de laço infinito.
- Alguns defeitos não dão erro nenhum, como o zero na tela e a lista alterada por dentro.
- Trate avisos do console como erros. Quase sempre eles avisam de um defeito que ainda não apareceu.

## projeto-completo-em-react
- O projeto junta rotas, dados do servidor, filtro na URL, formulário validado, erro tratado e teste.
- A API de mentira mora em um arquivo só. Trocar por uma de verdade não mexe nas telas.
- O filtro fica no endereço, e a lista de livros fica no cache. Não há estado global.
- Cada passo termina com algo funcionando na tela.

## cheat-sheet-de-react
- Componente é função que recebe props e devolve JSX. Nome com letra maiúscula.
- Estado é trocado, nunca alterado por dentro.
- Calcule o que der, responda a cliques em eventos e use efeito só para o que está fora do React.
- Dado do servidor fica em um cache, filtro fica na URL e o resto fica perto de quem usa.

## cheat-sheet-de-hooks
- Hooks são chamados no topo de componentes e de outros hooks. A função use é a exceção.
- useState, useEffect e useRef cobrem a maior parte do dia a dia.
- Com o React Compiler, useMemo e useCallback ficam raros.
- Antes de um useEffect, pergunte se há algo de fora do React envolvido.

## quadro-de-obras-em-react
- O projeto organiza dez mil serviços de uma construtora em cinco colunas.
- Cinco perigos guiam o desenho: volume, arrasto, falta de sinal, conflito e arrependimento.
- Quem está sem internet continua trabalhando, e tudo é entregue quando o sinal volta.
- Na medição final, abrir o quadro caiu de cerca de 2,3 s para 0,4 s num processador lento.

## quadro-de-obras-em-react-arquitetura
- O domínio não importa o React: são funções que recebem um cartão e devolvem outro.
- Uma operação muda um campo só e lembra o valor de antes, o que serve para desfazer e para achar conflito.
- A ordem é um texto entre dois vizinhos, e por isso mover um cartão muda só esse cartão.
- O main.tsx é o único arquivo que conhece todas as peças.

## quadro-de-obras-em-react-loja
- A tela mostra a soma de duas coisas: o que o servidor confirmou e o que ainda está na fila.
- Voltar atrás é só tirar a operação da fila, porque o valor confirmado nunca foi apagado.
- Desfazer é uma operação nova ao contrário, e por isso também chega ao servidor.
- Cada componente assina um assunto e só renderiza quando esse assunto é tocado.

## quadro-de-obras-em-react-sem-internet
- O IndexedDB guarda os cartões e a fila, e o service worker guarda o HTML, o JavaScript e o CSS.
- A tela só diz que há algo para enviar depois que o aparelho confirmou a gravação.
- A entrega é uma por vez, na ordem, com espera sorteada e crescente entre as falhas.
- Confirmar um cartão e riscar a fila acontecem na mesma transação: ou os dois, ou nenhum.

## quadro-de-obras-em-react-conflitos
- Conflito é quando o campo já não tem o valor que a pessoa viu ao mudar.
- Campos diferentes do mesmo cartão se somam, sem perguntar nada a ninguém.
- A mesma operação repetida recebe a mesma resposta e não é aplicada de novo.
- Quem volta depois de horas recebe só os cartões que mudaram desde a última versão que tem.

## quadro-de-obras-em-react-lista
- A lista desenha o que cabe na janela e quatro cartões de folga para cada lado.
- Uma caixa vazia com a altura total mantém a barra de rolagem honesta.
- O estado guarda o número da primeira linha, então rolar dez pixels não renderiza nada.
- Cada cartão assina só o próprio id, e os vizinhos nem ficam sabendo que ele mudou.

## quadro-de-obras-em-react-arrastar
- O mouse só anota a posição; o trabalho sai uma vez por quadro da tela.
- O cartão que voa é movido por uma ref, sem passar pelo estado do React.
- O React só renderiza quando a vaga muda de lugar.
- O teclado usa as mesmas funções de pegar, mirar e soltar, e o leitor de tela ouve a posição.

## quadro-de-obras-em-react-desempenho-e-entrega
- As duas versões usam as mesmas regras, o mesmo servidor e o mesmo roteiro de medição.
- A medição usa a versão de produção e um processador quatro vezes mais lento.
- O React Compiler ajudou pouco nestes números, porque o trabalho já estava recortado.
- Cada perigo do início tem um teste que o provoca de propósito.
