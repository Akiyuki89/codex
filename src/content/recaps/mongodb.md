## o-que-e-o-mongodb
- O MongoDB guarda documentos, que são fichas com campos e valores.
- Documentos parecidos moram juntos em uma coleção.
- Cada ficha pode ter listas e outras fichas dentro dela.
- É um banco NoSQL de uso geral, para sites, aplicativos e sistemas.

## banco-de-documentos-e-banco-de-tabelas
- Banco de tabelas separa os dados e junta com JOIN na hora de ler.
- Banco de documentos guarda junto o que é lido junto.
- Tabelas evitam repetição; documentos evitam junções.
- Os dois têm índices, transações e regras de formato.

## quando-usar-mongodb
- Use quando a tela lê uma ficha inteira de cada vez.
- Use quando cada item tem campos diferentes.
- Pense duas vezes se quase toda consulta cruza muitos assuntos.
- O que o time sabe operar pesa tanto quanto a tecnologia.

## como-o-mongodb-funciona-por-dentro
- O programa do servidor se chama mongod e atende na porta 27017.
- Primeiro ele procura na memória; o disco é o plano B.
- Toda escrita passa por um diário antes de ser confirmada como durável.
- Em produção, três servidores guardam a mesma cópia.

## versoes-e-licenca-do-mongodb
- Community é grátis; Enterprise é paga; Atlas é o serviço pronto na nuvem.
- Você pode usar a Community em sistemas comerciais sem pagar.
- A versão tem dois números que importam: a principal e a menor.
- Comece projeto novo na versão estável mais recente que o seu provedor oferece.

## mongodb-com-docker
- Um arquivo compose.yaml guarda a receita do banco.
- O volume guarda os dados fora do contêiner.
- Prenda a porta em 127.0.0.1 para ninguém da rede entrar.
- Senha desde o primeiro dia, mesmo no estudo.

## instalar-o-mongodb
- No Windows há um instalador com janelas.
- No macOS, o Homebrew instala pelo canal oficial.
- No Ubuntu, você cadastra o repositório da MongoDB e usa o apt.
- No Windows, o mongosh é instalado à parte.

## banco-gratis-no-atlas
- O plano grátis não vence e guarda até 0,5 GB.
- Você precisa liberar duas coisas: o usuário e o endereço IP.
- Cabe um cluster grátis por projeto do Atlas.
- Serve para estudo e protótipo; para produção, os limites apertam.

## mongosh
- show dbs, use e show collections são o mapa da casa.
- db é sempre o banco em que você está agora.
- Dentro dele, vale JavaScript comum.
- Dá para rodar um arquivo inteiro de comandos.

## compass-do-mongodb
- É grátis e feito pela própria MongoDB.
- Serve para olhar fichas, filtrar e editar sem decorar comandos.
- A aba de agregação mostra o resultado de cada etapa.
- Ele também tem um mongosh embutido.

## mongodb-no-vs-code
- A extensão se chama MongoDB for VS Code e é oficial.
- Playground é um arquivo de rascunho que roda no banco.
- Os rascunhos podem ir para o Git com o projeto.
- Dá para gerar o código da consulta na sua linguagem.

## string-de-conexao-do-mongodb
- Ela junta usuário, senha, servidores, banco e opções.
- mongodb+srv descobre os servidores pelo DNS e liga o TLS.
- Sinais especiais na senha precisam ser codificados.
- Ela contém a senha, então não vai para o Git.

## criar-banco-e-colecao
- O comando use só escolhe o nome; nada é criado ainda.
- Banco e coleção nascem com a primeira ficha.
- createCollection serve quando você quer regras desde o início.
- Apagar um banco ou uma coleção não tem desfazer.

## primeiro-documento-no-mongodb
- insertOne guarda e devolve o identificador da ficha.
- find acha por um exemplo do que você procura.
- updateOne muda só os campos que você indicar.
- deleteOne apaga a primeira ficha que combinar.

## mongoimport-e-mongoexport
- mongoimport lê JSON, CSV e TSV.
- Em CSV, diga o tipo de cada coluna para o número não virar texto.
- O modo upsert atualiza as fichas que já existem.
- Para cópia de segurança, use mongodump, e não mongoexport.

## dados-de-exemplo-do-mongodb
- No Atlas, um botão carrega conjuntos prontos, como o de filmes.
- Com um laço no mongosh, você cria milhares de fichas em segundos.
- Uma semente fixa faz o sorteio dar sempre o mesmo resultado.
- Nunca treine com dados reais de clientes.

## ler-erros-do-mongodb
- MongoServerError veio do banco; ele ouviu e recusou.
- MongoServerSelectionError quer dizer que ninguém atendeu.
- SyntaxError e ReferenceError são do JavaScript que você digitou.
- Leia o começo e o código; o resto é detalhe.

## json-e-bson
- JSON é texto e só conhece seis tipos.
- BSON é binário e tem data, decimal, binário e outros.
- O programa converte de um para o outro por você.
- Extended JSON escreve os tipos extras em texto, com nomes que começam com cifrão.

## objectid
- Toda ficha tem um campo _id único na coleção.
- Se você não disser qual, nasce um ObjectId.
- Ele começa com a data e a hora da criação.
- Texto com as mesmas letras não é a mesma coisa que o ObjectId.

## escolher-o-id-do-documento
- O _id aceita texto, número, UUID e até uma ficha pequena.
- Um bom _id é único e nunca muda.
- E-mail e telefone mudam, então não servem.
- Número em sequência exige um contador e cria uma fila.

## textos-numeros-e-booleanos-no-mongodb
- Texto é sempre UTF-8, então acentos e emojis cabem.
- Há três tipos de número comuns, e cada um tem a sua faixa.
- Número entre aspas é texto e ordena errado.
- O banco compara 5 e 5.0 como iguais, mas não 5 e "5".

## decimal128
- O tipo double guarda valores aproximados.
- Decimal128 guarda até 34 dígitos exatos.
- Centavos em número inteiro também resolvem.
- Escolha um jeito e use no sistema inteiro.

## datas-no-mongodb
- Data é um tipo próprio, e não um texto.
- Tudo é guardado em UTC, com precisão de milissegundo.
- O fuso entra na hora de mostrar ou de agrupar por dia.
- Para buscar um dia inteiro, use início incluído e fim excluído.

## null-e-campo-ausente-no-mongodb
- Campo ausente quer dizer que ninguém disse nada.
- null quer dizer que alguém disse que não há.
- Texto sem letras é um valor, e quase sempre um descuido.
- Buscar por null traz os nulos e os ausentes.

## dados-binarios-e-uuid-no-mongodb
- Binário guarda bytes, como uma miniatura ou uma assinatura.
- UUID guardado como binário ocupa menos que como texto.
- UUID versão 7 nasce em ordem de tempo.
- Arquivo grande não vai em campo binário.

## documentos-aninhados
- Uma ficha dentro da outra agrupa o que anda junto.
- Para chegar ao campo de dentro, use o ponto, entre aspas.
- Trocar a ficha de dentro inteira apaga o que você não repetir.
- O limite é de cem níveis, mas três já é bastante.

## arrays-no-mongodb
- Uma lista guarda textos, números ou fichas.
- Buscar por um valor acha as fichas que o contêm.
- A primeira posição é a zero.
- Lista que cresce para sempre é um problema de modelagem.

## limite-de-16-mb
- O teto vale para a ficha inteira, com tudo o que há dentro.
- Dezesseis MB é muito texto; um livro costuma ter cerca de 1 MB.
- Ficha boa tem poucos KB.
- Arquivo grande vai para o GridFS ou para um serviço de arquivos.

## nomes-de-campos-e-colecoes
- Coleção no plural, campo no singular, lista no plural.
- Um estilo só para juntar palavras, do começo ao fim.
- O banco diferencia maiúsculas de minúsculas.
- Evite ponto, cifrão, acento e espaço.

## colecoes-limitadas
- O tamanho é definido na criação, em bytes.
- As fichas ficam na ordem em que chegaram.
- As mais antigas somem sozinhas.
- Na maioria dos casos, o índice TTL é uma escolha melhor.

## colecoes-clustered
- Numa coleção comum, o índice do _id e as fichas ficam separados.
- Na agrupada, as fichas ficam guardadas em ordem de _id.
- Ajuda buscas por faixa de _id e economiza espaço.
- Só dá para escolher na criação da coleção.

## insertone-e-insertmany
- insertOne recebe uma ficha; insertMany recebe uma lista.
- Os dois devolvem os identificadores criados.
- Uma viagem com mil fichas é muito mais rápida que mil viagens.
- A coleção nasce sozinha se ainda não existir.

## insercao-em-ordem-e-fora-de-ordem
- O padrão é em ordem, e para no primeiro erro.
- Com ordered false, só as fichas ruins ficam de fora.
- Nos dois casos, o que já entrou continua lá.
- Fora de ordem é ótimo para repetir uma importação.

## erro-11000-chave-duplicada
- O erro 11000 vem de um índice único.
- A mensagem diz qual índice e qual valor se repetiu.
- Trate no código e avise a pessoa com uma frase clara.
- Conferir antes de inserir não resolve quando há duas pessoas ao mesmo tempo.

## updateone-updatemany-e-replaceone
- O primeiro argumento diz qual ficha; o segundo diz a mudança.
- updateOne muda a primeira que combinar; updateMany muda todas.
- replaceOne troca a ficha inteira, menos o _id.
- Confira matchedCount e modifiedCount.

## set-unset-e-rename-no-mongodb
- $set cria o campo se ele não existe, ou troca o valor.
- $unset remove o campo, e não só o valor.
- $rename troca o nome sem mudar o conteúdo.
- Com ponto, os três alcançam campos de dentro.

## inc-mul-min-e-max
- $inc soma; com número negativo, diminui.
- $mul multiplica, bom para reajustes.
- $max guarda o recorde; $min guarda o menor.
- Ler, somar no programa e gravar perde contagens.

## currentdate-no-mongodb
- $currentDate grava a hora do servidor.
- Vários programas com relógios diferentes ficam de acordo.
- Guarde criadoEm uma vez e atualizadoEm em toda mudança.
- O banco não faz isso sozinho; é preciso pedir.

## upsert-no-mongodb
- A opção upsert true cria a ficha quando ninguém combina.
- Os valores de igualdade do filtro entram na ficha nova.
- $setOnInsert só vale no nascimento.
- O campo do filtro precisa de índice único para não duplicar.

## findoneandupdate
- updateOne devolve contagens; este devolve a ficha.
- Por padrão vem a ficha de antes da mudança.
- returnDocument after traz a ficha de depois.
- Serve para filas, contadores e reservas.

## atualizar-com-pipeline
- Os colchetes transformam a mudança em um pipeline.
- Com cifrão entre aspas, você lê outro campo da ficha.
- Cada etapa enxerga o resultado da anterior.
- Serve para migrar dados sem trazer nada para o programa.

## push-addtoset-e-each
- $push coloca no fim da lista, mesmo que repita.
- $addToSet só coloca se o valor ainda não está lá.
- $each permite vários valores de uma vez.
- Se a lista não existe, ela nasce.

## pull-pop-e-pullall
- $pull tira todos os itens que combinam com a condição.
- $pop tira um item do fim ou do começo.
- $pullAll tira os valores exatos que você listar.
- Nenhum deles apaga a ficha.

## operador-posicional-no-mongodb
- O cifrão é a posição do item que o filtro achou.
- O campo da lista precisa aparecer no filtro.
- Só o primeiro item que combina é mudado.
- Com duas condições no mesmo item, use $elemMatch.

## arrayfilters
- Colchetes sem nome mudam todos os itens da lista.
- Colchetes com apelido mudam só os que passam na regra.
- As regras ficam na opção arrayFilters.
- Funciona também em lista dentro de lista.

## slice-em-arrays-do-mongodb
- $slice corta a lista logo depois do $push.
- Número negativo guarda os últimos; positivo guarda os primeiros.
- Com $sort junto, vira um ranking que se mantém sozinho.
- Sempre precisa vir com $each.

## deleteone-e-deletemany
- deleteOne apaga a primeira ficha que combina.
- deleteMany apaga todas as que combinam.
- Filtro sem condições combina com tudo.
- Não há lixeira; só a cópia de segurança salva.

## exclusao-logica-no-mongodb
- Marcar é gravar a data em que a ficha foi apagada.
- Toda consulta precisa ignorar as marcadas.
- Um índice parcial mantém as buscas rápidas.
- Dado pessoal com pedido de exclusão precisa sair de verdade.

## bulkwrite
- Mistura tipos diferentes de escrita no mesmo pedido.
- Uma viagem no lugar de milhares.
- Tem modo em ordem e fora de ordem.
- Desde a versão 8, um pedido pode tocar várias coleções.

## escrita-atomica-em-um-documento
- Uma escrita em uma ficha é sempre tudo ou nada.
- Isso vale para vários campos e listas da mesma ficha.
- A condição no filtro faz o papel da trava.
- Guardar junto o que muda junto evita transações.

## find-e-findone
- O filtro é uma ficha com o que você procura.
- Vários campos no filtro querem dizer "e também".
- find devolve um cursor; findOne devolve uma ficha ou null.
- Sem filtro, vem tudo.

## operadores-de-comparacao-no-mongodb
- O operador vai em uma ficha no lugar do valor.
- Dois operadores no mesmo campo formam uma faixa.
- $in pergunta se o valor é um dos da lista.
- $ne e $nin também trazem quem não tem o campo.

## and-or-not-e-nor
- A vírgula entre campos já é um "e".
- $or recebe uma lista, e basta uma condição valer.
- $and só é necessário quando o mesmo campo ou operador se repete.
- $not nega uma comparação; $nor nega uma lista inteira.

## exists-e-type
- $exists true traz quem tem o campo, mesmo nulo.
- $exists false traz quem não tem.
- $type encontra valores guardados no tipo errado.
- Juntos, eles fazem uma faxina na coleção.

## projecao-no-mongodb
- Um liga o campo; zero desliga.
- Não dá para misturar ligar e desligar, exceto com o _id.
- O _id vem sempre, a não ser que você peça para tirar.
- Projeção não protege dados; ela só escolhe o que viaja.

## ordenar-limitar-e-pular
- 1 é do menor para o maior; -1 é do maior para o menor.
- Sem sort, a ordem não é garantida.
- O banco sempre ordena antes de pular e limitar.
- Um desempate pelo _id deixa a ordem firme.

## contar-documentos
- countDocuments aceita filtro e dá o número exato.
- estimatedDocumentCount não aceita filtro e responde na hora.
- Contar com filtro sem índice lê a coleção inteira.
- Para saber se existe, não conte; busque uma.

## distinct-no-mongodb
- Recebe o nome do campo e, se quiser, um filtro.
- Devolve uma lista de valores, e não fichas.
- Em campo de lista, olha item por item.
- Para saber quantos de cada, use agregação.

## buscar-campos-aninhados
- Escreva o caminho com pontos, sempre entre aspas.
- Comparar o objeto inteiro exige tudo igual, até a ordem.
- O ponto também atravessa listas de fichas.
- Dá para criar índice no campo de dentro.

## buscar-em-arrays
- Sem colchetes quer dizer "contém".
- Com colchetes quer dizer "é exatamente esta lista".
- Duas comparações soltas podem ser atendidas por itens diferentes.
- Um índice em campo de lista funciona normalmente.

## elemmatch
- Sem ele, cada condição pode ser atendida por um item diferente.
- Com ele, um único item precisa cumprir todas.
- Para uma condição só, não é preciso.
- Na projeção, ele devolve só o item que combinou.

## all-e-size
- $all exige todos os valores, em qualquer ordem.
- $size só aceita um número exato.
- Para "pelo menos dois", pergunte se existe o segundo item.
- Um contador guardado na ficha resolve perguntas de tamanho.

## expressoes-regulares-no-mongodb
- Entre barras fica o pedaço que você procura.
- O chapéu no começo quer dizer "começa com".
- A letra i depois da barra ignora maiúsculas.
- Só o "começa com" aproveita bem o índice.

## expr-no-mongodb
- Com $expr, o filtro pode usar expressões da agregação.
- O cifrão antes do nome quer dizer "o valor deste campo".
- Funciona melhor junto com um filtro comum.
- Se a pergunta se repete, guarde a resposta em um campo.

## collation-no-mongodb
- Sem collation, o banco compara o código de cada letra.
- A força 1 ignora acentos e maiúsculas.
- A força 2 ignora só as maiúsculas.
- O índice precisa ter a mesma collation da consulta.

## cursor-do-mongodb
- O cursor é um marcador de página no resultado.
- O primeiro pacote traz 101 fichas; os outros são maiores.
- Ler com for await usa pouca memória.
- Um cursor parado por dez minutos é fechado.

## paginacao-com-skip
- Pular é ler e descartar, não é saltar.
- A primeira página é rápida; as últimas são lentas.
- Fichas novas empurram as outras e causam repetição.
- Serve para listas pequenas e telas de administração.

## paginacao-por-cursor-no-mongodb
- Guarde o valor do último item e peça os seguintes.
- Todas as páginas têm o mesmo custo.
- Fichas novas não empurram a lista.
- Com empate, use dois campos na comparação.

## maxtimems
- maxTimeMS é um prazo que o próprio banco obedece.
- No driver, cada etapa tem o seu próprio prazo.
- Estourar o prazo é um aviso de que falta índice.
- Sem prazo, uma consulta ruim pode travar todas as outras.

## erros-comuns-nas-buscas-do-mongodb
- Resultado sem fichas raramente é erro do banco.
- Confira o banco, o nome do campo e o tipo, nesta ordem.
- Tire condições até achar a que derruba.
- Resultado demais costuma ser lista ou filtro repetido.

## modelar-a-partir-das-consultas
- Comece pelas telas, e não pelas entidades.
- Anote o que cada tela lê, com que filtro e com que frequência.
- O que aparece junto na tela tende a ficar junto na ficha.
- Otimize o que acontece mil vezes, e não o que acontece uma.

## embutir-ou-referenciar
- Embutir é guardar dentro; referenciar é guardar o _id do outro.
- Na dúvida, embuta o que é lido junto e tem tamanho limitado.
- Referencie o que cresce sem teto ou é compartilhado.
- Dá para fazer os dois: referência com um resumo junto.

## relacao-um-para-um-no-mongodb
- O padrão é embutir: uma ficha, uma leitura.
- Separe se a parte é grande e pouco lida.
- Separe se a parte é sigilosa e tem outras regras de acesso.
- Use o mesmo _id nas duas coleções.

## relacao-um-para-muitos-no-mongodb
- Poucos e lidos juntos ficam dentro da ficha.
- Centenas ficam em outra coleção, com os _id em uma lista ou no filho.
- Milhões sempre apontam para o dono, e nunca o contrário.
- Pergunte pelo máximo, e não pela média.

## relacao-muitos-para-muitos-no-mongodb
- Não é preciso uma terceira coleção na maioria dos casos.
- A lista fica do lado que tem menos ligações.
- O outro lado busca pela lista, com índice.
- Se a ligação tem dados próprios, ela vira uma coleção.

## repetir-dados-de-proposito
- Uma cópia troca trabalho na leitura por trabalho na escrita.
- Vale quando se lê muito e muda pouco.
- Algumas cópias não devem mudar nunca, como o preço da compra.
- Decida quem é a fonte e como as cópias são atualizadas.

## do-sql-para-documentos
- Tabelas de itens e de detalhes viram listas dentro da ficha.
- Tabelas de códigos viram texto.
- Tabelas de ligação costumam virar uma lista de _id.
- Migre uma parte de cada vez, com as duas rodando.

## padrao-atributo
- Campos diferentes por ficha viram uma lista de nome e valor.
- Um índice composto atende a todos os filtros.
- A busca usa $elemMatch, com nome e valor no mesmo item.
- O índice curinga é uma saída parecida, com outro custo.

## padrao-balde
- Muitas fichas pequenas viram poucas fichas médias.
- O balde tem um limite, por tempo ou por quantidade.
- O índice encolhe na mesma proporção.
- Para medições, as séries temporais já fazem isso sozinhas.

## padrao-valor-calculado
- A conta sai da leitura e vai para a escrita.
- Vale quando se lê muito mais do que se grava.
- $inc mantém somas e contagens sem ler antes.
- Tenha um jeito de recalcular do zero.

## padrao-referencia-estendida
- Guarde o _id e mais os poucos campos que a tela usa.
- A lista aparece com uma busca só.
- Escolha campos que quase nunca mudam.
- O detalhe completo continua na outra coleção.

## padrao-subconjunto
- Os itens mais vistos ficam na ficha; todos ficam em outra coleção.
- Fichas menores deixam caber mais coisas na memória.
- Cada item novo é gravado nos dois lugares.
- A ficha principal usa $slice para não crescer.

## padrao-excecao
- Não estrague o desenho de todos por causa de poucos.
- A ficha gigante ganha uma marca e continua em outra.
- O código confere a marca e só então busca o resto.
- Combina com redes sociais, vendas e conteúdo que viraliza.

## padrao-polimorfico
- Um campo tipo diz como ler a ficha.
- Os campos comuns têm o mesmo nome em todas.
- Junte o que é buscado junto.
- A coleção única leva a ideia além e guarda assuntos ligados lado a lado.

## arvores-no-mongodb
- Guardar só o pai é compacto, mas subir a árvore custa buscas.
- Guardar todos os antepassados responde quase tudo de uma vez.
- Mover um galho exige atualizar os descendentes.
- Árvore pequena e fixa pode caber em uma ficha só.

## versao-do-documento-e-do-esquema
- A versão do esquema marca o formato da ficha.
- A versão do documento guarda o histórico de mudanças.
- O código lê os formatos antigos e grava no novo.
- O histórico fica em outra coleção, para não pesar.

## padrao-arquivo-morto
- Dados velhos ocupam memória, índice e cópia de segurança.
- Copie, confira e só então apague.
- A ficha arquivada precisa fazer sentido sozinha.
- No Atlas, o Online Archive faz isso por regra.

## validacao-com-json-schema-no-mongodb
- As regras ficam na coleção e valem para todos os programas.
- Dá para exigir campos, tipos, faixas e listas de valores.
- O erro diz qual campo falhou e por quê.
- Valide o essencial; o resto fica no código.

## validar-colecoes-com-dados-antigos
- A regra nova não apaga nem muda o que já existe.
- O modo warn deixa passar e anota no registro.
- O nível moderate poupa as fichas antigas que já eram inválidas.
- $nor com o esquema encontra as fichas fora da regra.

## migrar-formato-sem-parar
- Primeiro o código que entende os dois formatos, depois os dados.
- Converta em lotes pequenos, com pausa.
- Cada etapa pode voltar atrás.
- Só apague o formato antigo quando ninguém mais o usa.

## arrays-sem-limite
- Pergunte sempre qual é o maior tamanho possível da lista.
- A ficha inteira é lida e gravada de novo a cada mudança.
- Um índice em lista gigante multiplica as entradas.
- As saídas são outra coleção, balde ou subconjunto.

## erros-de-modelagem-no-mongodb
- Uma coleção por cliente ou por dia não escala.
- Copiar as tabelas do SQL deixa tudo lento.
- Índice que ninguém usa também custa.
- Quase todos têm conserto sem recomeçar.

## modelar-uma-loja-no-mongodb
- O pedido é uma foto; o produto muda.
- O estoque baixa com a condição no filtro.
- O carrinho cabe na ficha e expira sozinho.
- Cada índice nasce de uma tela.

## modelar-uma-rede-social-no-mongodb
- Cada "seguir" é uma ficha pequena, com índice nos dois sentidos.
- O feed pode ser montado na leitura ou na escrita.
- Famosos pedem tratamento à parte.
- Curtir usa o par pessoa e post como identificador.

## modelar-multi-tenant-no-mongodb
- O mais comum é uma coleção só, com o código da empresa em toda ficha.
- O código vem primeiro em todos os índices.
- O filtro da empresa precisa morar em um lugar só do código.
- Banco separado custa mais e isola melhor.

## indice-no-mongodb
- Sem índice, o banco lê a coleção inteira para achar uma ficha.
- Com índice, lê só as que servem.
- Cada índice ocupa memória e disco, e é atualizado em toda gravação.
- O _id já tem um índice, criado sozinho.

## indice-simples-no-mongodb
- createIndex com o campo e a direção cria a lista.
- Com um campo só, 1 ou -1 tanto faz.
- Serve para igualdade, faixa e ordenação.
- Alcança campos de dentro, com ponto.

## indice-composto-no-mongodb
- A lista é ordenada pelo primeiro campo, e o segundo desempata.
- Serve para buscas que usam os campos do começo.
- Pular o primeiro campo perde quase todo o ganho.
- Um composto substitui o índice simples do primeiro campo.

## regra-esr
- E de igualdade, S de ordenação, R de intervalo.
- A igualdade leva a um trecho contínuo da lista.
- Se a faixa vier antes, a ordem se perde e o banco ordena na memória.
- É um bom começo, e o explain confirma.

## indice-multikey
- Um índice em campo que é lista vira multikey sozinho.
- Cada item da lista é uma entrada a mais.
- Um índice só pode ter uma lista por ficha.
- Listas grandes multiplicam o tamanho e o custo da escrita.

## indice-unico-no-mongodb
- unique true impede dois valores iguais.
- Conferir antes, no código, não basta.
- Campo ausente conta como null, e só uma ficha pode ficar sem.
- Com índice composto, o que não repete é a combinação.

## consulta-coberta-no-mongodb
- Filtro e resposta precisam caber no índice.
- O _id tem de sair da resposta, ou entrar no índice.
- O sinal é totalDocsExamined igual a zero.
- Não funciona com campos que são lista.

## indice-parcial-e-esparso
- O parcial guarda só as fichas que passam em um filtro.
- O esparso guarda só as que têm o campo.
- A consulta precisa incluir a condição do índice.
- Prefira o parcial, que faz tudo o que o esparso faz.

## indice-ttl
- O campo precisa ser data, e não texto.
- A limpeza roda a cada minuto, então há atraso.
- Dá para contar do momento ou marcar o vencimento.
- A ficha apagada não volta.

## indice-de-texto-no-mongodb
- O índice separa o texto em palavras e guarda a raiz de cada uma.
- Só um índice de texto por coleção, com vários campos.
- Espaço quer dizer "ou"; aspas, a frase; hífen, "sem".
- Não acha pedaço de palavra nem perdoa erro de digitação.

## indice-com-hash-no-mongodb
- O valor vira um número que não lembra o original.
- Valores vizinhos ficam longe uns dos outros.
- Não serve para faixa nem para ordenar.
- O uso principal é dividir dados entre servidores.

## indice-curinga
- Indexa todos os campos da ficha, ou todos dentro de um deles.
- Serve quando cada ficha tem campos próprios.
- Cada consulta aproveita um campo só da parte curinga.
- Não é desculpa para não pensar nos índices.

## indices-geoespaciais
- Guarde pontos no formato GeoJSON, com longitude primeiro.
- $near traz os mais próximos, em ordem.
- $geoWithin diz o que está dentro de uma área.
- $geoNear, na agregação, também devolve a distância.

## indice-com-collation
- A collation define como comparar textos.
- strength 2 ignora maiúsculas; strength 1, também os acentos.
- O índice só é usado se a consulta tiver a mesma collation.
- Dá para fixar a regra na coleção inteira.

## explain-no-mongodb
- explain executionStats roda a consulta e mostra os números.
- Compare o que devolveu com o que precisou ler.
- O ideal é ler perto do que devolve.
- Depois de cada índice novo, meça de novo.

## ixscan-e-collscan
- COLLSCAN leu a coleção inteira.
- IXSCAN leu um trecho do índice.
- FETCH abriu as fichas.
- SORT ordenou na memória, sinal de índice faltando.

## escolha-do-plano-no-mongodb
- Os planos possíveis correm juntos por um momento.
- O que achar mais resultados com menos trabalho vence.
- O vencedor fica guardado para consultas parecidas.
- hint força um índice, e deve ser o último recurso.

## criar-indice-com-o-sistema-no-ar
- A criação só trava a coleção no começo e no fim.
- O resto do tempo, leituras e escritas continuam.
- Consome disco, memória e processador.
- Faça em horário calmo e acompanhe o progresso.

## esconder-indice-antes-de-apagar
- hideIndex tira o índice das escolhas do banco.
- Ele continua sendo mantido a cada gravação.
- unhideIndex traz de volta em um instante.
- Só apague depois de alguns dias sem queixa.

## indices-sem-uso-no-mongodb
- $indexStats mostra os usos desde a última partida.
- Em um grupo, confira todos os servidores.
- Um índice que é o começo de outro costuma sobrar.
- Esconda antes de apagar.

## quantos-indices-no-mongodb
- O teto é 64 por coleção, e o bom senso fica bem abaixo.
- Dez índices são dez escritas a mais por ficha nova.
- Índices que não cabem na memória derrubam tudo.
- Um composto bem pensado substitui três simples.

## match-e-project
- A etapa match aceita os mesmos filtros do find.
- Ponha o match o mais cedo possível.
- A etapa project escolhe, renomeia e calcula campos.
- Em project, 1 mostra, 0 esconde e o cifrão lê um campo.

## set-unset-e-replaceroot
- set acrescenta ou troca campos e mantém o resto.
- addFields é o nome antigo do mesmo comando.
- unset tira campos.
- replaceWith promove uma ficha de dentro a ficha principal.

## sort-limit-e-skip
- Ordenar e cortar juntos é mais leve do que ordenar tudo.
- A mesma etapa em outro lugar dá outra resposta.
- Desempate pelo _id para o resultado ser sempre igual.
- Um sort no começo pode usar índice.

## group-e-acumuladores
- O _id do group diz como separar os montes.
- Os outros campos são contas sobre cada monte.
- _id null faz um monte só, com tudo.
- top e topN trazem o melhor de cada monte.

## count-e-sortbycount
- count devolve uma ficha só, com o número.
- sortByCount agrupa, conta e já ordena.
- Com unwind antes, conta os itens das listas.
- Os dois são formas curtas de group.

## unwind
- Cada item da lista vira uma ficha, com o resto repetido.
- Listas vazias somem, a menos que você peça para manter.
- Depois dele, é possível agrupar por item.
- Para contas dentro da própria ficha, há jeito melhor.

## lookup-no-mongodb
- O resultado chega sempre como lista, mesmo com um só.
- Crie índice no campo da outra coleção.
- Quem não combina fica com a lista vazia.
- Se toda tela precisa de lookup, reveja a modelagem.

## lookup-com-pipeline
- As etapas rodam na outra coleção, antes de juntar.
- Traz só os campos e as fichas necessárias.
- let leva valores daqui para lá, com dois cifrões.
- Dá para juntar com localField e pipeline ao mesmo tempo.

## graphlookup
- Repete a busca usando o resultado da anterior.
- maxDepth limita quantos passos dar.
- depthField conta a que distância cada um está.
- Crie índice no campo de chegada.

## unionwith
- Soma as fichas das duas coleções, uma embaixo da outra.
- A outra coleção pode ter etapas próprias.
- Não remove repetidos.
- Deixe os campos com o mesmo nome antes de juntar.

## facet-no-mongodb
- Cada faceta é um pipeline com as próprias etapas.
- Todas recebem as mesmas fichas.
- O match comum vai antes, para usar índice.
- O resultado inteiro precisa caber em 16 MB.

## bucket-e-bucketauto
- bucket usa os cortes que você dá.
- O corte de baixo entra; o de cima, não.
- Sem default, um valor fora das faixas dá erro.
- bucketAuto divide em partes de tamanho parecido.

## condicoes-na-agregacao
- cond é o se e o senão.
- switch atende a várias condições em sequência.
- ifNull dá um valor para o campo que falta.
- Dentro de sum, cond conta só quem interessa.

## textos-na-agregacao
- concat junta; split separa em uma lista.
- trim tira espaços das pontas.
- replaceAll troca um trecho por outro.
- Um pedaço nulo faz o concat inteiro virar nulo.

## datas-na-agregacao
- dateTrunc arredonda para o começo do dia, da semana ou do mês.
- dateAdd soma prazos; dateDiff mede a distância.
- dateToString transforma em texto, para mostrar.
- Informe o fuso, porque o banco guarda em UTC.

## arrays-na-agregacao
- map transforma cada item.
- filter fica só com os que servem.
- reduce junta todos em um valor.
- this é o item da vez; value é o acumulado.

## conversao-de-tipos-na-agregacao
- Há um atalho para cada tipo, como toInt e toDate.
- Um valor inválido derruba a consulta inteira.
- convert com onError evita isso.
- Converta uma vez e grave, em vez de converter sempre.

## funcoes-de-janela-no-mongodb
- As fichas continuam todas ali, ao contrário do group.
- partitionBy separa os grupos; sortBy põe em ordem.
- window diz quantas vizinhas olhar.
- Serve para posição, acumulado e comparação com o dia anterior.

## densify-e-fill
- O banco só tem o que aconteceu; dia parado não tem ficha.
- densify cria os pontos que faltam.
- fill preenche com um valor fixo, o último ou uma linha entre dois.
- Use antes de desenhar um gráfico.

## merge-e-out
- out substitui a coleção inteira de uma vez.
- merge insere os novos e atualiza os que já existem.
- Precisa ser a última etapa.
- O aggregate passa a gravar, então confira o destino.

## views-no-mongodb
- A view guarda a consulta, e não os dados.
- Sempre mostra o que há agora.
- Serve para simplificar e para esconder campos.
- Não aceita gravação e não tem índices próprios.

## views-materializadas-no-mongodb
- É uma coleção comum, alimentada por merge.
- A leitura fica rápida, e o dado, um pouco atrasado.
- Refaça só o período que pode ter mudado.
- Guarde quando foi a última atualização.

## ordem-das-etapas-da-agregacao
- match e sort no começo usam índice.
- Corte as fichas antes de juntar ou abrir listas.
- O banco reorganiza algumas etapas sozinho.
- Confira com explain, como em um find.

## memoria-da-agregacao
- sort e group guardam fichas na memória.
- O teto é de 100 MB por etapa.
- Passando disso, o banco usa arquivos temporários no disco.
- O conserto de verdade é guardar menos.

## sample-no-mongodb
- size diz quantas fichas sortear.
- No começo do pipeline e com poucas, é rápido.
- Depois de um match, o banco sorteia entre as que sobraram.
- Pode repetir uma ficha, em casos raros.

## relatorio-de-vendas-com-agregacao
- Comece pela pergunta, e não pelas etapas.
- Acrescente uma etapa por vez e olhe o resultado.
- Confira o total por outro caminho.
- No fim, meça com explain.

## atomicidade-no-mongodb
- Uma escrita em uma ficha é atômica, com todos os campos.
- Um updateMany não é atômico no conjunto.
- A transação junta várias fichas em um tudo ou nada.
- Uma boa modelagem evita quase todas as transações.

## write-concern
- O padrão é a maioria dos servidores.
- Com 1, só o principal confirma, e uma troca de líder pode desfazer.
- Com 0, ninguém confirma nada.
- wtimeout evita esperar para sempre.

## read-concern
- local devolve o que há naquele servidor, agora.
- majority devolve só o que não pode mais ser desfeito.
- linearizable garante o dado mais novo, e custa caro.
- snapshot mostra tudo do mesmo instante.

## read-preference
- O padrão é ler do primário, sempre atual.
- secondary e secondaryPreferred aceitam dado atrasado.
- nearest escolhe o de resposta mais rápida.
- Não é a primeira ferramenta para ganhar velocidade.

## sessoes-no-mongodb
- Toda operação já usa uma sessão, mesmo sem você ver.
- A sessão explícita garante ler a própria escrita.
- Ela funciona até lendo de cópias atrasadas.
- Transações precisam de uma sessão.

## retryable-writes-e-reads
- Vem ligado nos drivers.
- Cada escrita leva um número, e o servidor reconhece a repetição.
- A nova tentativa acontece uma vez só.
- updateMany e deleteMany ficam de fora.

## quando-usar-transacao-no-mongodb
- Cabe em uma ficha? Então não precisa.
- O meio do caminho pode ser visto por alguns segundos? Talvez não precise.
- Dinheiro passando de uma ficha a outra é o caso clássico.
- Transação em toda operação é sinal de modelo de SQL.

## transacao-com-varios-documentos
- withTransaction abre, confirma, desfaz e tenta de novo.
- Toda operação leva a sessão.
- Um erro lançado dentro desfaz tudo.
- O bloco pode rodar mais de uma vez.

## conflito-de-escrita-no-mongodb
- Quem chega depois na mesma ficha é cancelado.
- O withTransaction recomeça sozinho.
- Escritas fora de transação esperam a vez, sem erro.
- Muitos conflitos pedem outro desenho.

## limites-das-transacoes-no-mongodb
- A transação morre depois de 60 segundos.
- Mexa em até umas mil fichas por vez.
- Nem todo comando pode entrar.
- Uma transação aberta segura memória no servidor.

## idempotencia-com-chave-unica
- Idempotente é o que pode ser repetido sem mudar o resultado.
- O número nasce em quem pede, e não no servidor.
- Um índice único faz a proteção.
- Guarde a resposta para devolver a mesma.

## controle-otimista-no-mongodb
- Leia a ficha com o número de versão.
- Grave só se o número ainda for o mesmo.
- Se mudou, avise ou recomece.
- Não segura ninguém enquanto a pessoa pensa.

## outbox-com-mongodb
- Gravar no banco e publicar na fila são dois sistemas, sem transação entre eles.
- O aviso é gravado no banco, junto com o pedido.
- Outro processo lê os avisos e publica.
- Quem recebe precisa aceitar repetidos.

## driver-nodejs-do-mongodb
- Instale o pacote mongodb e crie um MongoClient.
- Um cliente só, para o programa inteiro.
- Toda operação devolve uma promessa.
- O endereço vem de uma variável de ambiente.

## pool-de-conexoes-do-mongodb
- O pool é um grupo de conexões prontas para usar.
- Crie um cliente por programa, e não por pedido.
- Feche só quando o programa terminar.
- O padrão vai até cem conexões por servidor.

## mongodb-com-typescript
- O driver já vem com os tipos.
- collection com um tipo confere filtros e mudanças.
- O tipo some quando o programa roda.
- Dados que vêm de fora precisam ser conferidos de verdade.

## mongoose-esquema-e-modelo
- O esquema descreve os campos e os tipos.
- O modelo é a porta para a coleção.
- save grava só o que mudou.
- lean devolve objetos simples e é mais rápido.

## mongoose-validacao-e-middleware
- A validação roda no save e no create.
- No update, só se você pedir.
- pre e post rodam uma função em volta da operação.
- Virtual é um campo calculado, que não vai para o banco.

## mongoose-populate
- ref diz de que modelo é aquele código.
- populate busca as fichas e as coloca no lugar.
- São duas consultas, e não um join.
- Escolha os campos e fuja do populate em cadeia.

## prisma-com-mongodb
- O contrato descreve as fichas e gera os tipos.
- A versão 7 não funciona com MongoDB; a 8, sim.
- Em dezembro de 2026, esse suporte está em acesso antecipado.
- Transação ainda se faz pelo driver.

## nestjs-com-mongodb
- forRootAsync conecta uma vez, na entrada do sistema.
- A classe com Schema e Prop descreve a ficha.
- forFeature entrega o modelo ao módulo.
- O serviço recebe o modelo com InjectModel.

## mongodb-em-funcoes-serverless
- Crie o cliente fora da função, para ser reaproveitado.
- No desenvolvimento, guarde-o em globalThis.
- Use um pool pequeno por cópia.
- Não feche a conexão no fim do pedido.

## mongodb-com-python
- Instale pymongo; ele já inclui o bson.
- As fichas viram dicionários do Python.
- Os nomes usam sublinhado, como insert_one.
- Para código assíncrono, use AsyncMongoClient.

## mongodb-com-java-e-spring
- A classe ou o record com Document vira a ficha.
- MongoRepository cria as consultas pelo nome do método.
- MongoTemplate faz mudanças parciais e agregações.
- Os índices não são criados sozinhos por padrão.

## mongodb-com-php-e-laravel
- O PHP precisa da extensão mongodb instalada.
- A biblioteca mongodb/mongodb dá os métodos do dia a dia.
- No Laravel, o pacote oficial é mantido pela MongoDB.
- O modelo do Eloquent muda só a classe de base.

## mongodb-com-go
- Importe o caminho com v2.
- A etiqueta bson diz o nome do campo no banco.
- bson.D mantém a ordem; bson.M, não.
- Todo comando recebe um context, com prazo.

## mongodb-com-csharp
- O pacote se chama MongoDB.Driver.
- As classes viram fichas, com atributos para ajustar nomes.
- Dá para consultar com LINQ ou com construtores.
- MongoClient é registrado uma vez só, como singleton.

## mongodb-com-rust
- O pacote é mongodb, com tokio e serde.
- A macro doc monta os filtros.
- find_one devolve Option, e você trata o vazio.
- As opções vão em métodos encadeados.

## repositorio-com-mongodb
- O repositório tem métodos com nome do negócio.
- ObjectId e operadores não saem dele.
- Ele converte a ficha do banco no objeto da regra.
- Um método genérico demais perde o sentido.

## erros-e-tentativas-no-mongodb
- Erro de dados não se resolve tentando de novo.
- Erro de rede pode se resolver, com pausa e limite.
- Ponha prazo na busca e na espera pelo servidor.
- As etiquetas do erro dizem se vale repetir.

## migracoes-no-mongodb
- Índices, validações e mudanças de formato entram em arquivos.
- O banco anota quais já rodaram.
- Escreva de um jeito que possa rodar duas vezes.
- Voltar atrás nem sempre é possível.

## testcontainers-com-mongodb
- Um banco de verdade pega erros que um falso não pega.
- O contêiner nasce com o teste e some no fim.
- Use um banco com nome diferente para cada teste.
- Fixe a mesma versão da produção.

## dados-falsos-no-mongodb
- Gere quantidades parecidas com as da produção.
- Use uma semente fixa, para os dados serem sempre os mesmos.
- Inclua casos chatos: vazios, nomes longos e acentos.
- Nunca copie dados reais de clientes para o seu computador.

## change-streams
- O programa abre um canal com watch e recebe cada mudança.
- Dá para filtrar só o que interessa.
- Precisa de replica set, mesmo com um servidor só.
- O aviso só sai depois que a maioria dos servidores gravou.

## resume-token
- O marcador é o campo _id de cada aviso.
- Guarde-o depois de tratar o aviso, e não antes.
- Na volta, passe-o em resumeAfter.
- Se a queda for longa demais, o histórico já sumiu.

## antes-e-depois-da-mudanca
- Por padrão, não dá para saber o valor antigo.
- Ligue changeStreamPreAndPostImages na coleção.
- Peça com fullDocumentBeforeChange.
- As cópias ocupam espaço; defina quanto tempo ficam.

## series-temporais-no-mongodb
- Serve para medidas que chegam o tempo todo e quase não mudam.
- timeField diz quando; metaField diz de quem é a medida.
- Ocupa muito menos espaço que uma coleção comum.
- Dá para apagar as medidas velhas sozinho.

## consultar-series-temporais-no-mongodb
- Filtre sempre por sensor e por período.
- Resuma por hora ou por dia antes de desenhar o gráfico.
- A média móvel tira o tremido da linha.
- densify e fill completam as medidas que faltaram.

## gridfs
- O arquivo é cortado em pedaços de 255 KB.
- Uma coleção guarda a ficha do arquivo; outra, os pedaços.
- Dá para ler só um trecho.
- Não há troca parcial: mudou, envie de novo.

## arquivos-no-banco-ou-fora
- Serviços de arquivos custam bem menos por gigabyte.
- Arquivos no banco disputam a memória com as buscas.
- A ficha guarda o endereço, o tamanho e o tipo.
- Apague nos dois lugares, e na ordem certa.

## geojson-no-mongodb
- Um lugar é um objeto com type e coordinates.
- A ordem é longitude e depois latitude.
- Uma área fecha no mesmo ponto em que começa.
- O índice 2dsphere faz as buscas no globo.

## near-e-geonear
- near já devolve em ordem de distância.
- A distância é em metros e em linha reta.
- geoNear conta quantos metros são, e vem primeiro no pipeline.
- Ponha sempre uma distância máxima.

## geowithin
- geoWithin acha o que está inteiro dentro da área.
- geoIntersects acha o que encosta ou cruza.
- Para a área de entrega, guarde as áreas e procure pelo ponto.
- O resultado não vem em ordem de distância.

## indice-de-texto-ou-mongodb-search
- O índice de texto já vem no banco e é básico.
- O MongoDB Search é um programa à parte, ligado ao banco.
- Ele perdoa erros, completa, destaca e conta por grupo.
- Existe no Atlas e, desde o MongoDB 8.3, no servidor próprio.

## criar-indice-de-busca-no-mongodb
- createSearchIndex recebe um nome e um mapa de campos.
- Dinâmico inclui tudo; estático, só o que você listar.
- O índice demora um pouco para ficar pronto.
- Nome errado não dá erro: vem vazio.

## search-no-mongodb
- A etapa search é sempre a primeira do pipeline.
- O resultado já vem da maior nota para a menor.
- compound junta exigências, preferências e filtros.
- boost dá mais peso a um campo.

## analisadores-de-busca-em-portugues
- O analisador trata o texto ao guardar e ao buscar.
- O padrão só separa palavras e troca para minúsculas.
- O de português corta plurais e palavras vazias.
- Para acentos, monte um com asciiFolding.

## autocompletar-no-mongodb-search
- O campo precisa do tipo autocomplete no índice.
- Ele guarda os começos das palavras, e por isso é maior.
- foldDiacritics ignora os acentos.
- Na tela, espere a pessoa parar de digitar um instante.

## destaques-filtros-e-facetas
- highlight devolve o trecho em volta da palavra.
- Facetas contam quantos resultados há em cada grupo.
- searchMeta traz só as contagens, sem as fichas.
- O campo da faceta precisa do tipo certo no índice.

## mongot-no-servidor-proprio
- O mongot roda ao lado do mongod, em outro processo.
- Exige um replica set e o MongoDB 8.3 ou mais novo.
- Ele entra com um usuário só dele.
- Para estudar, há uma imagem com tudo pronto.

## embeddings-no-mongodb
- O embedding é uma lista de números que descreve o sentido.
- Textos parecidos ganham listas parecidas.
- Guarde-o na própria ficha, com o nome do modelo.
- Mudou o texto? Refaça o vetor.

## indice-vetorial-no-mongodb
- O tipo do índice é vectorSearch.
- O número de dimensões é o do modelo.
- A medida de semelhança também depende do modelo.
- Os campos de filtro precisam estar no índice.

## vectorsearch-no-mongodb
- Transforme a pergunta em vetor com o mesmo modelo.
- limit diz quantas vêm; numCandidates, quantas são examinadas.
- Mais candidatos dá mais acerto e menos velocidade.
- Sempre vem alguma coisa, mesmo sem sentido nenhum.

## filtrar-antes-da-busca-vetorial
- O filtro vai dentro do vectorSearch.
- O campo precisa estar no índice, com o tipo filter.
- Filtrar depois joga fora resultados já escolhidos.
- Em dados de vários clientes, o filtro é segurança.

## quantizacao-de-vetores
- Escalar troca cada número de 4 bytes por um de 1.
- Binária guarda só um bit por número.
- A binária confere de novo os finalistas com o vetor inteiro.
- Vale a partir de umas 100 mil fichas.

## busca-hibrida-no-mongodb
- Cada busca faz a sua lista, e o banco junta as duas.
- Quem aparece bem nas duas sobe.
- rankFusion olha a posição; scoreFusion, a nota.
- Dá para dar mais peso a uma delas.

## rag-com-mongodb
- O modelo não conhece os seus documentos.
- Corte os textos em trechos e guarde o vetor de cada um.
- Ache os trechos parecidos com a pergunta e mande junto.
- Peça a fonte, e deixe o modelo dizer que não sabe.

## memoria-de-agentes-com-mongodb
- A memória curta é a conversa de agora.
- A memória longa são fatos que valem para sempre.
- O estado diz em que passo a tarefa parou.
- Dê prazo de validade e deixe a pessoa apagar.

## servidor-mcp-do-mongodb
- MCP é um padrão para dar ferramentas a assistentes de IA.
- O servidor oficial do MongoDB traz consultas, esquemas e explain.
- Ligue com readOnly.
- Use um usuário do banco que só possa ler.

## montar-um-replica-set
- Ligue cada servidor com o mesmo nome de réplica.
- Rode initiate uma vez só, em um deles.
- O endereço da aplicação lista os três.
- Para estudar, uma réplica de um servidor já serve.

## oplog
- Cada gravação vira uma ou mais linhas no oplog.
- Os secundários leem o diário e refazem a mudança.
- O começo é apagado quando ele enche.
- A janela diz por quantas horas dá para ficar fora.

## eleicao-do-primario
- Os servidores trocam um sinal de vida a cada 2 segundos.
- Depois de 10 segundos sem sinal, há uma votação.
- Ganha quem tem a maioria dos votos e está em dia.
- Nesse meio-tempo, não dá para gravar.

## prioridade-votos-e-arbitro
- Quem tem a maior prioridade tende a ser o primário.
- Prioridade zero nunca vira primário.
- No máximo sete servidores votam.
- O árbitro vota, mas não guarda dados.

## membros-ocultos-e-com-atraso
- O oculto copia tudo, mas não recebe leituras da aplicação.
- Serve para backup e relatórios pesados.
- O atrasado espera antes de repetir cada mudança.
- Os dois precisam de prioridade zero.

## ler-dos-secundarios
- O secundário pode devolver um dado de segundos atrás.
- Ele repete todas as gravações, então não está ocioso.
- Bom para relatórios e para quem está longe.
- Ruim para ler o que você acabou de gravar.

## atraso-de-replicacao
- O atraso é a diferença entre as últimas mudanças de cada um.
- O normal é menos de um segundo.
- Causas comuns são disco lento, rede e cargas enormes.
- Crie um alerta em alguns segundos.

## particao-de-rede-no-mongodb
- Só o lado com a maioria pode ter um primário.
- O isolado larga o posto em cerca de 10 segundos.
- O que ele gravou sozinho é desfeito quando volta.
- Com w majority, a gravação confirmada não se perde.

## manutencao-sem-parar-no-mongodb
- Pare um secundário, cuide dele e espere ficar em dia.
- Só então vá para o próximo.
- Antes do primário, use stepDown.
- Nunca dois ao mesmo tempo.

## sharding-no-mongodb
- Cada servidor guarda uma parte diferente dos dados.
- A réplica copia; o sharding divide.
- Um campo escolhido por você decide onde cada ficha mora.
- Traz custo e complexidade; muitos nunca precisam.

## mongos-config-servers-e-shards
- mongos recebe os pedidos e os encaminha.
- Os config servers guardam o mapa de onde está cada parte.
- Cada shard é um replica set.
- A aplicação só conhece o mongos.

## shard-key
- Precisa ter muitos valores diferentes.
- Nenhum valor pode ter fichas demais.
- Não pode só crescer, como uma data.
- Precisa aparecer nas suas buscas mais comuns.

## hash-intervalo-e-zonas
- O intervalo mantém vizinhos juntos.
- O hash embaralha e espalha por igual.
- A zona prende faixas a certos servidores.
- Zonas servem para lei, distância e preço.

## chunks-e-balanceador
- Um pedaço é uma faixa da shard key.
- O balanceador compara os tamanhos e move os pedaços.
- A mudança acontece com tudo no ar.
- Dá para limitar o horário.

## consulta-direcionada-e-espalhada
- Direcionada é a busca que inclui a shard key.
- Espalhada é a que pergunta a todos.
- Espalhar tira o benefício de ter vários servidores.
- O explain mostra qual foi.

## reshardcollection
- A coleção é copiada com a chave nova, sem parar.
- Precisa de espaço livre em disco.
- As gravações param por no máximo 2 segundos no fim.
- Acrescentar um campo no final é bem mais barato.

## mover-colecoes-entre-shards
- Cada banco tem um shard que guarda o que não foi dividido.
- moveCollection muda uma coleção inteira de lugar.
- unshardCollection junta de volta uma coleção dividida.
- Tudo acontece com o sistema no ar.

## preciso-de-sharding
- Um replica set aguenta muito mais do que se imagina.
- Índices e modelagem resolvem a maioria dos casos.
- Uma máquina maior é mais barata que dez peças novas.
- Fragmente quando o disco, a memória ou as gravações não couberem.

## autenticacao-no-mongodb
- Sem a opção de segurança, qualquer um que alcance a porta manda em tudo.
- Crie o administrador antes de ligar a trava.
- Depois, crie um usuário para cada programa.
- Atlas e a imagem do Docker com usuário já vêm trancados.

## usuarios-e-papeis-no-mongodb
- Papel é um pacote de permissões.
- O sistema usa readWrite em um banco só.
- Relatórios usam read.
- Nunca ponha o administrador na aplicação.

## papeis-sob-medida-no-mongodb
- Um papel lista ações em cada coleção.
- Dá para deixar inserir sem deixar ler.
- Um papel pode herdar de outro.
- Uma view mostra só alguns campos.

## scram-x509-ldap-e-oidc
- SCRAM é usuário e senha, o padrão.
- X.509 usa um certificado no lugar da senha.
- OIDC usa a identidade da nuvem, sem segredo guardado.
- LDAP está em fim de vida no MongoDB.

## rede-do-mongodb
- O banco só deve ser alcançado pela aplicação.
- bindIp diz em que endereços ele escuta.
- No Docker, publique em 127.0.0.1 ou não publique.
- No Atlas, libere só os seus endereços.

## tls-no-mongodb
- Sem TLS, as fichas viajam legíveis pela rede.
- O certificado prova que o servidor é ele mesmo.
- No Atlas, o TLS é obrigatório e já vem pronto.
- Nunca desligue a conferência do certificado.

## injecao-nosql
- O filtro do MongoDB é um objeto, e objetos podem trazer operadores.
- Se o cliente manda o objeto, ele escreve parte da sua consulta.
- Exija texto onde se espera texto.
- Nunca repasse o corpo do pedido inteiro ao banco.

## criptografia-em-repouso-no-mongodb
- Protege arquivos parados, no disco e nas cópias.
- No Atlas, já vem ligada.
- No Community, criptografe o disco do sistema.
- Não protege de quem entra no banco com uma senha.

## criptografia-de-campo-no-cliente
- A aplicação embaralha; o banco só guarda.
- A chave fica fora do banco.
- No modo determinístico, dá para buscar por igualdade.
- No modo aleatório, não dá para buscar, e é mais forte.

## queryable-encryption
- É a geração seguinte da criptografia de campo.
- O mesmo CPF vira códigos diferentes, e a busca funciona.
- Aceita igualdade e faixas.
- Ocupa mais espaço e grava mais devagar.

## auditoria-do-mongodb
- A auditoria completa existe no Atlas e no Enterprise.
- No Community, o log comum já mostra quem entrou.
- As ações das pessoas são registradas pela aplicação.
- Mande os registros para fora do servidor.

## lgpd-no-mongodb
- Marque quais campos são dados pessoais.
- Dê prazo a tudo o que não precisa ficar.
- Tenha um botão de exportar e um de apagar.
- Lembre das cópias espalhadas.

## checklist-de-seguranca-do-mongodb
- Comece pela rede e pela senha.
- Depois, o mínimo de poder para cada usuário.
- Backup testado também é segurança.
- Repita a conferência a cada três meses.

## wiredtiger
- O MongoDB entende o pedido, e o WiredTiger busca e guarda.
- Ele usa cerca de metade da memória da máquina como cache.
- Cada ficha é travada sozinha, e não a coleção inteira.
- Memória cheia de cache é o normal, e não um problema.

## journal-e-checkpoints
- A gravação vai primeiro para um rascunho, o journal.
- A cada 60 segundos, tudo é passado a limpo nos arquivos.
- Depois de uma queda, o MongoDB refaz pelo rascunho.
- Com maioria confirmada, a gravação já está no rascunho.

## compressao-no-mongodb
- A compressão já vem ligada, com o snappy.
- O zstd aperta mais e gasta mais processador.
- Vale para o disco. Na memória, a ficha fica aberta.
- Fichas parecidas comprimem muito.

## working-set
- É a soma das fichas e dos índices usados com frequência.
- Se cabe na memória, o banco voa.
- Se não cabe, cada pergunta espera o disco.
- Diminuir as fichas pode valer mais do que comprar memória.

## tickets-e-concorrencia-no-mongodb
- Cada leitura ou gravação precisa de um ticket.
- O banco ajusta a quantidade sozinho, até 128.
- Fila crescendo é sintoma, e raramente a causa.
- A causa costuma ser uma consulta sem índice.

## profiler-do-mongodb
- Anota cada operação lenta em system.profile.
- Você escolhe a partir de quantos milissegundos.
- É por banco, e não para o servidor todo.
- Ligue para investigar e desligue depois.

## querystats
- Agrupa as consultas pelo formato, sem os valores.
- Mostra quantas vezes e quanto tempo no total.
- É oferecido no Atlas, a partir do M10.
- Fora dele, dá para somar pelo log.

## mongostat-e-mongotop
- O mongostat mostra o servidor, segundo a segundo.
- O mongotop mostra o tempo gasto por coleção.
- Servem para os primeiros minutos de um problema.
- Não guardam história.

## currentop-e-killop
- Lista o que está em andamento.
- Mostra há quantos segundos e qual o plano.
- Dá para encerrar pelo número da operação.
- Não encerre o que não reconhece.

## consultas-lentas-no-log
- O limite padrão é de 100 milissegundos.
- Cada linha do log é um JSON.
- Os campos mais úteis são poucos.
- O tempo pode ser de trabalho ou de espera.

## query-settings
- A regra vale para um formato de consulta.
- Pode indicar o índice ou recusar a consulta.
- Continua valendo depois de reiniciar.
- É um curativo: o conserto é no código.

## paginacao-rapida-no-mongodb
- O skip lê e joga fora tudo o que veio antes.
- Guardar o último item da página resolve.
- A ordem precisa de um desempate.
- Botão "próxima" combina mais com isso do que números.

## contagens-rapidas-no-mongodb
- O total da coleção vem pronto e não custa nada.
- Com filtro, o banco conta de verdade.
- Um índice que cobre o filtro ajuda muito.
- "Mais de mil" costuma bastar para a tela.

## escritas-em-grande-volume-no-mongodb
- Uma viagem com mil fichas vence mil viagens.
- Lotes sem ordem permitem trabalho paralelo.
- Cada índice é mais uma gravação.
- Dê pausas, para não atrasar as réplicas.

## tamanho-do-pool-do-mongodb
- O padrão é de até 100 por cliente.
- Multiplique pelas cópias da aplicação.
- Cada conexão ocupa memória no servidor.
- Rápida, a consulta precisa de poucas conexões.

## prazos-e-sobrecarga-no-mongodb
- Sem prazo, a consulta roda até o fim, mesmo sem ninguém esperando.
- O prazo pode ser por consulta ou para o servidor todo.
- Repetir sem pausa piora a sobrecarga.
- Melhor recusar alguns do que travar todos.

## cache-na-frente-do-mongodb
- O cache guarda respostas prontas, por pouco tempo.
- Serve para o que muitos leem e pouco muda.
- O difícil é saber quando jogar fora.
- Primeiro o índice, depois o cache.

## teste-de-carga-no-mongodb
- Teste com dados do tamanho real.
- Misture leituras e gravações como no dia a dia.
- Suba aos poucos, até piorar.
- Olhe o p95, e não a média.

## checklist-de-desempenho-do-mongodb
- Índice certo antes de máquina maior.
- Modelagem antes de cache.
- Meça, mude uma coisa, meça de novo.
- Anote o que mudou e quanto rendeu.

## mongod-conf
- Fica em /etc/mongod.conf e é escrito em YAML.
- Mudou o arquivo, reinicie o serviço.
- Um erro de digitação impede o banco de subir.
- Alguns ajustes mudam sem reiniciar.

## ajustes-do-linux-para-o-mongodb
- Os avisos aparecem ao abrir o mongosh.
- Disco em XFS é o recomendado.
- Quase nada de swap.
- A regra das páginas grandes mudou na versão 8.

## replica-set-com-docker-compose
- Transações e change streams pedem réplica.
- Os três precisam da mesma chave.
- Um deles recebe a ordem de formar o grupo.
- Três contêineres na mesma máquina não protegem dela.

## mongodb-no-kubernetes
- Banco precisa de StatefulSet, e não de Deployment.
- Cada cópia tem o seu disco e o seu nome.
- O operador faz eleições e atualizações na ordem certa.
- Um banco gerenciado costuma dar menos trabalho.

## dimensionar-o-mongodb
- A memória vem do working set.
- O disco vem do crescimento por mês.
- O processador vem do teste de carga.
- Comece menor do que o medo pede, e meça.

## mongodump-e-mongorestore
- Um arquivo só, já comprimido.
- Tire de um secundário.
- Guarde em outro lugar, com prazo.
- Cópia que nunca foi restaurada não é backup.

## snapshot-de-disco-do-mongodb
- A foto leva segundos, mesmo com terabytes.
- Dados e journal no mesmo disco: nem precisa parar.
- Em discos separados, trave as gravações antes.
- Restaurar é montar o disco e ligar.

## voltar-a-um-ponto-no-tempo-no-mongodb
- O backup dá o começo do dia.
- O oplog conta tudo o que veio depois.
- Refaz-se tudo, parando antes do erro.
- Só funciona se o oplog for guardado.

## ensaiar-restauracao-do-mongodb
- Restaure em um servidor descartável.
- Confira contagem, data e índices.
- Cronometre: esse é o tempo do desastre.
- Avise quando falhar, e também quando não rodar.

## metricas-do-mongodb
- Comece pelo que a pessoa sente: tempo e erros.
- Depois, conexões, fila, memória e disco.
- Muitos números só crescem: olhe a diferença.
- Guarde a história, e não só o agora.

## mongodb-com-prometheus-e-grafana
- O MongoDB não fala a língua do Prometheus sozinho.
- O exportador faz a tradução.
- Ele precisa de um usuário só de leitura de métricas.
- São milhares de números: escolha quais guardar.

## alertas-do-mongodb
- Alerta é para acordar alguém. Use pouco.
- Espere alguns minutos antes de avisar.
- Diga no aviso o que fazer.
- Disco cheio é o que mais derruba banco.

## logs-do-mongodb
- Cada linha é um JSON completo.
- Letras dizem a gravidade: F, E, W, I.
- O número da mensagem não muda entre versões.
- Rode a limpeza, ou o disco enche.

## atualizar-versao-do-mongodb
- Não se pula versão grande.
- Atualize os drivers antes do servidor.
- Os secundários primeiro, o primário por último.
- Só confirme depois de dias sem problemas.

## diagnostico-de-banco-lento-no-mongodb
- Primeiro, confirme que é o banco.
- Veja o que está rodando agora.
- Pergunte o que mudou.
- Mude uma coisa por vez, e anote.

## erros-do-mongodb-em-producao
- Leia o nome e o código do erro, e não só o texto.
- Alguns passam sozinhos: tente de novo.
- Outros nunca passam: conserte o pedido.
- O driver marca os que podem ser repetidos.

## organizacao-do-atlas
- A organização recebe a conta e as pessoas.
- O projeto separa ambientes, como teste e produção.
- O cluster é o banco em si.
- Quem entra no site não é quem entra no banco.

## planos-do-atlas
- O Free não vence e tem meio giga.
- O Flex vai até 5 GB, com teto de preço.
- O dedicado começa no M10.
- Dá para subir de plano sem trocar o código.

## custo-do-atlas
- O preço da máquina já conta os três nós.
- Transferência de dados é cobrada à parte.
- Pausar um cluster de teste corta quase tudo.
- Crie um alerta de fatura no primeiro dia.

## acesso-ao-atlas
- Sem o IP liberado, nem chega à senha.
- Cada programa com o seu usuário.
- Liberar o mundo inteiro é o último recurso.
- Rede privada só em cluster dedicado.

## atlas-cli
- Cria, pausa e consulta clusters.
- Um comando faz tudo do zero ao mongosh.
- Também roda um Atlas na sua máquina.
- Para automações, use uma conta de serviço.

## backup-no-atlas
- Em cluster dedicado, a agenda é sua.
- O modo contínuo volta ao minuto exato.
- Restaure em outro cluster, e não por cima.
- Há uma trava que nem o dono consegue apagar.

## autoscaling-do-atlas
- Você define o menor e o maior tamanho.
- Subir leva minutos: não salva um pico repentino.
- Descer é mais lento, de propósito.
- O disco cresce, mas não encolhe sozinho.

## performance-advisor
- Sugere índices com base no uso real.
- Aponta também índices sobrando.
- Funciona a partir do M10.
- Não aceite tudo: cada índice custa.

## alertas-no-atlas
- Os alertas são por projeto.
- Mande para o time, e não para uma pessoa.
- Seis alertas cobrem quase tudo.
- Há também o de fatura, na organização.

## atlas-em-varias-regioes
- Um cluster comum já está em três zonas.
- Várias regiões protegem da queda de uma cidade.
- Os votos precisam somar ímpar.
- A distância entra em cada gravação.

## online-archive
- Move sozinho, por data ou por regra.
- O arquivo é só para leitura.
- Escolha as divisões pelas suas perguntas.
- A partir do M10.

## stream-processing-no-atlas
- Usa os mesmos estágios da agregação.
- Lê do Kafka ou de um change stream.
- Agrupa por janelas de tempo.
- O que dá errado vai para uma coleção à parte.

## atlas-com-terraform
- O provider oficial se chama mongodbatlas.
- Um arquivo descreve tudo.
- A senha fica no state: cuide dele.
- Proteja a produção contra apagar.

## migrar-para-o-atlas
- Bancos pequenos vão com dump e restore.
- Os grandes usam a migração ao vivo.
- O momento delicado é a troca.
- Tenha o caminho de volta escrito.

## glossario-do-mongodb
- Dados, índices, réplica, fragmentação e Atlas.
- Uma frase por termo, sem outro termo difícil dentro.
- Use a busca da página para achar a palavra.

## sql-e-mongodb
- Tabela vira coleção, e linha vira documento.
- SELECT vira find, e GROUP BY vira aggregate.
- JOIN existe, mas é para as exceções.
- Traduzir os comandos não é traduzir o desenho.

## cheat-sheet-de-consultas-no-mongodb
- Comparar, combinar, procurar em listas.
- Escolher campos, ordenar, paginar.
- Todos os exemplos foram executados.

## cheat-sheet-de-atualizacao-no-mongodb
- Operadores de campo e de lista.
- Upsert, várias de uma vez, com a resposta.
- Todos os exemplos foram executados.

## cheat-sheet-de-agregacao-no-mongodb
- Estágios na ordem em que costumam aparecer.
- Contas do $group e da ficha.
- Seis receitas prontas.

## cheat-sheet-de-indices-no-mongodb
- Cada tipo com o seu comando.
- A ordem ESR para os compostos.
- Criar, esconder, conferir e apagar.

## cheat-sheet-de-administracao-do-mongodb
- Ver, medir, proteger e copiar.
- A parte de emergência está no fim.
- Os comandos perigosos estão marcados.

## erros-mais-comuns-do-mongodb
- Conectar, buscar, gravar, código.
- Muitos erros não dão mensagem nenhuma.
- Comece copiando a mensagem inteira.

## documentos-e-colecoes
- O documento parece um JSON, tem um `_id` e fica em uma coleção.
- Documentos da mesma coleção podem ter campos diferentes. Regras de validação evitam tipos trocados.
- Para mudar um campo, use `$set`. Substituir o documento apaga o resto.

## modelagem-de-documentos
- Incorpore o que é lido junto e tem tamanho limitado. Referencie o que cresce ou vive sozinho.
- Não mantenha uma lista que cresce para sempre: o documento tem limite de 16 MB.
- Dado copiado precisa de alguém que o atualize.

## pipeline-de-agregacao
- É uma lista de etapas: cada uma recebe documentos e entrega o resultado à próxima.
- Filtre no começo, com `$match`, para processar menos.
- `$lookup` toda hora sugere repensar o modelo.

## replica-set
- Vários servidores com os mesmos dados: o primário recebe as escritas, e os secundários copiam.
- Se o primário cai, os outros elegem um novo. Use um número ímpar de votantes.
- Réplica não é backup, e ler de um secundário pode trazer dado atrasado.

## loja-com-mongodb
- O projeto cadastra produtos bem diferentes, busca por filtros, reserva estoque e avisa quando algo volta.
- Cinco perigos guiam o desenho: fichas diferentes, busca pesada, última unidade, aviso perdido e documento sem fim.
- Usamos transação só onde duas coisas precisam mudar juntas.
- Medimos tudo com 300 mil produtos, contra uma versão ingênua.

## loja-com-mongodb-arquitetura
- O domínio conhece fichas, preços e pedidos, e não importa nenhum pacote.
- As portas dizem o que a loja precisa, com palavras da loja.
- Só a pasta infra conhece coleção, índice e transação.
- Um arquivo único encaixa as peças, e os testes trocam o que precisarem.

## loja-com-mongodb-fichas
- A pergunta que guia a modelagem é: o que a tela mais aberta precisa mostrar?
- O produto guarda os atributos da sua categoria e uma lista de etiquetas para a busca.
- As avaliações moram em outra coleção, e o produto leva só um resumo e as três últimas.
- O banco vigia o que é comum a todos, mesmo contra quem não passa pelo nosso programa.

## loja-com-mongodb-busca
- Cada atributo vira uma etiqueta, e um índice só atende todos os filtros de todas as categorias.
- A contagem de um filtro ignora ele mesmo, para a pessoa poder trocar de cor.
- A página seguinte começa depois do último produto visto, sem contar os anteriores.
- Sem filtro nenhum, a contagem já vem pronta, refeita uma vez por minuto.

## loja-com-mongodb-estoque
- A condição e a baixa são um passo só, então não existe o momento em que dois leem o mesmo número.
- Uma transação cobre o pedido e todos os itens do carrinho.
- O número do pedido vem do cliente, e repetir o clique não tira de novo.
- Uma fila dentro do programa evita que pedidos do mesmo produto se atropelem.

## loja-com-mongodb-ao-vivo
- O fluxo de mudanças avisa o programa a cada gravação, sem perguntar de tempos em tempos.
- As telas recebem o que acontece agora, e uma mudança perdida se corrige ao recarregar.
- Os avisos usam um marcador salvo no banco, para continuar de onde pararam.
- Tratar primeiro e marcar depois faz a mudança se repetir em vez de sumir.

## loja-com-mongodb-desempenho
- A página do produto ficou mais de vinte vezes mais rápida por já estar pronta.
- O índice fez a lista examinar 160 documentos em vez de 300 mil.
- A contagem com filtros melhorou só duas vezes, porque ainda precisa abrir os documentos.
- Os índices ocupam mais da metade do espaço dos dados, e isso também é custo.

## loja-com-mongodb-testes-e-entrega
- Os testes usam o banco real, porque transação e fluxo de mudanças não existem num banco de mentira.
- O próprio teste de saúde do contêiner cria o conjunto de réplicas na primeira vez.
- Site e zelador usam a mesma imagem, com comandos diferentes.
- Ao desligar, os dois param de ouvir, terminam o que começaram e saem com código zero.
