## o-que-e-html
- HTML (HyperText Markup Language) é a linguagem de marcação que descreve o conteúdo e a estrutura de uma página.
- O HTML diz o que cada parte é. O CSS cuida da aparência, e o JavaScript, do comportamento.
- HTML não é linguagem de programação: ele descreve, não decide nem repete.

## como-criar-uma-pagina-html
- Bastam um editor de texto e um navegador: salve o arquivo com a extensão `.html` e abra-o.
- O arquivo principal de uma pasta se chama `index.html`, porque é ele que o servidor entrega por padrão.
- F12 abre as ferramentas do navegador, que mostram a estrutura e deixam testar mudanças na hora.

## tags-elementos-e-atributos
- Tag é a marca, como `<p>`. Elemento é o conjunto: tag de abertura, conteúdo e tag de fechamento.
- Atributo é uma configuração na tag de abertura, como `href` em um link. O `id` não pode se repetir na página.
- Elementos vazios, como `img`, `br` e `input`, não têm conteúdo nem tag de fechamento.
- Feche as tags na ordem inversa em que abriu.

## comentarios-e-entidades-html
- Comentário fica entre `<!--` e `-->`. Não aparece na página, mas qualquer visitante lê no código-fonte.
- Para mostrar os sinais de menor e de E comercial como texto, escreva `&lt;` e `&amp;`.
- Com UTF-8, acentos e símbolos podem ser digitados direto, sem entidade.

## estrutura-html
- Toda página tem o `DOCTYPE`, o elemento `html`, o `head` (informações sobre a página) e o `body` (conteúdo visível).
- Sem o `DOCTYPE`, o navegador entra em um modo antigo e o layout fica imprevisível.
- Informe o idioma em `lang` e não esqueça `charset`, `viewport` e `title`.

## codificacao-e-meta-tags
- `<meta charset="UTF-8">` faz os acentos aparecerem certo. Deve estar no começo do `head`.
- A meta `viewport` é o que permite à página se adaptar ao celular. Não bloqueie o zoom nela.
- `description` ajuda no resultado de busca, `robots` controla a indexação, e `keywords` é ignorada pelo Google.

## titulos-e-cabecalhos
- `title` é o nome da página na aba e na busca. `h1` a `h6` são os títulos visíveis no conteúdo.
- Os níveis formam um sumário: `h1` é o assunto da página, `h2` uma seção, `h3` uma parte dela.
- Escolha o nível pela hierarquia, nunca pelo tamanho da letra, e não pule níveis ao descer.

## paragrafos-e-divisoes
- `p` é um parágrafo. `br` quebra a linha dentro dele, para endereços e poemas, nunca para criar espaço.
- `div` agrupa blocos e `span` envolve um trecho de texto. Nenhum dos dois tem significado.
- Espaços e quebras do código viram um espaço só na página.

## listas-em-html
- `ul` é para itens sem ordem, e `ol`, para passos ou classificação. Cada item é um `li`.
- Na lista aninhada, a lista de dentro fica dentro do `li`, e não solta entre dois itens.
- `start`, `reversed` e `type` mudam a numeração. O visual do marcador se ajusta no CSS.

## listas-de-descricao
- `dl` é a lista, `dt` é o termo e `dd` é a descrição dele.
- Serve para glossários, fichas técnicas e qualquer par de nome e valor.
- Um termo pode ter várias descrições, e vários termos podem dividir a mesma.

## favicon
- Favicon é o ícone do site na aba, nos favoritos e na tela inicial do celular.
- Três arquivos cobrem quase tudo: `favicon.ico`, um SVG e um PNG de 180 px para o iPhone.
- Se o ícone não mudar, a causa costuma ser o cache do navegador.

## do-html-ao-dom
- O navegador lê o texto do HTML e monta o DOM, uma árvore de elementos na memória.
- CSS, JavaScript e leitores de tela trabalham com o DOM, e não com o arquivo.
- Erros de marcação são corrigidos em silêncio, às vezes de um jeito que você não esperava.

## formatacao-de-texto-em-html
- `strong` marca importância e `em` marca ênfase na fala. Eles têm significado.
- `b`, `i` e `u` só separam o trecho do resto, sem dizer que é importante.
- Se a ideia é apenas mudar o visual, use CSS.

## marcacao-de-texto
- `mark` grifa um trecho relevante, e `small` é a letra miúda: avisos legais e observações.
- `del` e `ins` mostram uma edição, com data opcional. Para preço antigo, use `s`.
- `sup` é para expoentes e notas, e `sub`, para fórmulas como H₂O.

## citacao-e-codigo-em-html
- `blockquote` é a citação em bloco, e `q`, a curta, que recebe aspas do navegador.
- `code` marca código no meio do texto. `pre` preserva espaços e quebras de linha.
- Dentro de `pre`, o sinal de menor ainda precisa ser escrito como `&lt;`.

## datas-abreviacoes-e-idioma
- `time` mostra a data para a pessoa e guarda em `datetime` um formato que a máquina entende.
- Explique a sigla por extenso na primeira vez. O `title` de `abbr` não aparece no celular.
- `lang` em um trecho muda a pronúncia do leitor de tela e a hifenização.

## aparencia-do-texto
- O HTML diz o que o texto é. Tamanho, cor, fonte e espaçamento ficam no CSS.
- Não use `font`, `center` nem `big`: são obsoletos.
- Escreva o texto normalmente e deixe as maiúsculas para `text-transform`.

## links-em-html
- O link é um `a` com `href`. Sem `href`, ele não recebe foco nem funciona no teclado.
- O texto deve dizer o destino. Evite “clique aqui”.
- Abra na mesma aba por padrão. Se usar `target="_blank"`, avise no texto.
- Link leva a um lugar. Botão executa uma ação.

## links-internos-e-externos
- Endereço completo, com `https://`, serve para outros sites. Dentro do seu, use caminhos.
- `/pagina` parte da raiz do site. `pagina`, sem barra, parte da pasta da página atual, e `../` sobe uma pasta.
- Sem o `https://`, o navegador trata `www.site.com` como uma pasta do seu site.

## ancoras-na-pagina
- Dê um `id` à seção e aponte o link para `#id`. O endereço pode ser compartilhado já na seção certa.
- `scroll-margin-top` evita que um cabeçalho fixo cubra o título.
- Rolagem suave deve respeitar quem pediu menos movimento.

## links-de-contato-e-download
- `mailto:` abre o programa de e-mail, e `tel:` faz a ligação. Escreva o telefone com `+` e o código do país.
- `download` pede para salvar em vez de abrir, mas só vale para arquivos do mesmo site.
- Informe o tipo e o tamanho do arquivo no texto do link.

## imagens-em-html
- `img` precisa de `src` e `alt`. Informe também `width` e `height`.
- `figure` com `figcaption` liga a imagem à legenda.
- Não use a imagem direto do servidor de outra pessoa: ela pode sumir, e a banda é dela.

## texto-alternativo
- O `alt` é o texto que substitui a imagem quando ela não carrega e no leitor de tela.
- Escreva o que a imagem comunica naquele contexto, sem começar por “imagem de”.
- Imagem decorativa leva `alt=""`. Sem o atributo, o leitor de tela pode ler o nome do arquivo.

## formatos-de-imagem
- Para fotos, use AVIF ou WebP, com JPEG de reserva se precisar de navegadores antigos.
- Para ícones e logotipos, use SVG: é vetorial e fica nítido em qualquer tamanho.
- PNG serve para imagens que não podem perder nada, como capturas de tela. GIF animado é pesado: prefira vídeo.

## dimensoes-de-imagens
- `width` e `height` no HTML reservam o espaço e evitam que o texto pule quando a imagem chega.
- `max-width: 100%` com `height: auto` faz a imagem caber na tela sem distorcer.
- Diminuir a imagem no CSS não diminui o arquivo baixado.

## imagens-responsivas
- `srcset` lista os arquivos e as larguras deles. `sizes` diz quanto a imagem ocupa na tela. O navegador escolhe.
- `picture` serve para trocar o formato ou o enquadramento da imagem.
- O `img` é sempre obrigatório dentro de `picture`: é ele que aparece e leva o `alt`.

## carregamento-de-imagens
- `loading="lazy"` adia a imagem até ela chegar perto da tela. Use nas que ficam fora da primeira tela.
- `fetchpriority="high"` adianta a imagem principal da página. Use em uma só.
- Nunca coloque `loading="lazy"` na imagem do topo: ela demora mais a aparecer.

## mapas-de-imagens
- `map` e `area` criam regiões clicáveis sobre uma imagem, ligadas pelo atributo `usemap`.
- As coordenadas são fixas em pixels e não acompanham a imagem quando ela encolhe.
- Em página responsiva, use um SVG com links dentro.

## tabelas-em-html
- `table` é a tabela, `tr` é a linha, `th` é a célula de título e `td` é a célula de dado.
- `thead`, `tbody` e `tfoot` separam cabeçalho, corpo e rodapé.
- Tabela é para dados. Para dividir a página em colunas, use CSS.

## cabecalhos-de-tabela
- `th` com `scope="col"` dá nome à coluna, e com `scope="row"`, à linha.
- `caption` é o título da tabela e vem logo depois da abertura de `table`.
- Com esses elementos, o leitor de tela anuncia o título junto de cada dado.

## mesclagem-de-celulas
- `colspan` faz a célula ocupar várias colunas, e `rowspan`, várias linhas.
- Retire das linhas afetadas as células que foram ocupadas. A soma por linha precisa bater.
- Tabela muito mesclada é difícil de ler e de ouvir. Às vezes, duas tabelas simples resolvem melhor.

## estilizacao-de-tabelas
- `border-collapse: collapse` une as bordas, e `padding` nas células dá respiro.
- Alinhe textos à esquerda e números à direita, com `font-variant-numeric: tabular-nums`.
- Linhas zebradas usam `tbody tr:nth-child(even)`.

## tabelas-responsivas
- A solução mais simples é envolver a tabela em uma caixa com `overflow-x: auto`.
- Para poucas colunas, cada linha pode virar um cartão, com o nome do campo ao lado do valor.
- Não esconda dados importantes no celular nem gire o texto dos títulos.

## formularios-em-html
- `action` diz para onde os dados vão, e `method`, como: GET para buscar, POST para gravar.
- Só é enviado o campo que tem `name`. O `id` serve para o rótulo e o CSS.
- GET põe os dados no endereço. Senha e dado pessoal vão por POST, sempre com HTTPS.
- Para enviar arquivos, use `enctype="multipart/form-data"`.

## campos-de-formulario
- `input` é para uma linha, `textarea`, para textos longos, e `select`, para escolher em uma lista.
- O `value` de cada `option` é o que vai para o servidor. O texto é o que a pessoa vê.
- `readonly` é enviado, e `disabled` não.

## rotulos-e-grupos
- Todo campo precisa de um `label`, ligado pelo `for` com o mesmo valor do `id`.
- `fieldset` com `legend` dá nome a um grupo de campos, como as opções de uma pergunta.
- `aria-describedby` liga ao campo a dica ou a mensagem de erro.

## tipos-de-input
- O `type` muda o teclado do celular, a validação e o controle que aparece.
- `number` é para quantidades. CPF, CEP e cartão são texto com `inputmode="numeric"`.
- Um tipo desconhecido vira `text`: nada quebra.

## checkbox-radio-e-campo-oculto
- Rádio: uma opção só. Todas do grupo usam o mesmo `name`.
- Checkbox: nenhuma, uma ou várias. O que não está marcado não é enviado.
- Campo oculto não é secreto: qualquer pessoa pode ver e mudar o valor.

## campos-de-senha
- `type="password"` só esconde as letras na tela. Quem protege o envio é o HTTPS.
- Use `autocomplete` com `current-password` no login e `new-password` no cadastro.
- Não limite a senha a poucos caracteres nem impeça de colar.

## botoes-de-formulario
- Dentro de um formulário, um `button` sem `type` envia os dados.
- Use `type="button"` em tudo que não for o envio, como “mostrar senha”.
- Evite o botão de limpar: um clique errado apaga o que a pessoa escreveu.

## validacao-de-formularios-em-html
- `required`, `type`, `min`, `max`, `minlength` e `pattern` validam sem JavaScript.
- `:user-invalid` mostra o erro só depois que a pessoa mexeu no campo.
- A validação no navegador ajuda a pessoa. Quem protege o sistema é a validação no servidor.

## formularios-avancados
- `datalist` sugere valores, mas a pessoa pode digitar outro.
- `range` é para valores aproximados. Para um número exato, use `number`.
- `date` mostra a data no formato da pessoa e envia sempre como `2026-12-24`.
- `progress` mostra o andamento de uma tarefa, e `meter`, uma medida em uma escala.

## elementos-de-secao
- Elementos semânticos dizem o papel de cada região: `header`, `nav`, `main`, `aside` e `footer`.
- `article` faz sentido sozinho, fora da página. `section` é uma parte de um assunto e tem título.
- Só um `main` visível por página. Se nada combina, use `div`.

## elemento-search
- `search` marca a região de busca ou de filtros da página.
- Ele não envia nada: o formulário continua dentro dele.
- Substitui `role="search"` e funciona em todos os navegadores desde outubro de 2023.

## acessibilidade-no-html
- O elemento certo já vem com foco, teclado e nome para o leitor de tela.
- Tudo que funciona com o mouse precisa funcionar com Tab, Enter, espaço e Esc.
- Nunca remova o contorno de foco sem pôr outro no lugar.
- Teste sem o mouse, com zoom de 200% e com um leitor de tela.

## aria-basico
- ARIA muda só o que o leitor de tela anuncia. Não cria foco, teclado nem comportamento.
- Primeira regra: se existe um elemento HTML para isso, use o elemento.
- Os mais úteis são `aria-label`, `aria-expanded`, `aria-current`, `aria-live` e `aria-hidden`.

## audio-em-html
- `audio` com `controls` mostra o player do navegador. Sem `controls`, nada aparece.
- MP3 e AAC funcionam em todos os navegadores. WAV não é comprimido e pesa muito.
- Ofereça uma transcrição: é a alternativa para quem não ouve.

## video-em-html
- `video` precisa de `controls`, de `width` e `height` para reservar o espaço e de um `poster`.
- MP4 com H.264 toca em qualquer lugar. WebM com AV1 ou VP9 é menor.
- Vídeo automático só toca com `muted`, e no iPhone também precisa de `playsinline`.

## legendas-de-video
- `track` liga um arquivo `.vtt` ao vídeo, com o idioma em `srclang`.
- `captions` inclui os sons, para quem não ouve. `subtitles` é a tradução das falas.
- Muita gente vê vídeo sem som: a legenda ajuda todo mundo.

## iframe
- `iframe` mostra outra página dentro da sua, isolada dela.
- Sempre dê um `title`, use `loading="lazy"` e informe as medidas.
- `sandbox` tira poderes do conteúdo e `allow` libera recursos como tela cheia.

## svg-e-canvas
- SVG descreve formas: fica nítido em qualquer tamanho e aceita CSS e links.
- Canvas é uma área de pixels pintada por JavaScript, boa para jogos e milhares de pontos.
- Todo gráfico precisa de uma alternativa em texto.

## details-e-acordeoes
- `details` esconde o conteúdo, e `summary` é o título que abre e fecha.
- Vários `details` com o mesmo `name` formam um acordeão: abrir um fecha o outro.
- O `summary` deve ser o primeiro filho. Funciona com teclado e leitor de tela.

## elemento-dialog
- `dialog` aberto como modal prende o foco, fecha com Esc e impede o uso do resto da página.
- Abra com `command="show-modal"` no botão ou com `showModal()` no JavaScript, nunca só com `open`.
- `closedby="any"` também fecha ao clicar fora.
- `form method="dialog"` fecha a janela sem enviar nada ao servidor.

## popover
- `popover` no elemento e `popovertarget` no botão bastam para abrir e fechar.
- No modo `auto`, fecha com Esc, ao clicar fora ou ao abrir outro.
- O resto da página continua ativo. Se precisa bloquear, use `dialog`.

## command-e-commandfor
- `commandfor` aponta para o `id` do elemento, e `command` diz o que fazer com ele.
- Há comandos prontos para `dialog` e `popover`.
- Comandos seus começam com dois hifens e chegam ao elemento no evento `command`.

## conteudo-inativo
- `inert` tira clique, foco e leitura de tudo o que está dentro do elemento.
- O conteúdo continua visível. Deixe claro no visual que ele está desligado.
- Para esconder de vez, use `hidden`. O `dialog` modal já deixa o resto da página inativo.

## atributos-data
- `data-` seguido de um nome guarda um dado seu no elemento, sem inventar atributos.
- No JavaScript, `data-preco-kg` vira `dataset.precoKg`, sempre como texto.
- Não guarde segredos: qualquer visitante pode ler.

## template-e-slot
- `template` guarda um pedaço de HTML que não aparece nem carrega nada até ser clonado.
- Com `customElements.define`, você cria a sua tag. O nome precisa ter hífen.
- `slot` é a vaga do componente onde entra o conteúdo de quem usa.

## shadow-dom-declarativo
- O Shadow DOM isola o interior de um elemento: o CSS de fora não entra, e o de dentro não sai.
- Com `shadowrootmode` em um `template`, ele é criado pelo próprio HTML, sem JavaScript.
- O conteúdo de quem usa entra pelos `slot`. Cores e fontes herdadas ainda atravessam.

## scripts-na-pagina
- Um `script` comum no `head` para a leitura do HTML até baixar e rodar.
- `defer` baixa em paralelo e roda no final, na ordem. É a melhor escolha para o código da página.
- `async` roda assim que chega, sem ordem: bom para medição e anúncios.
- `type="module"` já se comporta como `defer`.

## seo-e-open-graph
- Para a busca, o essencial é um `title` único, um bom conteúdo, títulos em ordem e links de verdade.
- As tags `og:` montam a prévia do link nas redes e nos aplicativos de mensagem.
- `canonical` aponta o endereço oficial quando a mesma página existe em mais de um.
- Dados estruturados em JSON-LD descrevem o conteúdo, mas não garantem destaque na busca.

## validador-de-html
- O navegador corrige erros em silêncio. O validador do W3C os mostra.
- Os erros mais comuns são tag sem fechar, `id` repetido e elemento no lugar errado.
- Antes de publicar, confira título, idioma, viewport, `alt`, rótulos e teclado.

## portal-de-noticias-em-html
- O portal tem capa, notícia, busca e comentários, e tudo funciona sem JavaScript.
- Cinco perigos guiam o desenho: página muda, peso das fotos, tela que pula, formulário que perde texto e código no comentário.
- O HTML fica em arquivos próprios, com lacunas que o servidor preenche.
- Na medição final, a capa foi de 32 segundos para pouco mais de 1 segundo numa rede ruim.

## portal-de-noticias-em-html-arquitetura
- O princípio vale para HTML: o de dentro não conhece o de fora.
- O conteúdo não sabe que existe HTML, e o HTML não depende de estilo nem de script.
- Um preenchedor de sessenta linhas junta dados e moldes.
- Todo texto é escapado por padrão, e a exceção fica visível no molde.

## portal-de-noticias-em-html-estrutura
- Os marcos da página formam um mapa, e o leitor de tela pula de um para outro.
- Os títulos formam um sumário, sem saltar níveis.
- O primeiro Tab da página oferece pular o menu.
- O link fica no título do cartão, e não no cartão inteiro.

## portal-de-noticias-em-html-noticia
- Cada tipo de bloco do texto tem uma etiqueta que diz o que ele é.
- A tabela liga cada valor ao nome da linha e da coluna.
- O botão de compartilhar abre e fecha uma janela sem nenhum script.
- Os dados estruturados contam ao buscador quem escreveu, quando e sobre o quê.

## portal-de-noticias-em-html-imagens
- O navegador escolhe o arquivo sozinho, conforme a tela e os formatos que conhece.
- Largura e altura no HTML reservam o espaço antes de a foto chegar.
- A foto principal tem prioridade alta, e as outras esperam a rolagem.
- O programa que gera as versões roda uma vez, antes de publicar.

## portal-de-noticias-em-html-comentarios
- Todo campo tem um rótulo visível, que também aumenta a área de toque.
- Quando algo falha, a página volta preenchida, com o foco no resumo dos erros.
- O erro fica ligado ao campo, e o leitor de tela lê os dois juntos.
- Depois de publicar, o servidor redireciona, e recarregar a página não envia de novo.

## portal-de-noticias-em-html-sem-javascript
- O básico é feito com link, formulário e popover, que o navegador já sabe usar.
- O script só acrescenta, e nada quebra quando ele não chega.
- O servidor entrega a página pronta, e o texto aparece antes de qualquer arquivo extra.
- Uma política de segurança diz ao navegador para não executar o que não é nosso.

## portal-de-noticias-em-html-desempenho-e-entrega
- A mesma capa foi medida nas duas versões, com rede e processador lentos de propósito.
- O peso caiu de 8,3 MB para 174 KB, quase tudo por causa das fotos.
- Os testes navegam sem JavaScript, sem mouse e com um comentário malicioso.
- O verificador automático acha parte das falhas, e o resto exige uma pessoa usando a página.
