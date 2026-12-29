## o-que-e-o-php
- PHP roda no servidor, e não no seu navegador.
- Ele monta a página na hora do pedido.
- É gratuito e funciona em qualquer sistema.
- Está por trás do WordPress, do Laravel e do Symfony.
- Serve também para tarefas no terminal.

## php-de-hoje-e-fama-de-ontem
- A fama vem do PHP de vinte anos atrás.
- Hoje há tipos, enums e ferramentas de qualidade.
- O PHP 7 dobrou a velocidade.
- Muito tutorial na internet ainda ensina o jeito velho.
- `mysql_query` na página? Feche a página.

## como-o-php-responde-a-uma-pagina
- O navegador pede; o servidor responde.
- O PHP roda, escreve a página e termina.
- O navegador só recebe HTML.
- Cada pedido começa do zero.
- O que precisa durar vai para o banco ou a sessão.

## versoes-do-php
- Uma versão nova todo novembro.
- Dois anos de correções e mais dois só de segurança.
- Comece com a mais nova.
- Sem suporte, as falhas ficam abertas.
- O terceiro número só conserta.

## instalar-o-php
- Windows: baixe o pacote e ponha no PATH.
- macOS: Homebrew. Linux: o gerenciador do sistema.
- Confira com `php -v`.
- Extensões são peças extras, ligadas à parte.
- Não precisa de Apache nem de MySQL para começar.

## php-com-docker
- A imagem traz o PHP pronto.
- Sua pasta aparece dentro do contêiner.
- `cli` para o terminal, `fpm` para servidores.
- Cada projeto com a sua versão.
- O arquivo de configuração vai para o Git.

## escolher-o-editor-para-php
- PhpStorm vem pronto para PHP.
- VS Code é leve, e você monta com extensões.
- Os dois acham erros enquanto você digita.
- Ligue a formatação ao salvar.
- O bloco de notas funciona, mas não avisa nada.

## servidor-embutido-do-php
- `php -S localhost:8000` e pronto.
- Mudou o arquivo? É só recarregar.
- Cada pedido aparece no terminal.
- Aponte para a pasta `public`.
- Só no seu computador, nunca na internet.

## ola-mundo-em-php
- Todo arquivo começa com `<?php`.
- `echo` escreve; `;` termina a ordem.
- No terminal: `php ola.php`.
- No navegador: `php -S localhost:8000`.
- O mesmo arquivo serve nos dois.

## php-misturado-ao-html
- Fora do `<?php ... ?>`, tudo é copiado como está.
- `<?= ... ?>` escreve um valor.
- `foreach: ... endforeach;` lê melhor na página.
- Calcule antes, mostre depois.
- Dado de fora passa por `htmlspecialchars`.

## modo-interativo-do-php
- `php -a` abre a conversa.
- `php -r` roda uma linha só.
- O PsySH é a versão caprichada.
- O Tinker é o PsySH dentro do Laravel.
- Serve para dúvida, e não para programa.

## comentarios-e-phpdoc
- `//` comenta até o fim da linha.
- Conte o porquê, e não o quê.
- PHPDoc é o recado que o editor também lê.
- O que o tipo já diz, não repita.
- Comentário velho mente.

## ler-um-erro-do-php
- Leia o tipo, a frase, o arquivo e a linha.
- `Parse error`: nada chegou a rodar.
- `Warning`: continuou, mas algo está errado.
- `Fatal error`: parou ali.
- Tela branca: ligue `display_errors`.

## php-ini
- `php --ini` mostra onde ele está.
- Terminal e site podem usar arquivos diferentes.
- Em casa, mostre os erros; na rua, só registre.
- Mudou? Reinicie o servidor.
- `php -d` testa um ajuste sem mexer no arquivo.

## variaveis-em-php
- Toda variável começa com `$`.
- `=` guarda; não quer dizer “igual”.
- O valor pode mudar quando você quiser.
- `$preco` e `$Preco` são duas variáveis.
- Usar sem criar dá aviso.

## constantes-em-php
- `const FRETE_GRATIS_A_PARTIR = 100;`.
- Sem cifrão, em maiúsculas.
- Mudar depois dá erro.
- Dá nome a um número misterioso.
- Senha não é constante: vai no ambiente.

## tipos-do-php
- Texto é `string`; número inteiro é `int`.
- Número com vírgula é `float`.
- `bool` só tem dois: `true` e `false`.
- `array` guarda vários; `null` é nada.
- `var_dump` mostra o tipo e o valor.

## null-isset-e-empty
- `null` é a ausência de valor.
- `isset`: existe e não é `null`?
- `empty`: não existe, ou é “vazio”?
- `empty('0')` responde sim.
- Para valor padrão, use `??`.

## conversao-de-tipos-em-php
- `'10' + 5` vira 15.
- `'10' . 5` vira `'105'`.
- `(int) '12 rosas'` vira 12, sem avisar.
- `'rosas' + 1` é erro.
- Para dado de fora, valide em vez de converter.

## declare-strict-types
- É a primeira linha depois de `<?php`.
- Vale para as chamadas feitas naquele arquivo.
- Sem ela, `'12'` entra onde se pede `int`.
- Com ela, vira `TypeError`.
- Ponha em todo arquivo novo.

## operadores-aritmeticos-em-php
- Somar, subtrair, multiplicar e dividir, como na calculadora.
- `%` é o resto da divisão.
- `intdiv` divide sem casas decimais.
- Vezes e dividir vêm antes de mais e menos.
- Na dúvida, use parênteses.

## igualdade-no-php
- `===`: mesmo valor e mesmo tipo.
- `==`: converte e depois compara.
- `!==` é o “diferente” estrito.
- Um `=` só não compara: guarda.
- `in_array` pede o terceiro argumento.

## operadores-logicos-em-php
- `&&`: os dois precisam ser verdade.
- `||`: basta um.
- `!`: inverte.
- Ele para assim que sabe a resposta.
- Evite `and` e `or`.

## operador-nave-espacial
- Devolve -1, 0 ou 1.
- Serve para ordenar com `usort`.
- `$a <=> $b`: do menor ao maior.
- `$b <=> $a`: do maior ao menor.
- Com listas, compara item a item.

## coalescencia-nula-em-php
- `$a ?? 'padrão'`: se não houver, use o padrão.
- Não dá aviso de chave inexistente.
- `??=` guarda só se estiver vazio.
- `?->` para antes de chamar no nada.
- Zero e texto vazio não acionam o padrão.

## bcmath
- `float` guarda uma aproximação.
- Para dinheiro, guarde centavos em `int`.
- Ou use `BcMath\Number`, com precisão exata.
- O valor entra como texto: `'0.1'`.
- Arredonde uma vez, no fim.

## aspas-no-php
- `"Olá, $nome"` troca a variável.
- `'Olá, $nome'` mostra o cifrão.
- `.` junta dois textos.
- Chaves para casos difíceis: `"{$x['a']}"`.
- `\n` só pula linha nas duplas.

## funcoes-de-texto-em-php
- `trim` tira os espaços das pontas.
- `str_contains` responde se tem ou não.
- `str_replace` troca.
- `explode` divide; `implode` junta.
- Elas devolvem um texto novo: guarde.

## heredoc-e-nowdoc
- `<<<TEXTO` abre; `TEXTO;` fecha.
- Heredoc troca as variáveis.
- Nowdoc, com aspas simples, não troca nada.
- O recuo do fechamento é descontado.
- Aspas entram sem barra.

## mbstring
- Uma letra com acento ocupa dois bytes.
- `strlen` conta bytes; `mb_strlen`, letras.
- Cortar com `substr` pode partir uma letra.
- Use UTF-8 em tudo: arquivo, página e banco.
- Para ordenar com acento, use `Collator`.

## formatar-numeros-e-textos-em-php
- `number_format($v, 2, ',', '.')` para reais.
- `sprintf` monta um texto com lacunas.
- `%s` texto, `%d` inteiro, `%.2f` decimais.
- `%05d` completa com zeros.
- Formate só na hora de mostrar.

## if-elseif-else-em-php
- `if` roda o bloco se for verdade.
- `elseif` é a próxima pergunta.
- `else` pega o que sobrou.
- Só um dos blocos roda.
- Trate os casos ruins primeiro e saia.

## operador-ternario-em-php
- `pergunta ? se sim : se não`.
- Ele devolve um valor.
- Bom para escolher entre dois textos.
- Não ponha um dentro do outro.
- Para `null`, prefira `??`.

## switch-em-php
- Compara um valor com vários casos.
- Cada caso termina com `break`.
- `default` pega o que sobrou.
- Ele compara com `==`, e converte.
- Em código novo, prefira o `match`.

## match-em-php
- Devolve um valor.
- Compara com `===`.
- Não precisa de `break`.
- Caso esquecido vira erro.
- `match (true)` aceita condições.

## while-e-do-while-em-php
- `while` pergunta antes de cada volta.
- `do while` faz uma vez e depois pergunta.
- Algo dentro do laço precisa mudar.
- Laço sem fim trava a página.
- Para listas, use `foreach`.

## for-em-php
- `for (início; condição; passo)`.
- Use quando sabe o número de voltas.
- Pode contar para trás ou de dois em dois.
- Cuidado com um a mais ou a menos.
- Para percorrer lista, é `foreach`.

## foreach-em-php
- `foreach ($lista as $item)`.
- Com a chave: `as $chave => $valor`.
- Lista vazia: nenhuma volta, nenhum erro.
- Mexer no `$item` não mexe na lista.
- Com `&`, muda; e exige `unset` depois.

## break-e-continue-em-php
- `break` sai do laço.
- `continue` pula para a próxima volta.
- Achou? Pare de procurar.
- `break 2` sai de dois laços.
- Dentro de função, `return` é mais claro.

## tabuada-em-html-com-php
- Dois laços: linhas e colunas.
- O número vem do endereço: `?numero=7`.
- O que vem de fora é conferido.
- Primeiro as contas, depois a página.
- Cresça aos poucos, testando cada passo.

## listas-em-php
- `$flores = ['rosa', 'lírio'];`.
- A primeira posição é a zero.
- `$flores[] = 'cravo'` põe no fim.
- `count` diz quantos há.
- Ler posição que não existe dá aviso.

## arrays-associativos-em-php
- `['rosa' => 5, 'lírio' => 8]`.
- Pega-se pelo nome: `$precos['rosa']`.
- Chave repetida: a última vence.
- A ordem em que entrou é mantida.
- Dados de um assunto só pedem uma classe.

## arrays-dentro-de-arrays-em-php
- Um array pode conter outros.
- Leia da esquerda para a direita.
- Dois níveis pedem dois `foreach`.
- `array_column` tira uma coluna.
- Três níveis é sinal de alerta.

## desestruturar-em-php
- `[$a, $b] = $lista` por posição.
- `['nome' => $n] = $dados` pela chave.
- Pule itens com vírgulas vazias.
- Funciona dentro do `foreach`.
- Troca dois valores sem ajudante.

## espalhar-com-tres-pontos-em-php
- `[...$a, ...$b]` junta dois arrays.
- Funciona com chaves; a última vence.
- Copia e acrescenta em uma linha.
- Em uma chamada, vira argumentos.
- O array original não muda.

## map-filter-e-reduce-em-php
- `array_map`: um para cada um.
- `array_filter`: fica só quem passa.
- `array_reduce`: todos viram um.
- Os três devolvem um array novo.
- `array_filter` mantém as chaves antigas.

## ordenar-arrays-em-php
- `sort` ordena e renumera.
- `asort` ordena mantendo as chaves.
- `ksort` ordena pelas chaves.
- `usort` usa a sua regra.
- Todas mudam o próprio array.

## procurar-em-arrays-no-php
- `in_array($x, $lista, true)`: está?
- `array_search`: em que chave?
- `array_find`: o primeiro que serve.
- `array_any` e `array_all`: algum? todos?
- Procurar muito? Transforme em chaves.

## juntar-cortar-e-dividir-arrays-em-php
- `array_merge` junta.
- `array_slice` copia um pedaço.
- `array_splice` arranca um pedaço.
- `array_chunk` reparte em grupos.
- `array_unique` tira os repetidos.

## array-por-valor-ou-referencia
- Array é copiado ao atribuir.
- A função mexe na cópia dela.
- A cópia só acontece quando alguém altera.
- `&` faz os dois nomes serem o mesmo.
- Prefira devolver um array novo.

## boletim-da-turma-em-php
- Comece pelo formato dos dados.
- Uma função para cada pergunta.
- Quem não tem nota é um caso à parte.
- Ordene só para mostrar.
- Confira à mão pelo menos um resultado.

## declarar-e-chamar-funcoes-em-php
- `function nome($entrada) { ... }`.
- `return` devolve e encerra.
- Declarar não executa: é preciso chamar.
- Dentro, ela não vê as variáveis de fora.
- O nome começa com um verbo.

## tipos-em-parametros-e-retorno-em-php
- O tipo vem antes do parâmetro.
- O tipo de retorno vem depois de `:`.
- `void`: não devolve nada.
- `never`: nunca volta.
- Use em toda função nova.

## valores-padrao-e-argumentos-nomeados-em-php
- `$cor = 'branca'` torna opcional.
- Os opcionais vão no fim.
- `cor: 'azul'` diz o nome na chamada.
- Com nomes, a ordem não importa.
- Renomear um parâmetro quebra quem usa.

## quantidade-variavel-de-argumentos-em-php
- `...$flores` recolhe o que vier.
- Vira um array dentro da função.
- Tem de ser o último parâmetro.
- Pode ter tipo: `int ...$precos`.
- Se já tem uma lista, receba um array.

## tipos-uniao-e-anulaveis-em-php
- `?string`: texto ou nada.
- `int|string`: um ou outro.
- `A&B`: os dois ao mesmo tempo.
- `false` em retorno é comum em funções antigas.
- Quanto menos opções, melhor.

## passar-por-referencia-em-php
- O normal é receber uma cópia.
- `&$x` recebe a própria variável.
- `sort` e `preg_match` fazem assim.
- Prefira devolver o resultado.
- Quem lê a chamada não vê o `&`.

## closures-em-php
- É uma função guardada em uma variável.
- Chama-se com parênteses: `$dobrar(5)`.
- `use ($x)` leva uma variável junto.
- Leva o valor daquele momento.
- Serve para entregar uma regra a outra função.

## funcoes-de-seta-em-php
- `fn ($x) => $x + 1`.
- Uma expressão só, sem `return`.
- Enxerga as variáveis de fora sozinha.
- Mas só lê: não altera nada lá.
- Perfeita para regras curtas.

## callables-de-primeira-classe
- `trim(...)` é a função, não a resposta.
- Serve para funções e métodos.
- O editor reconhece e renomeia.
- Substitui o nome entre aspas.
- Não precisa embrulhar em `fn`.

## aplicacao-parcial-em-php
- `?` guarda o lugar de um argumento.
- `...` guarda todos os que faltam.
- O resultado é uma função nova.
- Combina muito com o pipe.
- Só existe do PHP 8.6 em diante.

## operador-pipe-em-php
- `$x |> f(...)` é o mesmo que `f($x)`.
- Lê-se na ordem em que acontece.
- Cada etapa recebe um só valor.
- Com `?`, encaixa funções de vários argumentos.
- Existe desde o PHP 8.5.

## recursao-em-php
- A função chama a si mesma.
- Precisa de um caso que pare.
- Cada chamada trata um pedaço menor.
- Ótima para árvores.
- Para contar até dez, use um laço.

## funcoes-puras-em-php
- Mesma entrada, sempre a mesma saída.
- Não grava, não imprime, não lê o relógio.
- Testa-se em uma linha.
- O mundo lá fora fica nas bordas.
- Receba a data em vez de consultá-la.

## calcular-o-frete-em-php
- Escreva as regras em português primeiro.
- Uma função para cada regra.
- Confira os valores do limite.
- As regras não sabem da tela.
- Mudar um preço é mudar uma linha.

## ciclo-de-uma-requisicao-em-php
- O navegador pede; o PHP responde.
- `$_SERVER` conta o que foi pedido.
- `$_GET` e `$_POST` trazem os dados.
- O que você escreve vira a resposta.
- Acabou, o PHP esquece tudo.

## get-e-post-em-php
- GET busca; POST muda.
- GET aparece no endereço.
- POST vai no corpo da mensagem.
- Nunca apague com um link GET.
- Os dois chegam como texto.

## formularios-em-php
- O `name` do campo vira a chave.
- Sem `name`, o campo não é enviado.
- Caixa desmarcada não manda nada.
- Se der erro, devolva o que foi digitado.
- Um aviso ao lado de cada campo.

## validar-e-filtrar-em-php
- Valide no servidor, sempre.
- `filter_var` confere números, e-mails e URLs.
- Defina o que é aceito, e recuse o resto.
- Validar não é escapar.
- Devolva todos os erros de uma vez.

## enviar-arquivos-em-php
- O formulário pede `enctype="multipart/form-data"`.
- O arquivo chega em `$_FILES`.
- Olhe primeiro o campo `error`.
- Descubra o tipo pelo conteúdo.
- O nome quem dá é você.

## codigos-e-cabecalhos-em-php
- 200 deu certo; 404 não existe; 500 quebrei.
- 4xx é erro de quem pediu; 5xx, seu.
- `http_response_code(404)`.
- `header('Nome: valor')`.
- Os dois vêm antes de qualquer saída.

## redirecionar-sem-reenviar-o-formulario
- Recebeu um POST e gravou? Redirecione.
- `header('Location: ...', true, 303)`.
- Logo depois, `exit`.
- Recarregar passa a ser inofensivo.
- Nunca redirecione para um endereço que veio de fora.

## escapar-a-saida-contra-xss
- Escape na hora de mostrar.
- `htmlspecialchars` troca cinco sinais.
- Todo dado, mesmo o que veio do banco.
- Sempre com aspas em volta do atributo.
- Dentro de `<script>`, a regra é outra.

## responder-json-em-php
- `json_encode` transforma array em texto.
- Mande `Content-Type: application/json`.
- O corpo recebido vem de `php://input`.
- Use sempre `JSON_THROW_ON_ERROR`.
- Responda erros em JSON também.

## cookies-em-php
- O servidor manda; o navegador devolve.
- `setcookie` antes de qualquer saída.
- Só aparece em `$_COOKIE` no próximo pedido.
- A pessoa pode ler e mudar.
- Use `httponly`, `secure` e `samesite`.

## sessoes-em-php
- `session_start()` no começo da página.
- Leia e escreva em `$_SESSION`.
- O navegador leva só um código.
- Trocou de nível? `session_regenerate_id(true)`.
- Ao sair, apague de verdade.

## mensagens-que-aparecem-uma-vez
- Guarde na sessão antes de redirecionar.
- Mostre na página seguinte.
- Apague ao ler.
- Duas funções bastam.
- Também serve para devolver erros do formulário.

## um-unico-ponto-de-entrada
- Um `index.php` recebe tudo.
- Só a pasta `public` fica à vista.
- O endereço deixa de ser um arquivo.
- O que vale para todos fica em um lugar.
- Laravel e Symfony funcionam assim.

## roteador-simples-em-php
- Uma rota liga ação e caminho a uma função.
- `{id}` marca a parte que varia.
- Caminho errado: 404. Ação errada: 405.
- Escreva um para aprender.
- Em produção, use um pronto.

## separar-a-pagina-da-logica
- Quem decide não escreve HTML.
- Quem mostra não consulta o banco.
- Uma função `pagina()` junta os dois.
- A moldura fica em um arquivo só.
- O modelo recebe só o que precisa.

## livro-de-visitas-em-php
- Três arquivos: porta, regras e página.
- Valide, grave, avise, redirecione.
- Grave com trava, uma linha por recado.
- Tudo que aparece é escapado.
- Teste também o que deve ser recusado.

## classes-e-objetos-em-php
- A classe é o molde; o objeto, a peça.
- `new Vaso()` cria um objeto.
- `$vaso->flor` acessa um dado.
- Dois objetos são independentes.
- Copiar a variável não copia o objeto.

## propriedades-e-metodos-em-php
- Propriedade é o que o objeto tem.
- Método é o que o objeto faz.
- Dê tipo a toda propriedade.
- Sem valor inicial, ler dá erro.
- A regra mora junto do dado.

## construtor-em-php
- `__construct` roda no `new`.
- Exija ali tudo o que é obrigatório.
- `public string $nome` no parâmetro já cria a propriedade.
- Confira os valores ao nascer.
- Construtor não consulta banco nem envia e-mail.

## visibilidade-em-php
- `public`: qualquer um.
- `private`: só a própria classe.
- `protected`: a classe e as filhas.
- Comece com `private`.
- O que é público vira promessa.

## visibilidade-assimetrica-em-php
- `public private(set) int $saldo`.
- Ler é livre; escrever, só por dentro.
- Substitui o `getSaldo()`.
- Diferente de `readonly`: pode mudar várias vezes.
- Existe desde o PHP 8.4.

## readonly-em-php
- Escreve-se uma vez, dentro da classe.
- Depois, qualquer tentativa dá erro.
- `readonly class` vale para todas.
- Para mudar, crie outro objeto.
- Um objeto lá dentro ainda pode mudar.

## property-hooks-em-php
- `get` roda ao ler.
- `set` roda ao escrever.
- Quem usa vê uma propriedade comum.
- Pode nem guardar nada: só calcular.
- Existe desde o PHP 8.4.

## static-e-constantes-de-classe-em-php
- `static` pertence à classe.
- Acessa-se com `::`.
- Constantes de classe dão nome a números.
- Métodos de fábrica são o melhor uso.
- Variável `static` é memória escondida.

## heranca-em-php
- `class Rosa extends Planta`.
- A filha recebe tudo da mãe.
- `parent::` chama a versão da mãe.
- `#[Override]` confere que o método existe.
- `final` proíbe herdar.

## classes-abstratas-em-php
- `abstract class` não aceita `new`.
- Método abstrato não tem corpo.
- A filha é obrigada a escrevê-lo.
- O comum fica na mãe.
- Só contrato, sem código? É interface.

## interfaces-em-php
- A interface lista métodos, sem corpo.
- `implements` assina o contrato.
- Uma classe pode assinar vários.
- Peça a interface, e não a classe.
- Facilita trocar e testar.

## traits-em-php
- `trait` guarda métodos para copiar.
- `use` cola dentro da classe.
- Uma classe pode usar vários.
- Não é um tipo: não dá para pedir um.
- Prefira passar um objeto.

## composicao-em-vez-de-heranca-em-php
- Herança diz “é um”; composição, “tem um”.
- Cada peça faz uma coisa.
- Troca-se a peça sem mexer no conjunto.
- Evita a explosão de classes.
- Na dúvida, componha.

## enums-em-php
- `enum Situacao { case Aberto; ... }`.
- Só existem os casos listados.
- Com valor: `case Aberto = 'aberto'`.
- `from` converte; `tryFrom` não reclama.
- Pode ter métodos.

## objetos-de-valor-em-php
- Representa um valor, e não uma coisa com vida.
- Confere ao nascer.
- Não muda: devolve outro.
- Dois iguais valem o mesmo.
- Tira regras repetidas do caminho.

## clonar-com-mudancas-em-php
- `clone $obj` faz uma cópia.
- `clone($obj, ['cor' => 'azul'])` copia mudando.
- Funciona até com `readonly`.
- O que está dentro não é copiado.
- A forma com mudanças é do PHP 8.5.

## metodos-magicos-em-php
- Começam com dois traços baixos.
- Quem chama é o PHP, e não você.
- `__toString`: virar texto.
- `__invoke`: ser chamado como função.
- `__get` e `__call` escondem erros.

## atributos-em-php
- Escreve-se `#[Nome(...)]` acima da coisa.
- Sozinho, não faz nada.
- Alguém precisa ler e agir.
- São classes comuns.
- Substituem anotações em comentários.

## reflexao-em-php
- `ReflectionClass` descreve uma classe.
- Lista métodos, propriedades e tipos.
- É a base da injeção automática.
- Você raramente escreve; usa todo dia.
- Não a use para furar o `private`.

## classes-anonimas-em-php
- `new class { ... }` cria e instancia.
- Pode cumprir uma interface.
- Boa para testes.
- Se usar duas vezes, dê um nome.
- Para um método só, uma função basta.

## carrinho-de-compras-em-php
- Comece pelas frases da loja.
- Cada regra em um objeto só.
- Os itens ficam fechados.
- O desconto é uma peça trocável.
- Confira com casos no limite.

## erros-e-excecoes-no-php
- Aviso: o programa continua, talvez errado.
- Exceção: o programa para, se ninguém tratar.
- `Error`: erro do código.
- `Exception`: situação do mundo.
- Os dois são `Throwable`.

## try-catch-e-finally-em-php
- `try`: tente isto.
- `catch`: se falhar assim, faça aquilo.
- `finally`: sempre, com falha ou sem.
- Pegue só o que sabe resolver.
- `catch` vazio esconde defeito.

## lancar-e-repassar-em-php
- `throw new ...` interrompe na hora.
- Lance cedo, perto do problema.
- `throw;` sozinho não existe: use `throw $e`.
- `previous` guarda a causa.
- `?? throw` cabe em uma linha.

## excecoes-proprias-em-php
- `final class SemEstoque extends DomainException`.
- O nome já diz o problema.
- Leva dados, e não só texto.
- Uma mãe comum junta a família.
- Crie quando alguém vai tratar diferente.

## tratador-global-de-erros-em-php
- `set_exception_handler`: exceção que ninguém pegou.
- `set_error_handler`: avisos.
- `register_shutdown_function`: o último suspiro.
- Registra tudo, mostra pouco.
- Um número liga a tela ao registro.

## mostrar-em-casa-registrar-na-rua-em-php
- Em casa: `display_errors=On`.
- Na rua: `display_errors=Off` e `log_errors=On`.
- `error_reporting=E_ALL` nos dois.
- Registre com nível e contexto.
- Segredo não entra no registro.

## excecao-ou-resultado-em-php
- Raro ou defeito: exceção.
- Comum e esperado: devolva a resposta.
- `null` serve para “não achei”.
- `false` misturado com valor engana.
- Escolha por operação, e não por moda.

## depurar-com-xdebug
- Ponto de parada: o programa congela ali.
- Ande linha a linha e veja as variáveis.
- `xdebug.mode=debug` liga.
- O editor escuta; o PHP liga para ele.
- Nunca em produção.

## o-que-e-o-composer
- Biblioteca é código pronto, feito por outros.
- `composer require nome` baixa e anota.
- Baixa também o que a biblioteca precisa.
- Tudo cai na pasta `vendor`.
- `vendor` não vai para o Git.

## composer-json-e-composer-lock
- `composer.json`: o desejo.
- `composer.lock`: o que veio, com a versão exata.
- `install` obedece ao lock.
- `update` ignora o lock e o reescreve.
- Os dois vão para o Git.

## versoes-e-restricoes-no-composer
- `3.14.2`: maior, menor, correção.
- Maior mudou: pode quebrar.
- `^3.2`: de 3.2 até antes da 4.
- `~3.2.1`: de 3.2.1 até antes da 3.3.
- Sem limite em cima é perigoso.

## scripts-e-plugins-do-composer
- `scripts` dá apelido a comandos.
- `composer conferir` roda todos em ordem.
- Para no primeiro que falhar.
- Alguns rodam sozinhos, após instalar.
- Plugin só roda se você autorizar.

## namespaces-em-php
- `namespace Floricultura\Pedidos;` no topo.
- Nome completo: `Floricultura\Pedidos\Pedido`.
- `use` permite escrever só `Pedido`.
- `as` troca o apelido.
- `\strlen` começa da raiz.

## carregamento-automatico-com-psr-4
- Um prefixo aponta para uma pasta.
- O resto do nome é o caminho.
- Maiúsculas contam no Linux.
- Mudou o `composer.json`: `composer dump-autoload`.
- Em produção: `-o`.

## as-psrs-que-importam
- PSR: um combinado escrito, com número.
- PSR-4: onde ficam as classes.
- PER Coding Style: como formatar.
- PSR-3, 6, 7, 11, 15, 18, 20: interfaces.
- Dependa da interface, troque a peça.

## estrutura-de-pastas-de-um-projeto-php
- `public`: a única que a internet alcança.
- `src`: as suas classes.
- `tests`: os testes.
- `config` e `.env`: ajustes e segredos.
- `vendor` e `var`: fora do Git.

## php-cs-fixer-e-pint
- Arrumam espaços, chaves e ordem dos `use`.
- Pint é o CS Fixer pronto para usar.
- `--test` só aponta; sem ele, conserta.
- Regras em um arquivo, no Git.
- Aparência, e não defeito.

## phpstan-e-psalm
- Lê o código, sem executar.
- Níveis de 0 a 10 no PHPStan.
- Comece baixo e suba.
- `baseline` congela os erros antigos.
- PHPStan ou Psalm: um basta.

## genericos-com-phpdoc
- `list<Pedido>`: lista de pedidos.
- `array<string, int>`: chave texto, valor inteiro.
- `array{nome: string, qtd: int}`: ficha com campos.
- `@template T`: um tipo a preencher.
- O PHP ignora; o PHPStan confere.

## rector-modernizar-em-lote
- Lê o código e o reescreve.
- Regras por versão do PHP e do framework.
- `--dry-run` mostra sem mexer.
- Uma regra por commit.
- Testes antes, sempre.

## publicar-um-pacote-php
- Um pacote é uma pasta com `composer.json`.
- `type: library` e um `autoload`.
- A versão é uma etiqueta do Git.
- Teste antes com repositório `path`.
- Publicar é prometer não quebrar.

## auditoria-de-dependencias-em-php
- `composer audit` compara com a lista de falhas.
- O Composer atual já recusa versão com falha.
- Confira todo dia, e não só ao instalar.
- Pacote abandonado também é aviso.
- Menos dependências, menos risco.

## datetimeimmutable
- `new DateTimeImmutable()` é agora.
- `format('d/m/Y')` mostra.
- `modify('+3 days')` devolve outra.
- Compare com `<`, `>` e `==`.
- `createFromFormat` lê o formato que você disser.

## fusos-horarios-em-php
- Um instante, vários relógios.
- Guarde em UTC.
- Mostre no fuso da pessoa.
- Use `America/Sao_Paulo`, e não `-03:00`.
- Compromisso futuro guarda o lugar.

## intervalos-e-duracoes-em-php
- `$a->diff($b)` diz a diferença.
- `->days` é o total de dias.
- `P1M` é um mês; `PT30M`, trinta minutos.
- `DatePeriod` percorre datas.
- `Time\Duration`: tempo exato, do 8.6.

## carbon
- Estende `DateTimeImmutable`.
- `addWeekdays(3)`, `isWeekend()`, `startOfMonth()`.
- `diffForHumans()`: “há 5 minutos”.
- `setTestNow()` congela o relógio.
- Prefira `CarbonImmutable`.

## ler-e-escrever-arquivos-em-php
- `file_get_contents` lê tudo.
- `file_put_contents` grava tudo, por cima.
- `FILE_APPEND` acrescenta.
- Use caminho inteiro, com `__DIR__`.
- Grave em um temporário e renomeie.

## arquivos-grandes-com-generators
- `yield` entrega um valor e pausa.
- O `foreach` pede o próximo.
- Só um item na memória por vez.
- Dá para encadear.
- Só se percorre uma vez.

## streams-em-php
- Um stream é um cano por onde passam bytes.
- `php://input`: o corpo do pedido.
- `php://memory`: arquivo de mentira.
- `stream_copy_to_stream` liga dois canos.
- Todo cano de rede precisa de limite de tempo.

## iteradores-em-php
- `IteratorAggregate`: um método, e o `foreach` funciona.
- `Countable`: `count($objeto)` funciona.
- `iterable` aceita array ou iterador.
- O PHP traz iteradores prontos (SPL).
- `yield from` repassa outra lista.

## json-em-php
- `json_encode`: do PHP para texto.
- `json_decode($t, true)`: do texto para array.
- Sempre com `JSON_THROW_ON_ERROR`.
- Dinheiro vai em centavos.
- O que chega precisa ser conferido.

## csv-xml-e-planilhas-em-php
- CSV: uma linha por registro, campos separados.
- No Brasil, o separador costuma ser `;`.
- `fgetcsv` e `fputcsv`, nunca `explode`.
- XML: etiquetas dentro de etiquetas.
- `.xlsx`: use biblioteca.

## expressoes-regulares-em-php
- `preg_match`: tem este formato?
- `preg_match_all`: todas as vezes.
- `preg_replace`: troca.
- `^` e `$` prendem no começo e no fim.
- `(?<nome>...)` guarda um pedaço com nome.

## gerar-pdf-e-imagens-em-php
- PDF: escreva HTML e converta.
- Dompdf: simples, sem JavaScript.
- Navegador de verdade: fiel, e pesado.
- GD: corta, reduz e converte imagens.
- Os dois são lentos: faça fora da página.

## variaveis-de-ambiente-em-php
- O código é igual em todo lugar; a configuração, não.
- `getenv('NOME')` lê uma variável.
- `.env` serve para a sua máquina.
- `.env` fora do Git; `.env.example` dentro.
- Confira tudo ao ligar o programa.

## importar-um-extrato-bancario-em-php
- Uma linha ruim não derruba as outras.
- Cada etapa é uma função.
- Tudo vira objeto na entrada.
- Importar duas vezes não duplica.
- O relatório diz o que foi recusado.

## conectar-com-pdo
- PDO já vem com o PHP.
- DSN: tipo, servidor e nome do banco.
- Usuário e senha vêm do ambiente.
- Erros viram exceção desde o PHP 8.
- Uma conexão por página basta.

## consultas-preparadas-contra-injecao-de-sql
- Nunca cole variável dentro do SQL.
- `prepare` com `:nome`; `execute` com os valores.
- O valor é sempre dado, nunca comando.
- Nome de coluna não aceita `:nome`: use uma lista.
- `IN (...)` precisa de um sinal para cada.

## buscar-resultados-com-pdo
- `fetch()`: a próxima, ou `false`.
- `fetchAll()`: todas de uma vez.
- `fetchColumn()`: um valor só.
- `foreach` na consulta: uma por vez.
- Peça as colunas pelo nome, uma a uma.

## transacoes-em-php
- `beginTransaction`: começa.
- `commit`: vale tudo.
- `rollBack`: não vale nada.
- Curta, e sem internet no meio.
- Dois compradores: `UPDATE ... WHERE qtd >= n`.

## repositorio-com-pdo
- O SQL mora em uma classe por assunto.
- Entra objeto, sai objeto.
- O programa depende da interface.
- No teste, um repositório na memória.
- Métodos com nome de negócio.

## o-que-e-um-orm-em-php
- Objetos de um lado, tabelas do outro.
- O ORM escreve o SQL repetitivo.
- Eloquent vem no Laravel; Doctrine, no Symfony.
- Você ainda precisa saber SQL.
- Relatório pesado: SQL direto.

## doctrine-entidades-e-mapeamento
- Entidade é uma classe sua, com identidade.
- `#[ORM\Entity]` e `#[ORM\Column]` mapeiam.
- `ManyToOne` guarda a chave.
- Regras ficam nos métodos da classe.
- O banco não muda sozinho: use migrações.

## doctrine-unit-of-work
- Ele vigia os objetos que entregou.
- `flush` compara e grava a diferença.
- Uma transação para o conjunto.
- O mesmo número é sempre o mesmo objeto.
- Em tarefa longa, `clear()` de vez em quando.

## active-record-ou-data-mapper
- Active Record: `$pedido->save()`.
- Data Mapper: `$gerente->flush()`.
- O primeiro é rápido de começar.
- O segundo protege regras complexas.
- Nenhum é “o certo”.

## problema-n-mais-1-em-php
- 1 consulta para a lista, N para os detalhes.
- Aparece quando há consulta dentro de laço.
- Solução: buscar tudo em duas idas.
- Laravel: `with('cliente')`.
- Conte as consultas de cada tela.

## migracoes-em-php
- Um arquivo por mudança, com data no nome.
- O banco guarda quais já rodaram.
- Nunca edite uma que já foi publicada.
- Mudança perigosa vai em etapas.
- Rode no deploy, uma vez só.

## redis-com-php
- Guarda na memória: muito rápido.
- Cada chave pode ter prazo de validade.
- `INCR` conta sem erro, mesmo com mil ao mesmo tempo.
- É cópia ou é passageiro: o banco é a verdade.
- Extensão `redis` ou biblioteca Predis.

## mongodb-com-php
- Guarda documentos, parecidos com JSON.
- Uma ficha pode ter lista e outra ficha dentro.
- Não exige as mesmas colunas em todas.
- Extensão `mongodb` e a biblioteca do Composer.
- Dúvida entre ele e SQL? Comece com SQL.

## agenda-de-contatos-em-php
- Quatro operações: criar, ler, mudar, apagar.
- O repositório guarda todo o SQL.
- O banco recusa e-mail repetido.
- A página só valida, chama e mostra.
- Tudo o que sai é escapado.

## por-que-testar-em-php
- Teste é código que confere código.
- Prepare, execute, confira.
- Muitos rápidos, poucos lentos.
- Serve para mudar sem medo.
- Comece pelo que dá dinheiro.

## primeiro-teste-com-phpunit
- `composer require --dev phpunit/phpunit`.
- A classe termina em `Test`.
- Cada método com `test` é um teste.
- `assertSame(esperado, veio)`.
- Ponto passou, `F` falhou, `E` deu erro.

## pest
- Usa o PHPUnit por dentro.
- `it('soma os itens', fn...)`.
- `expect($x)->toBe(10)`.
- Vem por padrão em projeto Laravel novo, se você escolher.
- Os dois podem conviver.

## provedores-de-dados-em-php
- `#[DataProvider('casos')]` liga o teste à tabela.
- O provedor é `public static`.
- Dê nome a cada caso.
- `#[TestWith([5, 800])]` para poucos.
- Escolha os limites: 4, 5 e 6.

## testar-excecoes-e-tempo-em-php
- `expectException` vem antes da ação.
- Confira a classe e os dados, não a frase.
- O tempo entra pelo construtor.
- PSR-20: `ClockInterface`.
- `MockClock` anda quando você manda.

## mocks-e-stubs-em-php
- Stub: responde o que você combinou.
- Fake: funciona de verdade, só que simples.
- Mock: confere se foi chamado.
- `createStub` e `createMock` no PHPUnit.
- Só dá certo se a peça entra pelo construtor.

## quando-nao-usar-mocks-em-php
- Teste o que o código entrega, não como faz.
- Imite só o que está fora do seu sistema.
- Mais de três mocks? Reveja o desenho.
- Não imite o banco: use um de verdade.
- Reorganizou e o teste quebrou? Sinal ruim.

## testes-com-banco-de-verdade-em-php
- Use o mesmo banco da produção.
- Cada teste em uma transação, desfeita no fim.
- A tabela nasce das migrações.
- O mesmo teste vale para o fake e o real.
- Poucos: só o que tem SQL.

## testes-de-http-em-php
- Confere rota, validação, permissão e resposta juntas.
- Olhe o código: 200, 404, 422, 403.
- Laravel: `$this->postJson('/pedidos', [...])`.
- Symfony: `WebTestCase`.
- Sem framework: servidor embutido.

## testes-no-navegador-em-php
- Só ele testa o JavaScript junto.
- Panther, Dusk ou o plugin do Pest.
- Poucos: o caminho que dá dinheiro.
- Espere pelo elemento, nunca pelo relógio.
- Guarde a foto da tela quando falhar.

## cobertura-de-testes-em-php
- Mostra a linha que nenhum teste tocou.
- Precisa de PCOV ou Xdebug.
- `phpunit --coverage-text`.
- Percorrer não é conferir.
- Olhe o vermelho, não a porcentagem.

## testes-de-mutacao-com-infection
- Troca `>=` por `>`, `+` por `-`.
- Algum teste falhou? Mutante morto.
- Todos passaram? Mutante vivo: falta teste.
- Mede a qualidade do teste.
- Rode só no que mudou.

## tdd-em-php
- Vermelho: um teste que falha.
- Verde: o mínimo para passar.
- Arrume: com os testes protegendo.
- Voltas curtas, de minutos.
- O teste é o primeiro usuário do código.

## testar-a-arquitetura-em-php
- Quem pode usar quem, conferido por robô.
- Pest: `arch()->expect(...)->not->toUse(...)`.
- Fora do Pest: Deptrac.
- Cinco regras bastam.
- Sistema antigo: aceite o que há e barre o novo.

## senhas-com-password-hash
- `password_hash($senha, PASSWORD_DEFAULT)`.
- `password_verify($senha, $hash)`.
- O sal vem junto, sozinho.
- Nunca `md5` nem `sha256` para senha.
- `password_needs_rehash` moderniza aos poucos.

## injecao-de-sql-em-php
- Valor vai em `?`. Sempre.
- Nome de coluna não pode ir em `?`: use uma lista sua.
- `DB::raw` com variável é o mesmo problema.
- O banco tem de dizer “não” também.
- Erro de sintaxe no registro é sinal.

## xss-e-csp-em-php
- Escape conforme o lugar onde o texto entra.
- HTML de terceiros: limpador, não `strip_tags`.
- CSP: só roda script com o número do dia.
- Comece em modo de relatório.
- Sem `onclick` nem script solto na página.

## csrf-em-php
- O navegador manda o cookie sozinho.
- A sua página leva uma ficha secreta.
- Compare com `hash_equals`.
- `SameSite=Lax` ajuda muito.
- GET nunca muda nada.

## proteger-sessao-e-cookies-em-php
- Entrou na conta? Número novo.
- Cookie: `Secure`, `HttpOnly`, `SameSite`.
- Recuse números que você não criou.
- Dois prazos: parado e total.
- Trocar a senha derruba as outras sessões.

## inclusao-de-arquivos-e-caminhos-em-php
- Nunca `include` com texto de fora.
- Use uma lista: nome → arquivo.
- Melhor ainda: número → banco → arquivo.
- `realpath`, e confira se está dentro da pasta.
- Compare com a barra no fim.

## desserializacao-insegura-em-php
- `unserialize` cria objetos.
- Alguns métodos rodam sozinhos: `__destruct`, `__wakeup`.
- Texto de fora? JSON.
- Tem de usar? `allowed_classes: false`.
- Guardou fora? Assine.

## upload-sem-surpresas-em-php
- `$_FILES['foto']['type']` é palavra de quem enviou.
- Olhe o conteúdo, com `finfo`.
- Imagem: refaça e guarde a sua cópia.
- Nome seu, sorteado.
- Fora da pasta pública, sem executar.

## login-do-zero-em-php
- Uma só mensagem: “e-mail ou senha não conferem”.
- O mesmo tempo para e-mail que não existe.
- Limite de tentativas por conta e por endereço.
- Número de sessão novo ao entrar.
- Link de recuperação: sorteado, curto e de uso único.

## jwt-em-php
- Três partes: cabeçalho, dados, assinatura.
- Os dados são legíveis por qualquer um.
- Confira assinatura, prazo, emissor e destino.
- Não dá para cancelar: prazo curto.
- Site comum? Prefira a sessão.

## oauth-2-e-openid-connect-em-php
- OAuth 2: permissão. OpenID Connect: identidade.
- A pessoa digita a senha só no Google.
- `state`: a volta é minha.
- PKCE: o código só serve para mim.
- Confira a ficha: emissor, destino, `nonce`.

## passkeys-em-php
- O aparelho cria duas chaves.
- A pública fica com você; a privada não sai de lá.
- Cada entrada é um desafio novo, assinado.
- A chave só responde ao seu endereço.
- Tenha sempre um segundo caminho.

## criptografia-com-libsodium-em-php
- Vai precisar ler de volta? Criptografe.
- Só conferir? É hash, não criptografia.
- Chave: 32 bytes sorteados, fora do código.
- Um nonce novo a cada vez.
- Mexeram no texto? Ele não abre.

## endurecer-o-php-ini
- Comece do `php.ini-production`.
- Erro no registro, nunca na tela.
- Esconda a versão.
- Limites baixos, e altos só onde precisa.
- Confira com um programa, não com os olhos.

## permissoes-de-arquivos-em-php
- O código pertence a quem publica.
- O PHP só lê o código.
- O PHP só escreve em `storage` e `cache`.
- O `.env` ninguém mais lê: `640`.
- `777` nunca.

## esconder-o-que-nao-precisa-aparecer-em-php
- A raiz do site é `public/`, e só ela.
- Dentro dela, um único `.php`.
- Nada de `.sql`, `.zip`, `.bak`.
- Painéis de depuração: só em casa.
- Pergunte ao próprio site, de fora.

## o-que-e-o-laravel
- Framework: ele chama o seu código.
- Traz rotas, telas, banco, login, filas.
- Uma versão grande por ano.
- Aprenda PHP antes: Laravel é PHP.
- Convenções economizam decisões.

## criar-um-projeto-laravel
- `composer create-project laravel/laravel loja`.
- Ou `laravel new loja`, que faz perguntas.
- `php artisan serve` e abra a porta 8000.
- O banco inicial é SQLite: um arquivo.
- `.env` não vai para o Git.

## estrutura-de-pastas-do-laravel
- `routes/`: os endereços.
- `app/`: o seu código.
- `resources/views/`: as telas.
- `database/`: tabelas e dados de teste.
- `public/`: a única pasta com endereço.

## ciclo-da-requisicao-no-laravel
- Tudo entra por `public/index.php`.
- `bootstrap/app.php` monta a aplicação.
- Os provedores ligam as peças.
- Middleware, rota, controlador.
- E tudo é jogado fora no fim.

## artisan
- `php artisan list` mostra tudo.
- `make:` cria arquivos no lugar certo.
- `tinker` abre uma conversa com a aplicação.
- `route:list` mostra os endereços.
- Escreva os seus: `make:command`.

## rotas-no-laravel
- `Route::get('/flores', ...)`.
- Parâmetro: `/flores/{flor}`.
- Dê nome: `route('flores.ver', $flor)`.
- O modelo no parâmetro já vem do banco.
- `route:list` mostra o que existe.

## controladores-no-laravel
- Um controlador por assunto.
- `Route::resource` cria sete rotas.
- As dependências chegam sozinhas.
- Magro: lê, chama, responde.
- Uma ação só? `__invoke`.

## middleware-no-laravel
- Roda antes e depois da rota.
- `$next($request)` passa adiante.
- Não chamou o `$next`? Para ali.
- `auth`, `throttle`, `verified` já vêm.
- Registre em `bootstrap/app.php`.

## blade
- `{{ $nome }}` mostra, já escapado.
- `{!! $html !!}` não escapa. Cuidado.
- `@if`, `@foreach`, `@forelse`.
- `@csrf` em todo formulário.
- A tela só mostra. Não busca nem calcula.

## componentes-do-blade
- Um arquivo em `resources/views/components`.
- Usa-se com `<x-nome>`.
- `@props` diz o que ele recebe.
- `$slot` é o que vai no meio.
- O molde do site também é componente.

## form-requests-no-laravel
- `make:request` cria a classe.
- `authorize()` diz quem pode.
- `rules()` diz como deve vir.
- Errou? Volta ao formulário, sozinho.
- Use só o `validated()`.

## autenticacao-pronta-no-laravel
- `laravel new` oferece os kits.
- Kits: React, Vue, Svelte e Livewire.
- Por baixo: Fortify.
- `Auth::attempt()` confere e abre a sessão.
- `auth` protege a rota.

## container-de-servicos
- Você pede pelo tipo.
- Classe comum: ele monta sozinho.
- Interface: diga qual classe usar.
- `bind`: uma nova a cada vez. `singleton`: a mesma.
- No teste, troque a peça.

## provedores-de-servico-no-laravel
- `register`: só anota como criar.
- `boot`: todos já existem, pode usar.
- Lista em `bootstrap/providers.php`.
- `AppServiceProvider` basta por muito tempo.
- Roda em todo pedido: seja leve.

## facades-no-laravel
- `Cache::get()` não é estático.
- Ele acha o objeto no contêiner e repassa.
- Bom em rotas, comandos e telas.
- Em regra de negócio, peça no construtor.
- Nos testes: `Mail::fake()`.

## configuracao-e-ambiente-no-laravel
- `.env`: o que muda entre máquinas.
- Pasta `config`: lê o `.env`, dá nome e padrão.
- No código: `config('...')`, nunca `env()`.
- Produção: `config:cache`.
- `APP_DEBUG=false` na rua.

## migracoes-seeders-e-factories-no-laravel
- Migração: a forma das tabelas.
- Seeder: dados que precisam existir.
- Factory: dados inventados, aos montes.
- `migrate:fresh --seed` recomeça do zero, em casa.
- Migração já publicada não se edita.

## eloquent-e-active-record
- `Flor::find(3)` devolve um objeto.
- `$flor->save()` grava só o que mudou.
- `create()` precisa do `Fillable`.
- `findOrFail` responde 404 sozinho.
- Diga o nome da tabela em português.

## relacionamentos-no-eloquent
- Quem tem a coluna `_id` usa `belongsTo`.
- O outro lado usa `hasMany`.
- Muitos com muitos: tabela do meio.
- `$p->itens` traz; `$p->itens()` monta consulta.
- Chave estrangeira no banco, sempre.

## carregamento-antecipado-no-eloquent
- Relação dentro de laço: desconfie.
- `with('cliente')` traz tudo em duas idas.
- Peça só as colunas que usa.
- `withCount` conta sem trazer.
- Em casa, proíba o carregamento preguiçoso.

## escopos-casts-e-acessores-no-eloquent
- Escopo: um filtro com nome.
- Cast: o tipo certo ao ler e ao gravar.
- Acessor: um campo calculado.
- `status` vira um enum, `entrega_em` vira data.
- Escopo global: cuidado, ele se esconde.

## colecoes-do-laravel
- `collect($lista)`, ou o resultado do Eloquent.
- Cada método devolve outra coleção.
- `map`, `filter`, `groupBy`, `sum`, `pluck`.
- Dá para fazer no banco? Faça no banco.
- Muita coisa? `lazy()`.

## consultas-avancadas-no-laravel
- `when()` para o filtro que pode não vir.
- Subconsulta em vez de laço.
- `upsert` grava centenas de uma vez.
- `toRawSql()` mostra o que vai sair.
- SQL direto não é derrota.

## transacoes-no-laravel
- `DB::transaction(fn)`: deu erro, desfaz.
- Exceção engolida lá dentro confirma.
- Estoque: baixe com condição.
- `lockForUpdate` segura a linha.
- E-mail e fila só depois de confirmar.

## observadores-e-eventos-de-modelo
- `creating` antes, `created` depois.
- `#[ObservedBy(...)]` no modelo.
- Bom para: identificador, histórico, limpar cache.
- Mudança em massa não dispara.
- Regra do negócio não mora aqui.

## exclusao-logica-no-laravel
- `use SoftDeletes` e a coluna `deleted_at`.
- As consultas escondem os apagados.
- `withTrashed()` mostra; `restore()` devolve.
- Índice único não sabe disso.
- Pedido de exclusão da LGPD: apague de verdade.

## paginacao-no-laravel
- `paginate(20)`: números e total.
- `simplePaginate(20)`: só anterior e próxima.
- `cursorPaginate(20)`: rápida sempre.
- A ordem tem de ser única.
- `withQueryString()` mantém os filtros.

## busca-com-scout
- `Searchable` no modelo.
- `Flor::search('roza')->get()`.
- Motores: banco, Meilisearch, Typesense, Algolia.
- O índice é uma cópia. Ela pode atrasar.
- Comece pelo banco.

## api-com-recursos-no-laravel
- `install:api` cria o `routes/api.php`.
- `Route::apiResource` faz as cinco rotas.
- O recurso decide o que sai.
- `whenLoaded` evita consulta escondida.
- Nunca devolva o modelo puro.

## sanctum-e-passport
- Sanctum: tokens simples e site com JavaScript.
- Passport: um servidor OAuth 2 completo.
- Na dúvida, Sanctum.
- O token aparece uma vez.
- Habilidades limitam o que ele pode.

## limite-de-requisicoes-no-laravel
- `throttle:60,1`: 60 por minuto.
- Conte por usuário, e não só por IP.
- 429 com `Retry-After`.
- Limite mais duro no que é caro.
- Vários servidores: contador no Redis.

## versionar-e-documentar-api-em-php
- Acrescentar campo não quebra ninguém.
- Tirar ou renomear quebra.
- `/api/v1` só quando for preciso o v2.
- Documentação gerada do código.
- Avise e dê prazo antes de desligar.

## idempotencia-em-api-php
- Repetir tem de dar no mesmo.
- O cliente manda uma chave única.
- Você guarda a chave e a resposta.
- Índice único resolve a corrida.
- Mesma chave com outro conteúdo: 422.

## filas-no-laravel
- Demora ou pode falhar? Vai para a fila.
- `dispatch()` põe; `queue:work` tira.
- `#[Tries]`, `#[Backoff]`, `#[Timeout]`.
- O job pode rodar duas vezes. Prepare-se.
- Depois de publicar: `queue:restart`.

## horizon
- Só para filas no Redis.
- Um comando só: `php artisan horizon`.
- Trabalhadores mudam de fila conforme a espera.
- Painel em `/horizon`. Proteja.
- Depois de publicar: `horizon:terminate`.

## tarefas-agendadas-no-laravel
- Uma linha no `cron`, para sempre.
- A agenda mora em `routes/console.php`.
- `withoutOverlapping`: não atropele.
- `onOneServer`: só um executa.
- Diga o fuso. E avise quando falhar.

## eventos-e-ouvintes-no-laravel
- Evento: um fato, no passado.
- Ouvinte: uma reação.
- O Laravel os liga pelo tipo do parâmetro.
- `ShouldQueue`: o ouvinte vai para a fila.
- O essencial não vira evento.

## notificacoes-e-emails-no-laravel
- Mailable: um e-mail.
- Notificação: um aviso por vários caminhos.
- Sempre pela fila.
- Em casa, nada sai: `log` ou Mailpit.
- SPF, DKIM e DMARC, ou vai para o spam.

## cache-no-laravel
- `Cache::remember('chave', 600, fn)`.
- `flexible`: serve o velho e renova por trás.
- `Cache::lock`: um de cada vez.
- Esquecer na hora certa é o difícil.
- Primeiro, conserte a consulta.

## armazenamento-de-arquivos-no-laravel
- `Storage::disk('...')` esconde onde fica.
- Público e particular em discos diferentes.
- `store()` inventa o nome. Deixe.
- Endereço com prazo para o que é particular.
- Mais de um servidor? Nuvem.

## livewire
- Uma classe e uma tela, juntas.
- `wire:click` chama um método em PHP.
- `wire:model` liga um campo a uma propriedade.
- Cada interação é uma ida ao servidor.
- Propriedade pública pode ser mudada por fora.

## inertia-com-react-ou-vue
- O controlador devolve uma página e dados.
- A tela é um componente React, Vue ou Svelte.
- Sem API e sem rotas em dobro.
- A primeira visita é HTML; as outras, JSON.
- O que você manda, a pessoa vê.

## tempo-real-com-reverb
- A conexão fica aberta.
- Evento com `ShouldBroadcast`.
- Canal público, privado ou de presença.
- `routes/channels.php` diz quem entra.
- Mande um aviso, e não os dados todos.

## paineis-com-filament
- Cadastros completos em poucas linhas.
- Um recurso por modelo: lista e formulário.
- Respeita as policies do Laravel.
- Feito em Livewire e Tailwind.
- Painel de dentro, e não a loja.

## autorizacao-com-gates-e-policies-no-laravel
- Autenticação: quem é. Autorização: o que pode.
- Policy: as regras de um modelo.
- Gate: uma regra solta.
- Confira no servidor, sempre.
- Busque pelos pedidos da pessoa.

## testar-no-laravel
- `Feature`: a rota inteira. `Unit`: uma classe.
- `RefreshDatabase` limpa a cada teste.
- `Http::fake`, `Mail::fake`, `Queue::fake`.
- `preventStrayRequests`: nada sai.
- Teste o que a pessoa vê.

## telescope-pulse-e-depuracao
- `dump` e `dd` para olhar rápido.
- Pail: o registro ao vivo.
- Telescope: tudo de uma requisição, em casa.
- Pulse: totais, na produção.
- Nenhum deles aberto ao público.

## laravel-octane
- Normal: monta e desmonta a cada visita.
- Octane: monta uma vez, em memória.
- FrankenPHP, RoadRunner ou Swoole.
- Estado que sobra é o grande perigo.
- Página lenta por consulta continua lenta.

## sistema-de-chamados-em-laravel
- Um estado por vez, com regras de passagem.
- Cada cliente vê só os seus.
- Responder avisa a outra parte, pela fila.
- Uma tarefa vigia os prazos.
- Os testes contam a história.

## o-que-e-o-symfony
- Dezenas de componentes independentes.
- Juntos, formam o framework.
- O Laravel usa vários deles.
- Tudo é escrito, quase nada é mágico.
- Versão nova a cada seis meses; LTS a cada dois anos.

## criar-um-projeto-symfony
- `composer create-project symfony/skeleton`.
- Com `webapp`, vem o completo.
- Flex: instala o pacote e a configuração.
- `config/`, `src/`, `templates/`, `public/`.
- `.env` vai para o Git. Segredo, não.

## rotas-e-controllers-no-symfony
- `#[Route]` em cima do método.
- O método devolve uma `Response`.
- O tipo do parâmetro diz o que você quer.
- `#[MapRequestPayload]` converte e valida.
- `debug:router` mostra tudo.

## injecao-de-dependencia-no-symfony
- Peça pelo tipo, no construtor.
- Tudo em `src/` já é serviço.
- Interface com uma classe só: automático.
- Duas classes? Diga qual, com um atributo.
- O contêiner é compilado: erro aparece antes.

## twig
- Dois sinais: `{{ mostra }}` e `{% faz %}`.
- Tudo sai escapado.
- `extends` e `block` para o esqueleto.
- Filtros: `{{ nome|upper }}`.
- Não dá para escrever PHP. É de propósito.

## formularios-e-validacao-no-symfony
- As regras ficam no objeto.
- O `FormType` diz quais campos existem.
- `handleRequest`, `isSubmitted`, `isValid`.
- CSRF já vem ligado.
- Preencha um DTO, e não a entidade.

## doctrine-no-symfony
- `make:entity` escreve a classe.
- `make:migration` compara classe e banco.
- Consultas moram no repositório.
- `Flor $flor` no método já vem do banco.
- `persist` só para o que é novo.

## seguranca-no-symfony
- Firewall: como se entra em cada área.
- Provider: de onde vêm as pessoas.
- Papel: `ROLE_GERENTE`, uma regra larga.
- Voter: a regra sobre este pedido.
- `#[IsGranted]` em cima do método.

## messenger-no-symfony
- Mensagem: uma classe só com dados.
- Handler: quem faz.
- O “transport” diz por onde ela viaja.
- `messenger:consume` é o trabalhador.
- Na mensagem, vai o número, e não a entidade.

## console-no-symfony
- Uma classe com `#[AsCommand]`.
- Parâmetros do método viram argumentos.
- `SymfonyStyle` deixa bonito.
- Devolva 0 se deu certo.
- `--ensaio` antes de mexer.

## eventos-no-symfony
- `#[AsEventListener]` em cima do método.
- `kernel.request`, `kernel.exception`, `kernel.response`.
- Os seus eventos são classes comuns.
- `priority` decide a ordem.
- Tudo acontece na hora, e não em fila.

## api-platform
- `#[ApiResource]` cria as rotas.
- Documentação OpenAPI pronta em `/api`.
- Provider traz; processor grava.
- Um DTO na porta, e não a entidade.
- Só as operações que você quer.

## componentes-do-symfony-avulsos
- Cada um é um pacote separado.
- `finder`, `process`, `string`, `lock`, `console`…
- Nenhum exige o framework.
- Antes de escrever o seu, procure ali.
- Uma peça por necessidade. Não leve a caixa.

## laravel-ou-symfony
- Laravel: anda rápido, muito já decidido.
- Symfony: explícito, configurável, constante.
- Active Record contra Data Mapper.
- O time e as vagas pesam mais que tudo.
- A sua regra não deveria saber qual é.

## nomes-funcoes-e-classes-pequenas-em-php
- O nome diz para que serve.
- Uma função, uma coisa.
- Saia cedo: menos `if` dentro de `if`.
- Número solto ganha um nome.
- Comentário explica o porquê.

## coesao-e-acoplamento-em-php
- Coesão: as partes de uma classe têm a ver entre si?
- Acoplamento: quanto uma sabe da outra?
- Queremos alta coesão, baixo acoplamento.
- Cuidado com `$a->b()->c()->d()`.
- Zero acoplamento não existe.

## dry-kiss-e-yagni-em-php
- DRY: uma regra, um lugar.
- Código parecido não é regra repetida.
- KISS: o mais simples que resolve.
- YAGNI: ainda não precisa.
- Na dúvida, espere a terceira vez.

## refatorar-com-seguranca-em-php
- Por fora, nada muda.
- Sem teste? Fotografe o comportamento antes.
- Um passo pequeno, testes, commit.
- Refatorar ou acrescentar. Nunca os dois juntos.
- Deixe as ferramentas trabalharem.

## maus-cheiros-em-php
- Cheiro não é defeito: é um aviso.
- Classe de mil linhas.
- Array com chaves mágicas.
- `if` pelo tipo, em vários lugares.
- Comece pelo arquivo que mais muda.

## responsabilidade-unica-em-php
- Um motivo para mudar, e não “uma função”.
- Pergunte: quem pede a mudança?
- Contador, estoquista e cliente são três.
- O `e` no nome entrega.
- Dividir demais também atrapalha.

## aberto-e-fechado-em-php
- Novidade entra em arquivo novo.
- O que já foi testado não se abre.
- Uma interface no ponto que varia.
- Um `match` completo também serve.
- Só onde já variou.

## substituicao-de-liskov-em-php
- O filho cumpre tudo que o pai prometeu.
- Não pede mais, não entrega menos.
- `throw new NaoSuportado` é o sinal.
- `if ($x instanceof Filho)` é outro.
- O mesmo teste roda em todos.

## segregacao-de-interfaces-em-php
- Interface pequena, um papel.
- Quem usa decide o que ela tem.
- Uma classe pode cumprir várias.
- `A&B` pede os dois papéis.
- Nome de papel: `BuscaFlores`.

## inversao-de-dependencia-em-php
- Injetar: receber de fora.
- Inverter: a regra é dona da interface.
- `new` de um serviço no meio da regra: grude.
- Quem monta tudo fica em um lugar só.
- Sem contêiner também funciona.

## factory-e-builder-em-php
- Construtor com nome: `Dinheiro::emReais('5,50')`.
- Fábrica: escolhe qual classe criar.
- Builder: monta aos poucos.
- Parâmetros nomeados dispensam muito builder.
- Nos testes, o builder brilha.

## singleton-em-php
- `X::getInstance()` de qualquer lugar.
- É um global com roupa de classe.
- A dependência fica escondida.
- Um teste suja o outro.
- “Uma só” quem decide é quem monta.

## strategy-em-php
- Mesma pergunta, respostas diferentes.
- Uma interface com um método.
- Quem usa não sabe qual recebeu.
- Em PHP, uma closure já serve.
- Alguém ainda precisa escolher.

## decorator-em-php
- Mesma interface, por fora e por dentro.
- Recebe o outro no construtor.
- Faz algo antes ou depois.
- Empilham-se em qualquer ordem.
- A ordem muda o resultado.

## adapter-e-facade-em-php
- Adapter: traduz para a sua interface.
- Facade: uma porta simples para algo complicado.
- O nome do fornecedor só aparece lá dentro.
- Traduza os erros também.
- A Facade do Laravel é outra coisa.

## observer-em-php
- Quem avisa não conhece quem ouve.
- O aviso é um objeto, no passado.
- Ouvinte novo não abre o código antigo.
- Um que falha não deve derrubar os outros.
- PSR-14 é o contrato comum.

## repository-em-php
- Parece uma coleção na memória.
- Métodos com nome de pergunta.
- Devolve objetos seus, e não linhas.
- Uma versão em memória para os testes.
- Repositório genérico é um banco com outro nome.

## pipeline-e-middleware-em-php
- Pipeline: a saída de uma é a entrada da outra.
- O `|>` do PHP 8.5 faz isso com funções.
- Middleware: cada um chama o próximo.
- E pode não chamar, e responder ali.
- PSR-15 é o contrato comum.

## specification-em-php
- Uma pergunta de sim ou não.
- A classe tem o nome da regra.
- Combina com `e`, `ou`, `não`.
- Dá para dizer por que não.
- Uma regra só? Um método basta.

## action-e-service-em-php
- Controlador: traduz a web, e só.
- Action: uma classe, uma ação, um verbo.
- Service: um grupo de operações parecidas.
- Regra de um objeto fica no objeto.
- A mesma ação serve à web, à fila e ao terminal.

## separar-regras-de-detalhes-em-php
- Regra: existiria mesmo sem computador.
- Detalhe: como o computador a cumpre.
- Misturados, um muda e quebra o outro.
- Separados, a regra se testa sozinha.
- Separar custa. Vale quando há regras.

## regra-da-dependencia-em-php
- As dependências apontam para dentro.
- Dentro: as regras. Fora: banco, web, framework.
- Quem está dentro não cita quem está fora.
- Precisa de algo de fora? Peça por uma interface.
- Confira lendo as linhas `use`.

## do-mvc-a-arquitetura-limpa-em-php
- MVC separa tela de dados.
- Ele não diz onde fica a regra.
- Controller gordo, depois model gordo.
- Service ajuda, mas ainda cita o banco.
- A interface é o passo que vira a seta.

## limpa-hexagonal-e-cebola-em-php
- As três: regras no meio, setas para dentro.
- Hexagonal (2005): dentro, fora e as portas.
- Cebola (2008): camadas em volta do domínio.
- Limpa (2012): junta as duas, e dá nomes.
- Escolha um vocabulário e fique nele.

## quando-a-arquitetura-limpa-nao-compensa-em-php
- Sem regras, não há o que proteger.
- Cadastro puro: use o framework como ele quer.
- O custo é em arquivos e em tradução.
- Dá para aplicar em uma parte só.
- O sinal: a regra dói para testar ou se repete.

## dominio-puro-em-php
- Entidade: tem identidade, e muda com o tempo.
- Nasce válida, ou não nasce.
- Ações com nome, em vez de `set`.
- Não sabe se salvar.
- Só getters e setters: modelo anêmico.

## objetos-de-valor-no-dominio-em-php
- Importa o conteúdo, e não quem é.
- Imutável: mudar é criar outro.
- A validação mora no construtor.
- Dá nome ao que era `int` e `string`.
- No banco, continua sendo uma coluna.

## casos-de-uso-em-php
- Uma classe por intenção de alguém.
- Ele coordena. Quem decide é o domínio.
- Só conhece interfaces e o domínio.
- Não sabe se veio da web ou do terminal.
- A pasta vira o índice do sistema.

## dtos-de-entrada-e-saida-em-php
- DTO: uma classe só com dados.
- Entrada diz o que o caso de uso precisa.
- Saída diz o que a borda pode mostrar.
- Array não tem nome nem tipo.
- Devolver a entidade abre a porta para mudá-la.

## portas-em-php
- Porta: o que o caso de uso precisa.
- Escrita na língua da loja.
- Mora do lado de quem pede.
- Pequena: só o que é usado.
- Nada de fora nos tipos do contrato.

## adaptadores-de-entrada-em-php
- Traduz o pedido de fora para o DTO.
- Chama um caso de uso.
- Traduz a resposta e os erros de volta.
- Nenhuma regra da loja aqui.
- Web, fila e terminal: o mesmo miolo.

## adaptadores-de-saida-em-php
- Implementa uma porta da aplicação.
- Fala SQL, HTTP, SMTP. Só ele.
- Traduz os erros de fora.
- Pode haver vários para a mesma porta.
- Um arquivo só decide qual usar.

## mapear-entre-camadas-em-php
- Cada lado tem o seu formato.
- Mapear é copiar de um para o outro.
- Fica do lado de fora.
- À mão é claro, e o PHPStan confere.
- Um campo esquecido é o erro clássico: teste ida e volta.

## erros-entre-camadas-em-php
- Recusa: a loja disse não. Mostre o motivo.
- Não achei: o que se pediu não existe.
- Defeito: algo quebrou. Registre, e peça desculpas.
- O domínio nunca fala em 404.
- A tradução fica em um lugar, na borda.

## transacoes-no-caso-de-uso-em-php
- Um caso de uso, uma transação.
- O repositório não sabe onde ela termina.
- O caso de uso pede “tudo ou nada” por uma porta.
- E-mail, HTTP e fila ficam fora.
- Curta: ela segura linhas do banco.

## validar-na-entrada-em-php
- Na borda: formato. É uma data? Tem arroba?
- No domínio: regra. A loja aceita essa data?
- A borda junta todos os erros de uma vez.
- O domínio para no primeiro, e nunca confia.
- O banco é a última cerca.

## organizar-por-camada-ou-por-assunto-em-php
- Por camada: tudo do mesmo tipo junto.
- Por assunto: tudo do mesmo tema junto.
- Prefira assunto por fora, camada por dentro.
- O namespace repete a pasta. Sempre.
- Pasta `Shared` pequena, ou vira depósito.

## arquitetura-limpa-com-php-puro
- Nada escondido: cada `new` está à vista.
- `montar.php` cria as peças.
- `index.php` recebe, encontra a rota e responde.
- O miolo é o mesmo dos frameworks.
- Serve para aprender. Em produção, use um framework.

## arquitetura-limpa-no-laravel
- `app/` é do Laravel, `src/` é da loja.
- Um provedor liga cada porta ao adaptador.
- O Form Request cuida do formato.
- `bootstrap/app.php` traduz os erros.
- Só onde há regra. O resto, do jeito do Laravel.

## arquitetura-limpa-no-symfony
- O contêiner acha a única classe de cada porta.
- Duas classes para a mesma porta: escolha com um alias.
- O domínio não é serviço: fica de fora.
- `#[MapRequestPayload]` lê e valida a entrada.
- Um ouvinte traduz as exceções.

## eloquent-atras-de-um-repositorio
- O modelo Eloquent representa a linha.
- A entidade representa o pedido.
- O repositório traduz um no outro.
- O modelo nunca sai de `Infra`.
- Custa: some boa parte da mágica.

## proteger-camadas-com-deptrac
- Lê o código, sem executar.
- Você declara as camadas e quem pode citar quem.
- Uma violação faz o comando falhar.
- Rode na integração contínua.
- Projeto antigo: congele as dívidas e proíba as novas.

## testar-casos-de-uso-em-php
- Troque as portas por versões em memória.
- O relógio é parado na hora que você quiser.
- Confira o resultado, e não quais métodos foram chamados.
- O nome do teste é a regra, em português.
- Milhares por segundo: rode a cada mudança.

## testar-adaptadores-em-php
- O adaptador é tradução: teste com o outro lado de verdade.
- Um contrato, várias implementações.
- Se todas passam, uma pode substituir a outra.
- Poucos testes, e lentos. Tudo bem.
- Serviço de fora: respostas gravadas.

## trocar-o-banco-em-php
- No código: uma linha de configuração, ou um adaptador.
- Nos dados: copiar, conferir, virar a chave.
- O teste de contrato diz se o novo serve.
- As surpresas são de tipo, ordem e concorrência.
- Guarde o caminho de volta.

## migrar-para-arquitetura-limpa-em-php
- Nunca reescreva tudo.
- Escolha uma ação, a que mais dói.
- Primeiro a foto, depois a mudança.
- Cinco passos, cada um vai para produção.
- O velho e o novo convivem por meses.

## exageros-da-arquitetura-limpa-em-php
- Interface com uma só implementação, para uma conta pura.
- Caso de uso que só chama o repositório.
- Quatro classes iguais para a mesma coisa.
- Pastas e sufixos por obrigação.
- Apagar camada também é refatorar.

## pratica-pedidos-com-arquitetura-limpa-em-php
- Comece pela regra, em português.
- Teste, domínio, caso de uso, nessa ordem.
- O banco e a web vêm por último.
- Conte os arquivos que mudaram, e por quê.
- Tente sozinho antes de ler a solução.

## linguagem-ubiqua-em-php
- As mesmas palavras na conversa e no código.
- Traduzir de cabeça é onde o erro entra.
- Verbos do negócio, em vez de criar e atualizar.
- Um glossário curto, junto do código.
- Palavra com dois sentidos: há dois assuntos.

## contextos-delimitados-em-php
- Dentro da fronteira, cada palavra tem um sentido.
- Cada contexto tem o seu modelo, mesmo que repita nomes.
- Uma classe para todos cresce até ninguém entender.
- Entre contextos, passe identidade e dados simples.
- Fronteira de modelo não é, por si, fronteira de servidor.

## agregados-e-invariantes-em-php
- Invariante: regra que vale o tempo todo.
- Agregado: o que precisa estar certo junto.
- Só se entra pela raiz.
- Pequeno: um agregado por transação.
- Dois ao mesmo tempo: confira a versão.

## eventos-de-dominio-em-php
- Um fato do negócio, no passado.
- A entidade anota. Quem publica é a borda.
- Publique depois do commit.
- Dados simples e a hora em que ocorreu.
- Dentro do contexto é um. Para fora, outro.

## servicos-de-dominio-em-php
- Regra que não cabe em um objeto só.
- Sem estado: recebe, calcula, devolve.
- Só conhece o domínio.
- Nome do negócio, e não “Manager”.
- Primeiro tente pôr na entidade.

## camada-anticorrupcao-em-php
- O modelo dos outros fica do lado de fora.
- Traduz nomes, tipos e ideias.
- Dado estranho para na fronteira, com motivo.
- Só ela muda se o outro mudar.
- Guarde o original que não entendeu.

## monolito-modular-em-php
- Um deploy, um banco, módulos com fronteira.
- Cada módulo expõe uma fachada pequena.
- O resto é interno, e uma ferramenta vigia.
- Um não lê a tabela do outro.
- Dá quase tudo dos microsserviços, sem a rede.

## cqrs-em-php
- Escrita: regras, entidades, transação.
- Leitura: SQL direto, linhas prontas para a tela.
- No começo, o banco é o mesmo.
- Tabela de leitura: pronta, e um pouco atrasada.
- Não aplique ao sistema inteiro.

## event-sourcing-em-php
- O banco guarda fatos, e só acrescenta.
- O estado é a soma dos fatos.
- Responde “como estava na terça?”.
- Fato gravado não se corrige: anula-se com outro.
- Caro. Use em uma parte, com motivo.

## saga-em-php
- Entre sistemas não há `rollback`.
- Cada passo tem uma compensação.
- Falhou? Desfaça os feitos, de trás para a frente.
- Anote cada passo: o programa pode cair no meio.
- Desfazer também falha, e precisa repetir.

## quando-ir-para-microsservicos-em-php
- O ganho principal é times independentes.
- O custo é a rede: demora, falha, repete.
- Cada um com o seu banco, ou não são separados.
- Separe um módulo que já é separado por dentro.
- A maioria dos sistemas PHP não precisa.

## consumir-apis-em-php
- Use um cliente pronto, em vez de `curl` à mão.
- Sempre defina tempo limite.
- 404 e 500 também são respostas: trate.
- Várias perguntas? Faça ao mesmo tempo.
- Tudo atrás de uma classe sua.

## tempo-limite-e-disjuntor-em-php
- Tempo limite: a primeira, e obrigatória.
- Nova tentativa: só para falha passageira.
- Espere cada vez mais, com um pouco de sorteio.
- Só repita o que pode ser repetido.
- Disjuntor: parou de atender? Pare de ligar.

## rabbitmq-com-php
- `php-amqplib` é PHP puro, sem extensão.
- Confirmação: o RabbitMQ diz que guardou.
- Recibo, ou `ack`: você diz que terminou.
- Sem recibo, a mensagem volta.
- Falhou demais? Vai para a fila de erros.

## kafka-com-php
- O Kafka guarda. Ler não apaga.
- Cada grupo tem o seu marcador de página.
- A chave mantém a ordem de cada pedido.
- Grave o marcador depois de processar.
- Precisa da extensão `rdkafka`.

## outbox-em-php
- Banco e fila não têm transação em comum.
- Grave o recado no banco, junto com o pedido.
- Um processo à parte lê e publica.
- O recado sai pelo menos uma vez.
- Quem recebe precisa aguentar o repetido.

## receber-webhooks-em-php
- O endereço é público: qualquer um pode chamar.
- Confira a assinatura sobre o corpo cru.
- Recuse avisos velhos.
- O mesmo aviso chega mais de uma vez.
- Guarde, responda 2xx, e trabalhe depois.

## graphql-com-php
- O cliente escolhe os campos.
- O esquema é o contrato.
- Resolvedor: a função que busca um campo.
- Junte as buscas, ou serão centenas de consultas.
- Limite profundidade e custo antes de publicar.

## grpc-com-php
- O contrato é um arquivo `.proto`.
- As classes são geradas, e não escritas.
- Vai em binário, sobre HTTP/2.
- PHP como cliente: extensão `grpc`.
- PHP como servidor: precisa do RoadRunner.

## do-codigo-ao-opcode-em-php
- O PHP não executa o texto que você escreve.
- Texto, pedaços, árvore, instruções: nessa ordem.
- Opcode é uma instrução pequena da máquina virtual.
- Erro de sintaxe impede o arquivo inteiro de rodar.
- Por padrão, o trabalho se repete a cada execução.

## opcache-em-php
- Guarda os opcodes na memória compartilhada.
- A segunda visita pula a leitura e a tradução.
- Em produção, sempre ligado.
- Sem conferir a data, o arquivo novo não aparece sozinho.
- Ele guarda o programa, e não as respostas.

## jit-do-php
- Transforma opcodes quentes em código do processador.
- Vem desligado; liga com uma opção.
- Brilha em conta pesada e laço longo.
- Página que espera o banco quase não muda.
- Só ligue depois de medir com o seu site.

## copy-on-write-e-referencias-em-php
- Copiar um array não duplica nada na hora.
- A cópia de verdade acontece na primeira escrita.
- Cada valor sabe quantos olham para ele.
- Chegou a zero, a memória é devolvida.
- Objetos em círculo precisam do coletor.

## ponteiros-fracos-em-php
- Apontar para um objeto costuma mantê-lo vivo.
- A referência fraca olha, sem segurar.
- WeakMap: uma anotação por objeto, que some com ele.
- Útil em processos que ficam ligados.
- Em uma página comum, raramente faz falta.

## objetos-preguicosos-em-php
- O objeto existe, e a montagem espera.
- Tocar em uma propriedade dispara a montagem.
- Ghost: o próprio objeto se completa.
- Proxy: um representante chama o de verdade.
- Quem usa são os frameworks; você raramente escreve.

## php-fpm-por-dentro
- Um mestre comanda vários trabalhadores.
- Cada trabalhador atende uma visita por vez.
- Todos ocupados? A próxima visita espera na fila.
- Quantos cabem depende da memória, e não da vontade.
- Mudou a configuração: recarregue o serviço.

## nginx-com-php-fpm
- O servidor web entrega imagens e CSS sozinho.
- O que não é arquivo vai para o index.php.
- Só o index.php é executado, e nenhum outro.
- A raiz do site é a pasta public.
- 502: o PHP não respondeu. 504: demorou demais.

## frankenphp
- Um programa no lugar de dois.
- HTTPS sai sozinho, se o domínio aponta para ele.
- Modo comum: troca direta pelo FPM.
- Modo worker: o sistema carrega uma vez só.
- No worker, o que sobra de uma visita aparece na outra.

## php-de-longa-duracao
- O que fica na memória vaza para a próxima pessoa.
- Conexões morrem enquanto o processo espera.
- Memória que só cresce acaba.
- O código novo só entra quando o processo reinicia.
- Termine o que começou antes de desligar.

## generators-e-corrotinas-em-php
- `yield` pausa a função e entrega um valor.
- As variáveis de dentro continuam lá na volta.
- `send` entrega um valor para dentro da pausa.
- Várias tarefas pausáveis podem se revezar.
- Revezar não é fazer ao mesmo tempo.

## fibers-em-php
- Uma Fiber pausa sem mudar as funções do caminho.
- Quem decide quando ela volta é o seu código.
- Ela não faz nada ficar assíncrono sozinha.
- O ganho vem de esperar por várias coisas juntas.
- No dia a dia, use uma biblioteca que use Fibers.

## swoole-e-openswoole
- É uma extensão em C, instalada à parte.
- Traz o próprio servidor HTTP e WebSocket.
- Faz `sleep`, rede e banco pausarem sozinhos.
- Uma variável global é dividida entre visitas simultâneas.
- São dois projetos separados desde 2021.

## reactphp-e-amphp
- São bibliotecas, instaladas com o Composer.
- Um laço de eventos acorda quem tem novidade.
- AMPHP: `async` e `await`.
- ReactPHP: promessas, e também `async` e `await`.
- Uma chamada que bloqueia para tudo.

## processos-em-paralelo-em-php
- Um processo PHP usa um núcleo por vez.
- Processos separados não dividem variáveis.
- `proc_open` liga outro programa e lê a resposta.
- `pcntl_fork` duplica o processo atual.
- No servidor web, use uma fila.

## escrever-uma-extensao-do-php
- Extensão é código em C que o PHP carrega.
- `strlen` e `json_encode` são feitas assim.
- Um erro ali derruba o processo inteiro.
- `phpize` prepara, `make` compila.
- Quase sempre, um pacote em PHP basta.

## logs-com-monolog
- Log é o diário do sistema.
- Cada linha tem um nível de gravidade.
- O destino é configuração, e não código espalhado.
- Detalhe só interessa quando algo deu errado.
- Senha e cartão nunca vão para o log.

## logs-estruturados-em-php
- Uma linha, um objeto JSON.
- Frase fixa, dados em campos.
- O mesmo número em todas as linhas da visita.
- O número viaja para a fila e para os outros serviços.
- Um filtro cobre o que é sensível.

## metricas-em-php
- Métrica é número ao longo do tempo.
- Contador só sobe, medidor sobe e desce.
- Histograma mostra a distribuição, e não só a média.
- O PHP esquece tudo: guarde no APCu ou no Redis.
- Nunca use o número do cliente como etiqueta.

## opentelemetry-e-registros-em-php
- Um rastro é a história de uma visita.
- Cada passo é um span, com início e fim.
- Spans se encaixam uns dentro dos outros.
- Um cabeçalho leva o rastro ao próximo sistema.
- Guarde uma amostra, e não tudo.

## medir-antes-de-otimizar-em-php
- Sem medida, otimizar é palpite.
- Comece pela página inteira, e não pela linha.
- Repita muitas vezes e olhe o percentil.
- Mude uma coisa de cada vez.
- Pare quando estiver bom o bastante.

## perfis-com-xdebug-e-spx
- O perfil divide o tempo por função.
- Tempo próprio: gasto ali dentro.
- Tempo total: ali e em tudo o que ela chamou.
- Muitas chamadas pequenas também somam.
- O próprio perfilador atrasa: compare proporções.

## ajustar-o-php-fpm
- Primeiro a memória, depois o processador.
- Página que espera pede mais trabalhadores.
- Página que calcula não ganha além dos núcleos.
- O slowlog diz em que linha a visita parou.
- Limite do banco e limite do FPM andam juntos.

## ajustar-o-opcache
- Cache cheio volta a traduzir arquivos.
- Três limites: memória, arquivos e textos.
- Olhe o estado antes de aumentar.
- Desligar a conferência de datas ajuda pouco e cobra disciplina.
- Pré-carga é a última coisa a tentar.

## cache-em-php
- Quanto mais perto, mais rápido e menor.
- Todo valor guardado precisa de um prazo.
- Mudou a origem? Apague a cópia.
- Muita gente pedindo o mesmo valor vencido derruba o banco.
- Cache é o último remédio para consulta ruim.

## teste-de-carga-em-php
- Simula muitas pessoas usando ao mesmo tempo.
- Só no que é seu, e com aviso à equipe.
- Suba aos poucos até achar o limite.
- Olhe erros e percentil, e não só o total.
- O gargalo muda de lugar quando você conserta.

## erros-de-desempenho-em-php
- Quase sempre é o banco ou a rede.
- Consulta dentro de laço é o campeão.
- Trabalho demorado vai para a fila.
- Buscar tudo para usar pouco custa duas vezes.
- Trocar aspas não acelera nada.

## imagem-docker-enxuta-para-php
- Uma etapa monta, outra vai ao servidor.
- Composer, Git e testes ficam para trás.
- Dependências antes do código: o cache agradece.
- Rode com um usuário sem poderes.
- Segredo nunca entra na imagem.

## conteiner-com-nginx-e-php-fpm
- Um contêiner para cada programa.
- Eles se acham pelo nome do serviço.
- O Nginx precisa só da pasta pública.
- Verificação de saúde evita abrir cedo demais.
- A porta fica só no seu computador.

## filas-em-conteiner-php
- Mesma imagem, outro comando.
- Um processo por contêiner, sem Supervisor.
- A imagem do FPM manda parar com outro sinal.
- Dê tempo para a tarefa terminar.
- Mais trabalho? Mais cópias.

## pipeline-github-actions-php
- Rápido primeiro, demorado depois.
- Os mesmos comandos do seu computador.
- Duas versões do PHP ao mesmo tempo.
- Permissão mínima, segredo fora do arquivo.
- Vermelho bloqueia a entrada na principal.

## publicar-sem-parar-em-php
- Copiar por cima mistura duas versões.
- Monte a versão nova ao lado, e troque um atalho.
- Recarregue o PHP, sem desligar.
- Volte trocando o atalho de novo.
- O banco precisa servir às duas versões.

## migracoes-em-producao-php
- O banco precisa servir ao código velho e ao novo.
- Primeiro acrescente, depois remova.
- Uma trava parada segura todos atrás dela.
- Índice em tabela grande: sempre concorrente.
- Preencher dados é tarefa à parte, aos poucos.

## php-no-kubernetes
- Nginx e PHP-FPM no mesmo pod.
- A fila é outro Deployment, com a mesma imagem.
- Só recebe visitas quem responde à pergunta de saúde.
- A migração roda uma vez, antes da troca.
- Nada importante fica no disco do pod.

## hospedagem-para-php
- A pergunta é quem cuida do servidor.
- Hospedagem compartilhada ainda serve para site simples.
- VPS dá liberdade e deveres.
- Plataforma custa mais e poupa horas.
- Cópia de segurança é sempre sua.

## php-serverless
- O servidor existe, e não é problema seu.
- Paga-se por visita e por tempo.
- A primeira visita após uma pausa é mais lenta.
- Disco temporário, tempo limitado.
- Ótimo para trabalho em rajadas.

## atualizar-o-php-de-versao
- Uma versão sem suporte não recebe correção de segurança.
- `Deprecated` é um aviso com anos de antecedência.
- Zere os avisos antes de subir.
- Rode os testes nas duas versões.
- Suba a versão e o código em dias diferentes.

## atualizar-laravel-e-symfony
- Atualização pequena, toda semana.
- Atualização grande, com o guia oficial ao lado.
- Laravel: uma versão grande por ano.
- Symfony: chegue à última menor, sem avisos, e suba.
- Um commit para cada passo.

## sistema-php-antigo
- Ele paga as contas: respeito antes de reforma.
- Primeiro, conseguir rodar e voltar atrás.
- Fotografe o comportamento antes de mudar.
- Melhore só onde precisa mexer.
- Não prometa reescrever tudo.

## padrao-figueira-em-php
- O novo cresce em volta do antigo.
- Uma porta única decide quem atende.
- Troca-se uma página por vez.
- Deu errado? A rota volta em segundos.
- Só termina quando o antigo é apagado.

## wordpress-para-quem-programa
- Nunca altere os arquivos do próprio WordPress.
- Ação: faça algo neste momento.
- Filtro: receba um valor e devolva outro.
- Tema cuida da aparência, plugin cuida do que faz.
- Plugin velho é a porta de entrada mais comum.

## plugin-de-wordpress
- Um arquivo com um comentário no topo já é plugin.
- Prefixo ou namespace em tudo.
- Um tipo de conteúdo próprio por assunto.
- Permissão, nonce, limpeza: nessa ordem.
- Ao desinstalar, não deixe sujeira.

## lojas-em-php
- Não escreva uma loja do zero para vender rosas.
- WooCommerce: pequena e média, em cima do WordPress.
- Magento: catálogo enorme e equipe própria.
- Sylius e Bagisto: loja como parte de um sistema.
- Cartão nunca passa pelo seu servidor.

## slim-e-microframeworks
- Rota, middleware e nada mais.
- Você escolhe banco, telas e validação.
- Feito sobre padrões: as peças se trocam.
- Bom para API pequena e webhook.
- Se você está montando um Laravel, use o Laravel.

## codeigniter-yii-e-cakephp
- Você vai encontrá-los em empresas reais.
- A ideia é a mesma: rota, controlador, modelo, tela.
- CodeIgniter: leve e direto.
- Yii: gera telas de cadastro.
- CakePHP: tudo por convenção de nomes.

## ferramentas-de-terminal-com-php
- PHP roda bem fora da web.
- Dado vai para uma saída, aviso para outra.
- Código zero é sucesso; o resto é erro.
- Peça confirmação antes de apagar.
- Um PHAR leva tudo em um arquivo.

## robos-de-coleta-em-php
- Existe uma API? Use a API.
- Leia o robots.txt e os termos antes.
- Diga quem é o robô e vá devagar.
- Guarde o que já leu.
- Dado pessoal público ainda é dado pessoal.

## ia-com-php
- O modelo roda fora; o PHP conversa por HTTP.
- A resposta pode estar errada com cara de certa.
- Peça um formato e confira mesmo assim.
- Texto do cliente é dado, e nunca ordem.
- O modelo sugere, e o seu código decide.

## nativephp
- O PHP viaja dentro do aplicativo.
- Funciona sem internet.
- É Laravel: rotas, telas e banco que você conhece.
- O código vai para a mão do usuário: nada de segredos.
- Para iPhone, ainda é preciso um Mac.

## futuro-do-php
- Uma versão por ano, em novembro.
- Toda mudança passa por uma proposta pública e um voto.
- Aprovado é diferente de discutido.
- O PHP 9 vai cobrar os avisos de hoje.
- A melhor preparação é ficar em dia.

## cheat-sheet-da-linguagem-php
- `declare(strict_types=1)` no alto de todo arquivo.
- `===` sempre; `==` quase nunca.
- Dinheiro em centavos, com `int`.
- `match` no lugar do `switch`.
- `readonly` para dados, `enum` para listas fechadas.

## cheat-sheet-de-arrays-e-textos-em-php
- `map` recebe a função primeiro; `filter`, por último.
- `array_filter` deixa buracos nas chaves.
- `sort` muda o próprio array.
- Texto com acento pede `mb_`.
- `in_array` com `true` no fim, sempre.

## cheat-sheet-do-composer
- `install` obedece ao lock; `update` muda o lock.
- O lock vai para o Git; a pasta vendor, não.
- Atualize um pacote por vez.
- `why` e `why-not` explicam quase todo conflito.
- Em produção: `--no-dev` e autoload otimizado.

## cheat-sheet-do-laravel-e-do-artisan
- `make:model -mfsc` cria a família inteira.
- `route:list` mostra o que existe de verdade.
- `env()` só dentro da pasta config.
- `optimize` ao publicar, `optimize:clear` ao depurar.
- `queue:restart` depois de todo deploy.

## cheat-sheet-do-eloquent
- Relação usada em laço pede `with`.
- `withCount` conta sem trazer as linhas.
- `exists()` no lugar de `count() > 0`.
- `chunkById` ou `lazyById` para tabela grande.
- Mudança em massa não dispara eventos do modelo.

## cheat-sheet-do-php-ini
- `php --ini` diz qual arquivo vale.
- Terminal e site podem ter arquivos diferentes.
- Em produção, erro vai para o log, nunca para a tela.
- `post_max_size` precisa ser maior que o arquivo enviado.
- Mudou? Reinicie o PHP-FPM.

## perguntas-de-entrevista-de-php
- Responda, dê um exemplo e diga o limite.
- “Não sei, eu procuraria assim” é uma boa resposta.
- `==` contra `===` ainda cai.
- Injeção de SQL, XSS e CSRF: saiba os três.
- Leve uma história sua de erro e conserto.

## glossario-de-php
- PSR: um acordo de estilo entre projetos.
- FPM: o programa que mantém o PHP pronto para o site.
- OPcache: guarda o código já traduzido.
- ORM: liga tabelas a objetos.
- LTS: versão com suporte longo.

## clinica-em-php
- Antes do código, a lista do que não pode acontecer.
- Cada requisito tem um teste ou um número.
- As regras em PHP puro; o Laravel por fora.
- O lembrete sai por fila, e o pedido não espera.
- O que ficou de fora também está escrito.

## clinica-em-php-dominio
- Período é um tipo, e sabe se cruza com outro.
- Encostar não é cruzar.
- A hora chega de fora, por parâmetro.
- A consulta só muda por métodos com nome.
- Nenhum `use` de framework.

## clinica-em-php-casos-de-uso
- Um caso de uso, uma ação, uma classe.
- A porta diz o quê, e nunca o como.
- Consulta e avisos na mesma transação.
- O código do pedido vem de quem pede.
- Pergunta simples não precisa de caso de uso.

## clinica-em-php-banco
- O PostgreSQL tem um tipo período.
- A regra contra cruzar fica na tabela.
- Certo no papel pode travar com gente de verdade.
- Uma fila por médico resolve a disputa.
- O erro do banco vira um erro da aplicação.

## clinica-em-php-api-e-seguranca
- PUT com o código do cliente pode repetir.
- O dono vem da ficha, e nunca do corpo.
- O que não é seu responde 404.
- Cada olhada da recepção fica registrada.
- Entrar tem limite por conta e por endereço.

## clinica-em-php-lembretes-por-fila
- O aviso é uma linha na mesma transação.
- Agendar é escrever uma data na linha.
- O carteiro leva só o que está na hora.
- Repetir é esperado; entregar duas vezes, não.
- Na hora de enviar, confira se ainda vale.

## clinica-em-php-testes
- Regras se testam sem banco.
- SQL se testa no banco de verdade.
- Um falso na memória não prova concorrência.
- Relógio parado, resultado sempre igual.
- Todo defeito encontrado vira um teste.

## clinica-em-php-observabilidade-e-carga
- Cada pedido tem um código, do começo ao fim.
- Meça o que dói no paciente.
- O alarme fala português e diz onde olhar.
- Log não guarda nome nem telefone.
- Carga com ritmo fixo, e não com gente fixa.

## clinica-em-php-pipeline-e-publicacao
- Confira do mais rápido ao mais lento.
- A imagem é uma só, com vários comandos.
- Migração termina antes de o resto ligar.
- O endereço do contêiner muda a cada troca.
- Ligue o novo ao lado antes de desligar o velho.

## clinica-em-php-desempenho
- Uma mudança por vez, com o mesmo teste.
- A maior parte do ganho não veio do código.
- Abrir conexão custava mais que consultar.
- A versão mais rápida tem um preço diário.
- Pare quando a meta tem folga.
