## o-que-e-lua
- Lua nasceu na PUC-Rio, em 1993, e é usada no mundo inteiro.
- Ela pode rodar sozinha, pelo terminal, ou dentro de outro programa.
- A linguagem tem poucas peças: um só tipo de coleção e uma biblioteca padrão curta.
- O programa que recebe a Lua se chama hospedeiro, e é ele quem decide o que o script pode fazer.

## onde-se-usa-lua
- Quase sempre a Lua aparece como a parte ajustável de um programa maior.
- Em jogos, ela descreve regras, fases e personagens.
- Em editores e servidores, ela configura e estende o comportamento.
- Cada programa traz a própria versão da Lua e as próprias funções extras.

## versoes-da-lua
- A versão atual é a 5.5. A 5.4 ainda é muito comum, e a 5.1 vive dentro de vários programas.
- A variável _VERSION diz em qual versão o script está rodando.
- LuaJIT segue a 5.1 e é um interpretador muito rápido. Luau é uma linguagem derivada, usada no Roblox.
- Na Lua, trocar o segundo número, como de 5.4 para 5.5, pode quebrar código antigo.

## instalar-lua
- No macOS, use o Homebrew. No Ubuntu e no Debian, use o apt. No Windows, use o Scoop, o winget ou o WSL.
- O comando lua -v mostra a versão instalada e prova que deu certo.
- Compilar do código-fonte oficial leva segundos e dá a versão mais nova.
- Um editor com destaque de sintaxe ajuda muito desde o primeiro dia.

## primeiro-programa-em-lua
- Um programa em Lua é um arquivo de texto com a extensão .lua.
- Rode com lua nome-do-arquivo.lua. As linhas são executadas de cima para baixo.
- print mostra valores na tela e pula de linha.
- Uma mensagem de erro traz o arquivo, a linha e o motivo.

## repl-em-lua
- Rode lua sem nome de arquivo e o modo interativo abre, com o sinal de maior esperando você.
- Digite uma expressão e o resultado aparece, sem precisar de print.
- Uma variável local só vale na própria linha: ali, use variáveis sem local.
- Para sair, chame os.exit() ou use Ctrl+D no Linux e no macOS e Ctrl+Z com Enter no Windows.

## linha-de-comando-em-lua
- O que você digita depois do nome do arquivo chega ao programa na tabela arg.
- arg[1] é o primeiro argumento e arg[0] é o nome do script. Todos chegam como texto.
- A opção -e roda uma linha de código sem criar arquivo.
- Teste sempre se o argumento veio, porque o que falta chega como nil.

## sintaxe-da-lua
- Os blocos abrem com then, do ou function e fecham com end. Não há chaves.
- Comentário começa com dois hífens. O longo fica entre `--[[` e `]]`.
- Declare com local. Sem ele, a variável é global e pode ser mexida por qualquer parte do programa.
- Diferente se escreve com til e igual, e textos se juntam com dois pontinhos.

## variaveis-em-lua
- local cria uma variável que existe do ponto da declaração até o fim do bloco.
- Sem local, o nome é global e fica visível para o programa inteiro.
- Uma atribuição pode mexer em vários nomes de uma vez e serve até para trocar valores.
- Uma variável de dentro pode ter o mesmo nome de uma de fora e a encobre por um tempo.

## constantes-em-lua
- Escreva const entre sinais de menor e maior, depois do nome da variável local.
- Tentar trocar o valor é erro, e a Lua avisa antes de executar qualquer linha.
- A proteção é do nome. Se o valor for uma tabela, o conteúdo dela ainda pode mudar.
- O recurso existe desde a 5.4. Na 5.1 e no LuaJIT, a saída é o costume de usar maiúsculas.

## declaracao-global-em-lua
- A palavra global existe só da Lua 5.5 em diante.
- Depois da primeira declaração global, todo nome precisa ser declarado, senão é erro.
- global com const e asterisco no topo do arquivo libera a leitura e proíbe criar global por engano.
- Quem não usa a palavra não nota diferença: tudo continua como antes.

## tipos-em-lua
- A Lua tem oito tipos. No dia a dia você usa seis: nil, boolean, number, string, table e function.
- A função type devolve o nome do tipo como texto.
- A mesma variável pode guardar um número agora e um texto depois.
- tonumber devolve nil quando o texto não é um número, então sempre confira.

## verdade-e-nil-em-lua
- Só nil e false contam como falso. Zero e texto vazio são verdadeiros.
- nil quer dizer ausência. É o valor de tudo que ainda não foi definido.
- or devolve o primeiro valor verdadeiro, e por isso serve para dar um valor padrão.
- O par and e or imita o ternário, mas falha quando o valor do meio é false ou nil.

## numeros-em-lua
- Desde a 5.3, um número pode ser inteiro ou float, que é o número com casas decimais.
- A barra simples sempre dá float: 10 / 2 é 5.0. A barra dupla arredonda para baixo.
- 1 e 1.0 são iguais na comparação, mas aparecem escritos de formas diferentes.
- Contas com decimais têm pequenas sobras, então não compare centavos com igual igual.

## operadores-em-lua
- Comparações usam dois sinais de igual, til com igual para diferente, menor e maior.
- Comparar tipos diferentes com igual dá false. Com menor ou maior, dá erro.
- Não existem os atalhos de somar e guardar: escreva x = x + 1.
- Na dúvida sobre a ordem, ponha parênteses. Eles não custam nada.

## condicionais-em-lua
- if pede then, e o bloco inteiro termina com um só end.
- elseif é uma palavra só. Escrito separado, abre outro if e pede outro end.
- Os testes são feitos de cima para baixo, e só o primeiro verdadeiro é executado.
- Não há switch. Uma tabela faz esse papel com menos linhas.

## while-e-repeat-em-lua
- while pergunta antes de cada volta. Pode não rodar nenhuma vez.
- repeat pergunta no fim. Roda pelo menos uma vez.
- while repete enquanto for verdade. repeat para quando ficar verdade.
- break sai do laço na hora.

## for-em-lua
- O for numérico recebe início, fim e, se quiser, o passo. O fim também é incluído.
- O for com in anda pelos itens de uma coleção, com ipairs ou pairs.
- A variável do for só existe dentro dele.
- Na 5.5, trocar o valor da variável do for é erro. Copie para outra variável se precisar.

## goto-em-lua
- goto pula para um rótulo escrito entre dois pares de dois-pontos.
- O uso mais comum é imitar o continue: pular o resto da volta atual.
- Também sai de vários laços de uma vez, coisa que break não faz.
- Não existe na 5.1. No LuaJIT, existe.

## jogo-de-adivinhacao-em-lua
- O programa sorteia um número e dá dicas até a pessoa acertar.
- io.read lê o que foi digitado, sempre como texto. tonumber converte.
- Quem digita letras não pode derrubar o jogo: o nil do tonumber precisa ser tratado.
- Construa em passos pequenos e rode a cada passo.

## funcoes-em-lua
- Uma função junta ordens sob um nome. Você a chama com parênteses.
- Parâmetros recebem os valores. O que falta chega como nil e o que sobra é ignorado.
- return devolve o resultado e encerra a função na hora.
- Escreva local function, e declare antes de usar.

## varias-devolucoes-em-lua
- Separe os valores com vírgula no return e receba com vírgula do outro lado.
- Só a última chamada de uma lista entrega todos os seus valores. As outras entregam um.
- Parênteses em volta da chamada cortam para um valor só.
- table.unpack espalha uma lista em vários valores.

## varargs-em-lua
- Três pontos na lista de parâmetros aceitam zero, um ou cem argumentos.
- Para percorrer, junte tudo numa tabela com chaves em volta dos três pontos.
- select com o sinal de cerquilha conta os argumentos, inclusive os nil.
- Na 5.5, dá para nomear a tabela direto na lista de parâmetros.

## funcoes-como-valor-em-lua
- Função é um valor como número ou texto. O nome é só a variável que a guarda.
- Com parênteses, você executa. Sem parênteses, você entrega a função.
- Uma tabela de funções substitui uma pilha de elseif.
- Passar uma função para outra deixa a segunda servir a muitos casos.

## closures-em-lua
- Uma função criada dentro de outra continua enxergando as variáveis da de fora.
- Essas variáveis sobrevivem mesmo depois que a função de fora terminou.
- Cada chamada cria um conjunto novo, independente dos outros.
- Quem está fora não consegue mexer nelas: é um jeito de esconder dados.

## recursao-em-lua
- Recursão é uma função que chama a si mesma com um problema menor.
- Sempre deve haver um caso que responde direto, sem chamar de novo.
- Cada chamada pendente ocupa memória. Muitas delas estouram a pilha.
- return seguido só de uma chamada é uma chamada de cauda e não ocupa memória extra.

## strings-em-lua
- Aspas simples e duplas fazem a mesma coisa. Colchetes duplos servem para textos longos.
- A barra invertida escreve o que não cabe direto, como quebra de linha e aspas.
- Uma string nunca é alterada: toda mudança cria uma string nova.
- Para juntar muitos pedaços, guarde tudo numa tabela e use table.concat.

## biblioteca-string-em-lua
- Dois-pontos deixa a chamada curta: texto:upper() é o mesmo que string.upper(texto).
- sub corta um pedaço. Posições negativas contam do fim.
- find devolve onde começa e onde termina, ou nil quando não acha.
- O quarto argumento true em find procura o texto ao pé da letra, sem padrões.

## string-format-em-lua
- O molde tem lacunas que começam com o sinal de porcentagem, preenchidas na ordem.
- `%s` recebe qualquer valor, `%d` recebe inteiro e `%.2f` mostra duas casas.
- Um número antes da letra define a largura e serve para alinhar colunas.
- Para escrever o próprio sinal de porcentagem, use dois seguidos.

## utf8-em-lua
- A Lua conta bytes. Uma letra com acento ocupa dois, e um emoji ocupa quatro.
- utf8.len conta letras, e utf8.codes percorre uma a uma.
- utf8.offset diz em que byte começa a letra número tal, e com isso dá para cortar.
- A biblioteca existe desde a 5.3. Não há utf8 na 5.1.

## padroes-em-lua
- Um padrão descreve a forma do texto. É parecido com expressão regular, só que menor.
- `%d` é algarismo, `%a` é letra, `%s` é espaço. Com maiúscula, vale o contrário.
- O sinal de mais repete uma ou mais vezes, e o circunflexo e o cifrão prendem no começo e no fim.
- O escape é o sinal de porcentagem, e não a barra invertida.

## capturas-em-lua
- Cada par de parênteses no padrão devolve um pedaço, na ordem.
- gmatch percorre todas as ocorrências dentro de um for.
- Capturas chegam como texto. Converta com tonumber quando precisar de número.
- `%b` seguido de dois sinais acha um trecho com abertura e fechamento equilibrados.

## gsub-em-lua
- gsub troca todas as ocorrências e devolve o texto novo e quantas trocas fez.
- A troca pode ser um texto, uma tabela de equivalências ou uma função.
- No texto de troca, `%1` é a primeira captura e `%0` é o trecho inteiro.
- O quarto argumento limita a quantidade de trocas.

## tabelas-em-lua
- A tabela associa chaves a valores e é a única estrutura composta da Lua.
- Com chaves 1, 2, 3 ela é uma lista. Com nomes, é um registro ou dicionário.
- A contagem começa em 1.
- Guardar nil numa chave apaga a chave.

## listas-em-lua
- Uma lista é uma tabela com chaves 1, 2, 3, sem pular nenhuma.
- O sinal de cerquilha dá o tamanho, e a última posição é lista com cerquilha lista.
- insert e remove trabalham no fim por padrão, e no meio se você disser a posição.
- Inserir ou remover no começo empurra todos os outros itens.

## dicionarios-em-lua
- Um dicionário liga uma chave a um valor e acha qualquer um deles na hora.
- Chave que não existe devolve nil. Compare com nil quando false for um valor possível.
- O sinal de cerquilha não conta chaves de texto. Conte com um laço.
- A receita de contar ocorrências cabe em uma linha com or 0.

## percorrer-tabelas-em-lua
- ipairs começa no 1, segue a ordem e para no primeiro nil.
- pairs visita todas as chaves, mas a ordem não é garantida.
- Para uma ordem fixa, junte as chaves numa lista e ordene.
- Durante o pairs você pode mudar ou apagar campos existentes, mas não criar novos.

## buracos-em-listas-em-lua
- Uma sequência é uma lista sem nil no meio. Só nela o tamanho é confiável.
- Com buraco, a cerquilha pode devolver mais de uma resposta certa segundo o manual.
- ipairs para no primeiro buraco e ignora o resto.
- Guarde a quantidade num campo n, ou use false ou um marcador no lugar de nil.

## referencias-e-copias-em-lua
- Uma variável guarda o endereço da tabela, e não a tabela.
- Copiar a variável copia o endereço. As duas mexem na mesma tabela.
- Cópia rasa duplica o primeiro nível. Cópia profunda duplica tudo.
- Comparar duas tabelas com igual pergunta se são a mesma, e não se têm o mesmo conteúdo.

## biblioteca-table-em-lua
- table.concat junta uma lista num texto só, com o separador que você quiser.
- table.unpack transforma a lista em valores soltos, e table.pack faz o contrário.
- table.move copia um trecho de uma lista para outro lugar.
- table.create, da 5.5, reserva espaço quando você já sabe o tamanho.

## ordenar-em-lua
- table.sort muda a própria lista e não devolve nada.
- Sem função, ordena do menor para o maior. Textos vão em ordem de bytes.
- A função recebe dois itens e responde true se o primeiro deve vir antes.
- A resposta para itens iguais precisa ser false. Nunca use menor ou igual.

## iteradores-em-lua
- O for com in chama uma função repetidas vezes até ela devolver nil.
- Uma closure é o jeito mais curto de criar essa função.
- O iterador gera um valor por vez, sem montar a lista inteira antes.
- O iterador sem estado recebe o último valor e calcula o próximo, como faz o next.

## matrizes-em-lua
- Uma matriz é uma lista em que cada item é outra lista, a linha.
- Acesse com dois colchetes: primeiro a linha, depois a coluna.
- Cada linha precisa ser uma tabela nova, criada dentro do laço.
- Antes de olhar o vizinho, confira se a linha existe.

## pilhas-e-filas-em-lua
- Na pilha, o último a entrar é o primeiro a sair.
- Na fila, o primeiro a entrar é o primeiro a sair.
- A pilha sai pronta com insert e remove no fim da lista.
- A fila com remove na posição 1 fica lenta. Use dois índices, um para cada ponta.

## conjuntos-em-lua
- Num conjunto, cada item aparece uma vez só, e a ordem não importa.
- O item vira a chave, e o valor é true.
- Perguntar se um item está no conjunto é uma consulta direta, sem laço.
- Serve para tirar repetidos, marcar visitados e comparar grupos.

## metatabelas-em-lua
- Uma metatabela é uma tabela comum, ligada a outra com setmetatable.
- Ela guarda metamétodos, campos com nomes especiais que começam com dois sublinhados.
- A Lua só a consulta quando a operação normal não tem resposta.
- Várias tabelas podem usar a mesma metatabela, e é assim que nascem as classes.

## index-e-newindex-em-lua
- __index é consultado quando se lê um campo que a tabela não tem.
- __newindex é consultado quando se grava um campo que a tabela ainda não tem.
- Cada um pode ser uma tabela, para procurar nela, ou uma função, para decidir na hora.
- rawget e rawset fazem a operação direta, sem olhar a metatabela.

## operadores-com-metatabelas-em-lua
- Cada operador tem um metamétodo: __add para mais, __mul para vezes, __concat para dois pontinhos.
- A função recebe os dois lados e deve devolver um valor novo, sem mexer nos originais.
- __eq só é consultado quando os dois lados são tabelas diferentes.
- Para comparar com menor e menor ou igual, defina __lt e __le.

## tostring-call-e-len-em-lua
- __tostring define o texto que print e tostring mostram.
- __call deixa usar a tabela com parênteses, como se fosse função.
- __len define o resultado do operador de tamanho.
- __pairs troca a forma como o for percorre a tabela.

## classes-em-lua
- A Lua não tem a palavra class. Uma tabela com __index faz esse papel.
- Os métodos ficam na classe, uma vez só. Cada objeto guarda apenas os seus dados.
- Dois-pontos passa o objeto sozinho, com o nome self.
- Chamar método com ponto é o erro mais comum: self recebe o argumento errado.

## heranca-em-lua
- A classe filha procura na classe mãe o que não tiver, com uma metatabela.
- Redefinir um método na filha substitui o da mãe para os objetos da filha.
- Para usar o método da mãe, chame-o pelo nome da mãe e passe self.
- Uma ou duas gerações bastam. Cadeias longas ficam difíceis de seguir.

## encapsulamento-em-lua
- A Lua não tem private. Todo campo de uma tabela pode ser lido e trocado por quem tiver a tabela.
- Um sublinhado no começo do nome avisa que o campo é interno. É só um combinado.
- Com closures, os dados ficam em variáveis locais, fora do alcance de todos.
- A proteção forte custa memória, porque cada objeto leva as próprias funções.

## mixins-em-lua
- Um mixin é uma tabela de métodos que se copia para dentro de uma classe.
- Uma classe pode receber vários mixins, sem escolher uma mãe só.
- Composição é guardar um objeto dentro do outro e repassar o trabalho.
- Se dois mixins tiverem um método de mesmo nome, vale o último copiado.

## tabelas-somente-leitura-em-lua
- Uma tabela vazia recebe os pedidos e repassa as leituras para a verdadeira.
- Toda gravação cai no __newindex, que responde com um erro.
- A mesma ideia serve para vigiar quem lê e quem grava.
- As tabelas de dentro precisam ser protegidas também.

## ambientes-em-lua
- Uma variável global é um campo da tabela de ambiente, chamada _ENV.
- _G é a tabela com as globais de fábrica, como print e math.
- Trocar o _ENV de um trecho muda o que ele enxerga.
- Na 5.1 não há _ENV. Lá, usa-se setfenv.

## load-em-lua
- load recebe um texto com código e devolve uma função pronta para chamar.
- Se o texto tiver erro de escrita, load devolve nil e a mensagem, sem quebrar o programa.
- O quarto argumento escolhe o ambiente, ou seja, o que o código pode usar.
- Nunca rode um texto vindo de fora sem limitar o ambiente.

## modulos-em-lua
- Um módulo é um arquivo Lua que termina com return de uma tabela.
- O que está na tabela é público. O que é local e não entra nela fica escondido.
- Outro arquivo o carrega com require e o nome sem a extensão.
- Um módulo não deve criar globais nem fazer trabalho pesado só por ser carregado.

## require-em-lua
- require troca cada interrogação do package.path pelo nome do módulo e testa os arquivos na ordem.
- O ponto no nome vira barra: jogo.mapa procura jogo/mapa.lua.
- O arquivo é executado só na primeira vez. Depois, a mesma tabela é devolvida.
- A mensagem de módulo não encontrado lista todos os lugares onde ele procurou.

## estrutura-de-projeto-em-lua
- Comece com um arquivo. Separe quando um assunto pedir o seu próprio espaço.
- main.lua só junta as peças. As regras ficam em módulos dentro de src.
- Separe o que calcula do que conversa com a tela, os arquivos e a rede.
- Rode sempre a partir da raiz, para o require achar os módulos.

## luarocks-em-lua
- LuaRocks é o gerenciador de pacotes da Lua. Um pacote se chama rock.
- install baixa e instala, list mostra o que há e remove tira.
- Cada versão da Lua tem os seus pacotes, separados.
- Com luarocks init, os pacotes ficam dentro da pasta do projeto.

## rockspec-em-lua
- O rockspec é um arquivo Lua com nome, versão, origem, dependências e módulos.
- luarocks make instala o projeto da pasta atual, com o que ele precisa.
- luarocks lint confere se a ficha está bem escrita.
- O número depois do hífen é a revisão da ficha, e não do código.

## error-em-lua
- error interrompe tudo na hora e sobe até alguém que saiba tratar.
- A mensagem ganha sozinha o nome do arquivo e o número da linha.
- O segundo argumento igual a 2 aponta para quem chamou a função.
- O erro pode ser uma tabela, com código e detalhes para o programa consultar.

## pcall-em-lua
- pcall chama a função e devolve true com os resultados, ou false com o erro.
- Passe a função e os argumentos separados, sem parênteses na função.
- Proteja o trecho menor possível e nunca ignore o erro em silêncio.
- A Lua não tem try e catch. pcall com uma função anônima faz o mesmo papel.

## xpcall-em-lua
- xpcall recebe a função a proteger e outra para tratar o erro.
- O tratador roda no momento da queda, antes de o rastro desaparecer.
- debug.traceback é o tratador mais comum e devolve a lista de chamadas.
- Leia o rastro de cima para baixo: a primeira linha é onde quebrou.

## assert-em-lua
- assert confere o primeiro valor. Se for false ou nil, gera um erro com a mensagem.
- Se for verdadeiro, devolve todos os valores que recebeu.
- Combina com funções que devolvem nil e mensagem, como io.open.
- A mensagem é montada sempre, mesmo quando não há erro.

## nil-e-mensagem-em-lua
- Falha que pode acontecer a qualquer momento se devolve. Erro de programação se lança.
- A tradição da Lua é devolver o resultado ou nil seguido do motivo.
- Quem chama precisa conferir antes de usar o resultado.
- Para repassar a falha, devolva o mesmo par com mais contexto na mensagem.

## close-em-lua
- Uma variável marcada com close é fechada quando o bloco termina, por qualquer motivo.
- Vale para o fim normal, para return, para break e para erro.
- O valor precisa ter o metamétodo __close. Arquivos da biblioteca io já têm.
- Com várias variáveis, a última criada é a primeira a ser fechada.

## mensagens-de-erro-em-lua
- Toda mensagem traz arquivo, linha e motivo, e muitas trazem o nome da variável.
- Erro de sintaxe aparece antes de rodar. Erro de execução aparece no meio.
- A maioria dos erros é um nil num lugar inesperado.
- A linha acusada é onde o nil foi usado. A causa costuma estar antes.

## corrotinas-em-lua
- Uma corrotina é uma função que pode parar no meio e continuar depois.
- yield pausa e devolve a vez. resume faz continuar.
- As variáveis locais ficam guardadas durante a pausa.
- Só uma roda por vez. Ela troca a vez quando quer, e não quando o sistema manda.

## yield-e-resume-em-lua
- O que se passa ao yield sai no resume, depois do true.
- O que se passa ao resume entra como resultado do yield que estava parado.
- Os argumentos do primeiro resume viram os parâmetros da função.
- wrap esconde o resume e devolve uma função comum.

## erros-em-corrotinas-em-lua
- Um erro mata a corrotina e volta pelo resume como false e a mensagem.
- Uma corrotina morta não volta. Para repetir, crie outra.
- debug.traceback aceita a corrotina e mostra o caminho dentro dela.
- coroutine.close encerra uma corrotina pausada e fecha o que estava marcado com close.

## geradores-em-lua
- Um gerador produz um valor por vez, só quando pedem.
- coroutine.wrap transforma a função com yield num iterador para o for.
- Pode representar uma sequência sem fim, porque nada é feito adiantado.
- Brilha com recursão, onde guardar o ponto de parada à mão seria difícil.

## produtor-e-consumidor-em-lua
- O produtor cria itens e o consumidor os usa. Cada um cuida só da sua parte.
- Com corrotinas, o produtor só trabalha quando o consumidor pede.
- Assim a memória guarda um item por vez, e não todos.
- Uma etapa no meio pode transformar os itens sem conhecer as pontas.

## agendador-em-lua
- O agendador guarda uma lista de corrotinas e dá a vez a cada uma.
- Uma tarefa devolve a vez com yield. Se não devolver, todas param.
- Esperar é anotar a hora de voltar e deixar as outras trabalharem.
- Com um relógio que você controla, dá para testar o agendador sem esperar.

## entrada-e-saida-em-lua
- io.write escreve sem pular linha e sem separar com tabulação. print faz as duas coisas.
- io.read lê uma linha por padrão. Com n lê um número e com a lê tudo.
- O que foi digitado chega como texto, e o fim da entrada chega como nil.
- Mensagens de erro vão para io.stderr, separadas do resultado.

## arquivos-em-lua
- io.open devolve o arquivo ou nil e o motivo. Sempre confira.
- O modo r lê, w apaga e escreve, e a acrescenta no fim.
- io.lines percorre linha a linha sem carregar o arquivo inteiro.
- Feche o que abriu. O atributo close faz isso sozinho desde a 5.4.

## sistema-com-os-em-lua
- os.getenv lê uma variável de ambiente ou devolve nil.
- os.execute roda um comando, e io.popen roda e deixa ler a resposta.
- os.remove e os.rename devolvem nil e o motivo quando falham.
- Nunca monte um comando com texto de fora sem proteger as aspas.

## datas-em-lua
- os.time dá o momento como um número de segundos. É com ele que se calcula.
- os.date transforma esse número em texto, com um molde de letras.
- Some dias mexendo no campo day e deixe o os.time acertar o calendário.
- Um ponto de exclamação no começo do molde pede o horário universal.

## math-em-lua
- floor corta para baixo e ceil para cima. Os dois devolvem inteiro.
- max e min aceitam vários valores, e juntos prendem um número entre dois limites.
- Os ângulos são em radianos. Use math.rad para converter de graus.
- math.huge é o infinito, útil como ponto de partida para achar o menor.

## aleatorio-em-lua
- math.random(a, b) sorteia um inteiro entre a e b, com os dois incluídos.
- Desde a 5.4, o sorteio começa diferente a cada execução. Na 5.1 é preciso semear.
- A mesma semente gera a mesma sequência, o que ajuda em testes e em jogos.
- Não serve para senhas nem para nada que precise ser secreto.

## debug-em-lua
- getinfo conta de onde uma função veio, seu nome e a linha em execução.
- traceback devolve a lista de chamadas como texto.
- sethook chama uma função sua a cada linha, chamada ou quantidade de instruções.
- É ferramenta de investigação. Não construa a lógica do programa sobre ela.

## json-em-lua
- A Lua não traz JSON. dkjson é em Lua pura, e lua-cjson é em C, mais rápido.
- encode vira texto e decode vira tabela.
- O null do JSON não vira nil: há um valor especial para ele.
- Uma tabela vazia é ambígua. A biblioteca escolhe se vira lista ou objeto.

## lpeg-em-lua
- LPeg descreve formatos com peças que se combinam por operadores.
- Vezes é em seguida, mais é ou então, e potência é repetição.
- Uma gramática pode chamar a si mesma, o que padrões comuns não fazem.
- Para casos pequenos, os padrões da própria Lua continuam sendo a melhor escolha.

## coletor-de-lixo-em-lua
- Um valor é lixo quando nenhum caminho do programa chega até ele.
- A coleta é automática e acontece em pequenos passos, junto com o programa.
- collectgarbage com count diz a memória em uso, em kilobytes.
- Vazamento em Lua é uma referência esquecida, quase sempre numa tabela global.

## finalizadores-em-lua
- __gc é chamado quando o objeto vira lixo, antes de a memória ser devolvida.
- Não há garantia de quando. Pode demorar.
- O campo __gc precisa existir na metatabela antes do setmetatable.
- Para fechar na hora certa, use close. O __gc é só a rede de segurança.

## tabelas-fracas-em-lua
- Uma referência fraca não impede o coletor de recolher o valor.
- O campo __mode da metatabela escolhe: k para chaves, v para valores.
- Serve para caches e para guardar dados sobre objetos sem prendê-los.
- Números e textos nunca saem por causa disso. Só tabelas, funções e outros objetos.

## medir-desempenho-em-lua
- os.clock mede o tempo de processador gasto pelo programa.
- Repita muitas vezes e compare as duas versões no mesmo teste.
- Um perfil mostra qual função consome mais, e costuma surpreender.
- Meça na versão da Lua em que o programa roda de verdade.

## otimizacoes-em-lua
- Guarde em local o que o laço usa muitas vezes.
- Criar tabelas dentro do laço custa tempo e gera lixo. Reaproveite quando puder.
- Junte textos com table.concat, e não com dois pontinhos num laço.
- Só otimize o que a medição apontou, e meça de novo depois.

## bytecode-em-lua
- A Lua traduz o arquivo para instruções curtas, o bytecode, e uma máquina virtual as executa.
- luac -p confere a sintaxe sem rodar nada.
- luac -l mostra as instruções, bom para entender por que algo é lento.
- O bytecode de uma versão não funciona em outra e não esconde o seu código.

## luajit
- LuaJIT executa a linguagem Lua 5.1, com alguns recursos da 5.2.
- Ele observa o programa e compila para o processador o que se repete muito.
- Não tem inteiros da 5.3, nem a divisão com duas barras, nem const e close.
- É o que roda dentro do Neovim, do LÖVE e do OpenResty.

## ffi-no-luajit
- Com ffi.cdef você cola a declaração em C, e com ffi.C chama a função.
- ffi.load abre uma biblioteca do sistema.
- Também cria structs e vetores de C, compactos e rápidos.
- Um erro de tipo ou de limite derruba o programa inteiro, sem mensagem de Lua.

## embutir-lua-em-c
- A Lua é uma biblioteca em C. Embutir é incluir os arquivos dela e criar um estado.
- O lua_State guarda tudo de uma Lua, e um programa pode ter várias, isoladas.
- luaL_dofile roda um arquivo e devolve se deu certo.
- Sempre confira o resultado, leia a mensagem de erro e feche o estado no fim.

## pilha-da-api-em-lua
- O C não toca nos valores da Lua direto. Tudo passa por uma pilha.
- lua_push põe um valor no topo, e lua_to lê sem tirar.
- Índices positivos contam da base. Negativos contam do topo, e -1 é o último.
- Deixe a pilha como a encontrou. O que se põe, se tira.

## funcoes-em-c-para-lua
- Toda função em C para a Lua recebe o estado e devolve quantos resultados empilhou.
- Os argumentos chegam na pilha, a partir da posição 1.
- luaL_newlib monta a tabela do módulo com a lista de funções.
- O nome luaopen mais o nome do módulo é o que o require procura.

## userdata-em-lua
- Userdata é um bloco de memória do C que a Lua carrega sem enxergar por dentro.
- Uma metatabela registrada dá métodos e identifica o tipo.
- luaL_checkudata confere se o valor é mesmo daquele tipo.
- O metamétodo __gc libera o que o C reservou quando ninguém mais usa o objeto.

## sandbox-em-lua
- Comece do vazio e libere função por função. Nunca comece de tudo e tire o perigoso.
- Carregue só texto. Bytecode pode derrubar o programa.
- Limite o tempo com um hook e a memória pelo hospedeiro.
- Para código realmente hostil, isole também no sistema operacional.

## love-em-lua
- LÖVE é um motor gratuito para jogos 2D em que você escreve tudo em Lua.
- Você preenche load, update e draw, e o motor chama cada uma na hora certa.
- update muda os números do jogo, e draw só desenha o que os números dizem.
- A versão estável é a 11.5, e por dentro ela usa o LuaJIT, que segue a Lua 5.1.

## movimento-no-love-em-lua
- dt é o tempo, em segundos, desde o último quadro.
- Multiplique toda velocidade por dt, e o jogo anda igual em qualquer máquina.
- Dois retângulos se tocam quando se sobrepõem na horizontal e na vertical ao mesmo tempo.
- Deixe as contas em funções sem desenho, para poder testar no terminal.

## luau
- Luau nasceu da Lua 5.1 e é mantida pela Roblox, com código aberto.
- Tem continue, atalhos como mais igual, texto com valores dentro e if como expressão.
- Percorre tabelas com in direto, sem pairs nem ipairs.
- Dentro do Roblox, o que você mais usa são os serviços e objetos do motor, e não a biblioteca da Lua.

## tipos-no-luau
- Os tipos são opcionais e conferidos antes de rodar. Durante a execução, eles não existem.
- strict na primeira linha liga a conferência completa do arquivo.
- type cria um nome para o formato de uma tabela.
- O ponto de interrogação diz que o valor pode ser nil, e a ferramenta cobra o teste.

## neovim-em-lua
- O arquivo de configuração é ~/.config/nvim/init.lua, e ele é um programa Lua comum.
- `vim.o` muda opções, `vim.keymap.set` cria atalhos e `vim.api` dá acesso ao resto do editor.
- Ações automáticas rodam uma função sua quando algo acontece, como salvar um arquivo.
- Desde a versão 0.12 o Neovim baixa plugins sozinho, com vim.pack.

## scripts-no-redis-em-lua
- EVAL manda um script Lua para rodar dentro do Redis, ao lado dos dados.
- Enquanto o script roda, nenhum outro comando entra no meio: ele é atômico.
- Os nomes das chaves chegam em KEYS e os outros valores em ARGV, sempre como texto.
- O script precisa ser curto, porque o servidor inteiro espera por ele.

## openresty-em-lua
- O OpenResty é o Nginx empacotado com o LuaJIT e várias bibliotecas em Lua.
- Cada visita passa por fases, e você pendura seu código na fase certa.
- Esperar com ngx.sleep ou com as bibliotecas resty não trava as outras visitas.
- Variáveis de módulo são de cada processo; o que é de todos fica no lua_shared_dict.

## testes-em-lua
- Um teste chama o seu código com valores conhecidos e confere a resposta.
- No busted, `describe` agrupa, `it` descreve um caso e `assert` confere.
- Use `assert.are.equal` para valores e `assert.are.same` para comparar tabelas por dentro.
- O luacov mostra as linhas que nenhum teste visitou.

## dubles-de-teste-em-lua
- Um dublê é uma função falsa que ocupa o lugar da verdadeira durante o teste.
- A forma mais clara é receber a dependência como argumento, com um valor padrão.
- No busted, `stub` troca a resposta e `spy` só observa as chamadas.
- Trocou uma função global? Devolva a original no fim, ou o próximo teste herda a falsa.

## luacheck-em-lua
- O luacheck lê o código sem executar e avisa o que parece engano.
- O aviso mais valioso é o de variável global criada ou lida sem querer.
- O arquivo .luacheckrc diz a versão da Lua e quais globais são permitidas.
- A versão 1.2.0 não roda na Lua 5.5; instale-a com a 5.4.

## stylua-em-lua
- O StyLua reescreve o arquivo com o mesmo estilo, sem mudar o que ele faz.
- O padrão usa tabulação, aspas duplas e linhas de até 120 colunas.
- Um arquivo stylua.toml na raiz guarda as escolhas do time.
- Com `--check` ele só confere, o que serve para a verificação automática.

## anotacoes-de-tipo-em-lua
- O LuaLS é o programa por trás do autocompletar de Lua no VS Code e no Neovim.
- Comentários com três traços descrevem parâmetros, retornos e campos.
- Para a Lua eles são só comentários: nada muda quando o programa roda.
- O .luarc.json diz a versão da Lua e as globais do seu ambiente.

## depurar-em-lua
- Primeiro repita o defeito; depois diminua o caso até sobrar o mínimo.
- Um print útil diz o lugar, o nome e o valor entre sinais, para revelar espaços.
- `debug.debug()` para o programa no meio e deixa você digitar comandos.
- Conserte a causa, e não o sintoma, e guarde o caso como teste.

## projeto-lista-de-tarefas-em-lua
- As regras ficam num módulo, e o programa de terminal só conversa com a pessoa.
- Cada função devolve o resultado, ou nil e uma mensagem.
- O arquivo novo é escrito ao lado e só depois toma o lugar do antigo.
- Com a regra separada, o teste não precisa de terminal nem de arquivo.

## projeto-analisador-de-log-em-lua
- O arquivo é lido linha por linha, então o tamanho dele quase não pesa na memória.
- Um padrão com capturas separa cada linha em partes.
- Contar é somar 1 numa tabela com o nome como chave.
- Linhas que não encaixam são contadas à parte, e nunca ignoradas em silêncio.

## projeto-jogo-em-lua
- As regras ficam num arquivo que não conhece o LÖVE, e por isso podem ser testadas.
- O main.lua só lê o teclado, chama as regras e desenha.
- Uma lista percorrida de trás para a frente permite remover itens sem pular nenhum.
- O sorteio chega de fora, para o teste escolher onde a fruta cai.

## projeto-configuracao-segura-em-lua
- O arquivo de configuração é Lua, então aceita contas, comentários e variáveis locais.
- Ele roda num ambiente vazio, com um limite de instruções.
- Cada campo tem um padrão e uma regra, e um nome desconhecido é erro.
- O resultado é somente leitura: ninguém muda a configuração por engano.

## cheat-sheet-de-lua
- Cada bloco é curto e roda como está, na Lua 5.4 e na 5.5.
- Use a busca da página para achar a construção.
- Os links levam à explicação com calma.

## cheat-sheet-da-biblioteca-em-lua
- São dez grupos, e você usa quatro no dia a dia: string, table, math e io.
- Texto aceita a forma com dois-pontos, como em `s:upper()`.
- As marcas de versão dizem quando a função não existe em toda parte.

## cheat-sheet-de-padroes-em-lua
- Uma classe diz o que encaixa, e o sinal depois dela diz quantas vezes.
- O escape é `%`, e não a barra invertida.
- Não há “ou” com barra vertical nem repetição por número.

## mod-em-lua-com-arquitetura-limpa
- O mod Street Heat dá de 0 a 5 estrelas de procurado, conforme os crimes do jogador.
- São quatro camadas: domain, application, adapters e infrastructure.
- A dependência aponta sempre para dentro: a regra não sabe que o jogo existe.
- Por isso o núcleo roda e é testado no terminal, sem abrir o jogo.

## dominio-do-mod-em-lua
- Value object é um valor com regra embutida: o calor nunca sai de 0 a 1000.
- Somar calor não muda o objeto: devolve um novo.
- A entidade WantedState guarda o calor e decide quantas estrelas ele vale.
- Port é um contrato: diz o que é preciso, sem dizer quem faz.

## casos-de-uso-do-mod-em-lua
- Um caso de uso é uma ação completa: buscar, aplicar a regra, guardar e avisar.
- Ele recebe prontas as peças de que precisa. Isso é injeção de dependência.
- A polícia só é avisada quando o número de estrelas muda.

## adaptadores-do-mod-em-lua
- O controller transforma o evento do jogo num pedido para o caso de uso.
- Os gateways cumprem os contratos do domínio: um guarda, o outro avisa.
- O presenter transforma estrelas em texto para a tela.
- A infrastructure é a única camada que toca o jogo.

## montagem-do-mod-em-lua
- O init.lua é o único arquivo que conhece as quatro camadas.
- Ele cria as peças de baixo, entrega às de cima e liga os eventos.
- Trocar uma peça é mudar uma linha dele.

## testes-do-mod-em-lua
- Abrir o jogo a cada mudança leva minutos. O teste leva menos de um segundo.
- O fake guarda o estado na memória. O spy anota quem foi chamado, e com o quê.
- O teste principal prova que a polícia só é avisada quando a estrela muda.

## levar-o-mod-para-o-jogo
- Dentro do CET não existem debug nem package, e o require recebe um caminho com barras.
- Só dois arquivos mudam: init.lua e bindings.lua. As regras ficam iguais.
- Os eventos onInit, onUpdate e as teclas ligam o jogo ao controller.
- O que falta é achar o método do jogo que avisa sobre um crime de verdade.

## motor-de-missoes-em-lua
- Cada missão é um arquivo com dados e, onde precisa, uma conversa escrita como código comum.
- O motor é Lua puro, sem engine, e serve a qualquer jogo que saiba contar o que aconteceu.
- Cinco perigos guiam o desenho: jogo travado, missão mal escrita, salvo no meio da conversa, troca com gente dentro e quadro lento.
- Com 80 mil missões abertas, o motor gasta em média 0,3 ms por quadro, contra 11 ms da versão ingênua.

## motor-de-missoes-em-lua-arquitetura
- O jogo conta ao motor o que aconteceu, e o motor responde por três funções de tela.
- O tempo também vem de fora: o motor só anda quando alguém chama `tique`.
- Toda missão é conferida inteira antes de entrar, e a lista de erros sai completa.
- Trocar o jogo de texto por um jogo de verdade é escrever outra tela.

## motor-de-missoes-em-lua-roteiros
- O roteiro pede e para. O motor anota o que ele espera e segue com o resto do jogo.
- Prêmio e mudança de etapa acontecem juntos, só no fim da etapa.
- Um número de vez impede que um aviso atrasado acorde a etapa errada.
- As etapas passam por uma fila, para uma não chamar a outra sem fim.

## motor-de-missoes-em-lua-agenda
- Quem espera por um acontecimento fica numa lista com o nome dele.
- Quem espera por tempo fica numa agenda em que o próximo está sempre no topo.
- Um tique faz no máximo mil tarefas, e o resto fica para o próximo.
- Uma missão que dá erro para sozinha, e as outras nem percebem.

## motor-de-missoes-em-lua-cercado
- A missão só enxerga o que foi posto na mesa: nada de disco, rede ou comandos do sistema.
- Um vigia olha a cada cem instruções e interrompe quem passou do limite.
- Os métodos de texto entram pela porta dos fundos, e precisam de um cuidado à parte.
- A versão nova de uma missão só entra se nenhum jogador ficar sem chão.

## motor-de-missoes-em-lua-salvar
- Uma corrotina não vai para o disco, então o salvo guarda a etapa, e ela recomeça.
- O formato é só dado: ler um salvo nunca executa código.
- A gravação vai para um arquivo ao lado e troca de nome no fim.
- O salvo anterior fica guardado, para o caso de o novo se estragar.

## motor-de-missoes-em-lua-desempenho
- Na versão ingênua, o custo cresce com as missões abertas. No projeto, com o que acontece no quadro.
- Com 80 mil missões, a média cai de 11 para 0,3 ms por quadro.
- Em jogo, o pior quadro importa mais que a média, porque é ele que a pessoa sente.
- Com poucas missões, a versão ingênua também serve.

## motor-de-missoes-em-lua-testes-e-entrega
- Um teste fecha e reabre o jogo em cada ponto da missão, e o prêmio tem de ser o mesmo.
- Uma lista de ataques cresce a cada ideia nova de fuga.
- O arquivo salvo é estragado byte por byte, e nenhum estrago pode passar.
- Os testes também foram testados: tiramos proteções para ver se eles reclamavam.
