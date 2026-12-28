## o-que-e-styled-components
- styled.button cria um componente React que já carrega os próprios estilos.
- O CSS é escrito em JavaScript, em um template literal, e pode depender das props.
- Cada componente recebe uma classe única: um estilo não vaza para o outro.
- A classe é única, mas a cascata continua: herança e estilos globais ainda valem.

## como-o-styled-components-funciona
- As crases depois de styled.button são uma chamada de função, um recurso do JavaScript.
- A cada renderização, ele resolve as interpolações e procura uma classe para aquele CSS.
- CSS igual reaproveita a classe. CSS diferente cria uma nova.
- As regras vão para uma tag style no head da página.

## instalar-o-styled-components
- npm install styled-components basta para começar.
- Os tipos do TypeScript já vêm na versão 6: remova o @types/styled-components.
- O plugin do SWC mostra o nome do componente na classe e ajuda na renderização no servidor.
- Instale a extensão do editor para ter cores e sugestões dentro das crases.

## estilizar-elementos-basicos
- Todo elemento do HTML tem o seu: styled.div, styled.p, styled.input.
- O resultado aceita as mesmas props e eventos do elemento.
- Declare o componente fora de qualquer outro, no topo do arquivo.
- Escolha a tag pelo significado, e não pela aparência.

## interpolacao-no-styled-components
- Dentro de ${ } cabe uma variável ou uma função que recebe as props.
- A função devolve um pedaço de CSS. false, null e undefined não geram nada.
- Marque com $ as props que servem só para o estilo.
- Cuidado com o zero: ele é impresso no CSS.

## props-transientes
- Uma prop com $ fica no estilo e não é repassada.
- Sem o $, ela chega ao HTML ou ao componente de baixo, e o React avisa no console.
- Props de verdade, como type e disabled, continuam sem o cifrão.
- Para filtrar em massa, existe o shouldForwardProp.

## aninhar-no-styled-components
- O & representa a classe gerada do componente.
- Escreva sempre o &: na versão 6, :hover sozinho mira um filho.
- Media queries e @supports também entram direto no bloco.
- Para estilizar partes de dentro, prefira criar outro componente.

## helper-css
- css guarda um trecho de estilo para usar em vários componentes.
- É obrigatório quando o trecho tem funções ou keyframes dentro.
- Sem ele, a função vira texto e aparece escrita no CSS.
- Troque várias perguntas repetidas por um bloco só.

## estilizar-componentes-funcionais
- Um componente estilizado entra no JSX como qualquer outra tag.
- Funciona igual em componentes funcionais e de classe.
- Separe o que é aparência do que tem estado e regra.
- Em código novo, escreva componentes funcionais.

## estender-estilos
- styled(Botao) cria outro componente, com os estilos do Botao e mais os novos.
- Em um componente seu ou de biblioteca, só funciona se ele repassar o className.
- Os estilos novos vencem os de base.
- Para um componente comum, props com $ não são repassadas.

## attrs-do-styled-components
- attrs define atributos que todo uso do componente deve ter.
- Aceita um objeto fixo ou uma função que recebe as props.
- O que vem do attrs vence a prop passada: para um padrão que pode mudar, use a função.
- Com style, é o caminho para valores que mudam sem parar.

## prop-as
- as troca a tag e mantém todos os estilos.
- Navega para outro lugar? É um link. Faz uma ação? É um botão.
- Aceita uma tag ou um componente: as="a" ou as={Link}.
- Ao envolver um componente que também usa as, passe forwardedAs.

## variantes-no-styled-components
- Guarde as variações em um objeto e escolha pela prop.
- Com atributos data, o CSS fica fixo e não cria classes novas.
- Dê nomes de função: perigo, e não vermelho.
- O TypeScript impede uma variante que não existe.

## componente-como-seletor
- ${Icone} dentro do CSS vira a classe daquele componente.
- "${Link}:hover &" quer dizer: eu, quando o Link ao redor recebe o mouse.
- Só funciona com componentes estilizados, e não com funções comuns.
- Escreva a regra no componente que muda, e não no pai.

## tipos-no-styled-components
- As props vão entre < e >: styled.button<{ $largo?: boolean }>.
- Os atributos do HTML já vêm tipados.
- Declare o formato do tema em styled.d.ts, estendendo DefaultTheme.
- A versão 6 já traz os tipos. O pacote @types/styled-components deve sair.

## temas-no-styled-components
- O tema é um objeto com cores, fontes e medidas. O ThemeProvider o entrega a todos.
- No CSS, leia com props.theme. Fora dele, com o hook useTheme.
- Dê às chaves nomes de função: marca e perigo, e não verde e vermelho.
- Declare o objeto fora do componente. Em Server Components, o ThemeProvider não tem efeito.

## estilos-globais-no-styled-components
- createGlobalStyle cria um componente sem visual, só com regras globais.
- Coloque-o uma vez, na raiz da aplicação.
- Guarde nele o reset, a fonte e as variáveis CSS. O resto vai nos componentes.
- Não coloque @import nele: carregue as fontes no HTML.

## tema-claro-e-escuro-no-styled-components
- Trocar o objeto do ThemeProvider é simples, e refaz o estilo de todos os componentes.
- createTheme, da versão 6.4, transforma cada valor do tema em uma variável CSS.
- Com variáveis, o navegador troca o tema sozinho e funciona em Server Components.
- Para não piscar ao abrir, o tema precisa estar certo antes do JavaScript.

## animacoes-no-styled-components
- keyframes cria a animação e gera um nome que não colide.
- Use o resultado dentro de styled ou do helper css, nunca em um texto comum.
- Anime opacity e transform: são as mais leves.
- Respeite quem pediu menos movimento, com prefers-reduced-motion.

## transicoes-no-styled-components
- transition diz o que suavizar e em quanto tempo.
- Para o mouse em cima, basta o &:hover. Não crie estado no React.
- Liste as propriedades: all anima até o que você não queria.
- Entre 150 e 300 ms parece rápido e suave.

## pseudo-elementos-no-styled-components
- Escreva &::before e &::after dentro do componente.
- Sem content, nem que seja vazio, eles não aparecem.
- Uma camada por cima cobre o texto. Coloque-a atrás com z-index e isolation.
- Use só para decoração: informação de verdade vai no HTML.

## pseudo-classes-no-styled-components
- Use &:hover, &:focus-visible, &:active e &:disabled.
- Nunca tire o contorno do foco sem colocar outro bem visível.
- focus-visible aparece para o teclado e não incomoda quem usa mouse.
- Em Server Components, prefira :first-of-type a :first-child na versão 6.

## responsividade-no-styled-components
- Escreva @media direto no componente, junto do estilo que ela muda.
- Guarde os tamanhos em um objeto e reaproveite.
- Comece pelo celular e acrescente para telas maiores.
- Não use JavaScript para saber a largura: o CSS já sabe.

## styled-components-no-nextjs
- No servidor, alguém precisa recolher o CSS e mandá-lo junto com o HTML.
- No Next.js: ligue styledComponents no next.config e envolva o layout em um registro.
- Desde a 6.3, funciona em Server Components, sem "use client".
- Neles, o ThemeProvider não tem efeito: use createTheme.

## desempenho-do-styled-components
- Poucas variações: interpolação comum. Muitas: variável CSS pelo style.
- Mais de 200 classes em um componente geram um aviso no console.
- Declare componentes e temas fora da renderização.
- Meça antes de otimizar. A 6.4 já ficou bem mais rápida.

## organizar-styled-components
- Poucos estilos: no mesmo arquivo do componente.
- Cresceu: um arquivo de estilos ao lado.
- Usado em várias telas: vira um componente compartilhado, com nome e variantes.
- O tema e o estilo global ficam em uma pasta própria.

## testar-styled-components
- Prefira testar texto, papel e comportamento a testar cores.
- jest-styled-components acrescenta toHaveStyleRule e funciona no Vitest.
- Se o componente usa o tema, renderize dentro do ThemeProvider.
- Aparência se confere com teste visual, comparando imagens.

## erros-comuns-no-styled-components
- Foco que some: componente declarado dentro de outro.
- Aviso de prop desconhecida: faltou o $.
- styled(Componente) sem efeito: ele não repassa o className.
- Nunca coloque texto digitado por usuários dentro do CSS.

## versoes-do-styled-components
- Em março de 2025, o projeto entrou em modo de manutenção.
- Em 2026, voltou a receber recursos: a 6.4 trouxe createTheme e mais desempenho.
- A 7 está em alpha, exige React 19 e troca o motor interno.
- Da 5 para a 6: use $ nas props, & nos estados e remova o pacote de tipos.

## alternativas-ao-styled-components
- CSS-in-JS com runtime: Styled Components e Emotion.
- Sem runtime, o CSS sai pronto do build: vanilla-extract, Linaria, Panda CSS.
- CSS Modules e Tailwind também não rodam nada no navegador.
- Já usa e funciona? Não há pressa para sair.

## cheat-sheet-de-styled-components
- Uma página de consulta: criar, estender, tema, animação e servidor.
- Travou? A tabela de sintomas está em Erros comuns.

## tocador-em-styled-components
- O projeto toca uma fila de músicas, com três temas trocados ao vivo e barra de progresso.
- Cinco perigos guiam o desenho, e quase todos vêm de estilo criado com a página aberta.
- Trocar o tema não muda nenhuma classe e não acorda nenhum componente.
- Na medição, cem avisos do ponteiro caíram de cerca de 3,4 para 0,14 segundo de trabalho.

## tocador-em-styled-components-arquitetura
- A fila é uma função pura: recebe um estado e uma ação e devolve o próximo estado.
- O som entra por uma porta, e nos testes quem atende é um aparelho de mentira.
- O ponteiro anda por um caminho separado, que não redesenha a tela.
- Um pedido antigo que falha não pode desligar a música nova.

## tocador-em-styled-components-tema-e-pecas
- createTheme devolve nomes de variáveis, e não cores.
- Trocar o tema muda um atributo do html, sem recalcular nenhum componente.
- As variantes do botão são blocos prontos, escolhidos por uma prop com cifrão.
- Estender um componente reaproveita o foco, o cursor e as variantes.

## tocador-em-styled-components-telas
- Só o arquivo da tela tem colunas, posição fixa e largura máxima.
- Estender a Pilha dá um nome ao lugar, sem mudar a peça original.
- A lista tem um componente estilizado que alcança as linhas pelo elemento.
- Com memo, trocar de música redesenha duas linhas.

## tocador-em-styled-components-movimento
- Um valor que muda sem parar não pode passar pela interpolação do estilo.
- A barra atualiza o próprio elemento, e o React não fica sabendo.
- Animações mexem só em transform e rotate, que o navegador faz com pouco trabalho.
- O padrão é parado: o movimento é acrescentado para quem não pediu sossego.

## tocador-em-styled-components-servidor
- O ServerStyleSheet anota o CSS que a página usou enquanto ela é montada.
- O tema vem de um cookie, para a primeira pintura já sair na cor certa.
- Uma senha sorteada por resposta diz ao navegador que estilo é nosso.
- As peças precisam ser criadas na mesma ordem no servidor e no navegador.

## tocador-em-styled-components-desempenho
- O maior ganho veio de tirar do React e do estilo o valor que muda sem parar.
- No servidor, três peças por linha custaram mais que o dobro de uma peça por lista.
- Trocar o tema com variáveis ajudou menos do que se costuma prometer.
- A biblioteca pesa cerca de 12 KB comprimidos, com ou sem capricho.

## tocador-em-styled-components-testes-e-entrega
- O aparelho de mentira falha quando o teste manda, sem caixa de som.
- A página é testada sem JavaScript, para provar que chegou vestida.
- Um teste conta as regras de estilo antes e depois de tocar.
- A biblioteca está ativa, mas depende sobretudo de uma pessoa.
