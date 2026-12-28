## o-que-e-rust
- Rust é compilada: vira um executável pequeno, sem máquina virtual e sem coletor de lixo.
- O compilador confere quem é dono de cada dado e barra erros de memória antes de o programa rodar.
- Aparece em navegadores, sistemas operacionais, servidores, ferramentas de terminal e WebAssembly.
- O começo é mais lento que em outras linguagens, porque os erros aparecem cedo, na sua mesa.

## instalar-o-rust
- O rustup instala, atualiza e troca versões do Rust.
- O rustc compila, o Cargo cuida do projeto, o rustfmt arruma e o Clippy dá conselhos.
- No editor, a extensão rust-analyzer mostra os erros enquanto você digita.
- Sai uma versão estável a cada seis semanas, e rustup update traz a nova.

## primeiro-programa-em-rust
- O comando cargo new cria a pasta, o arquivo de configuração e um programa que já roda.
- Todo programa começa pela função main.
- println! escreve uma linha na tela, e o ponto de exclamação indica que é uma macro.
- O executável pronto fica na pasta target.

## cargo-no-dia-a-dia
- cargo check confere o código sem montar o executável, e por isso é o mais usado enquanto você escreve.
- cargo run compila e executa, e cargo test roda os testes.
- cargo build --release liga as otimizações para o programa final.
- cargo add coloca uma biblioteca no projeto, e o Cargo.lock anota as versões exatas.

## erros-do-compilador-rust
- A primeira linha diz o que deu errado, e a seta mostra o arquivo, a linha e a coluna.
- As linhas help costumam trazer o conserto pronto.
- O código, como E0308, abre uma explicação completa com rustc --explain.
- Resolva o primeiro erro e compile de novo, porque os outros podem ser consequência dele.

## edicoes-do-rust
- A versão do compilador muda a cada seis semanas, e a edição a cada três anos, mais ou menos.
- A edição atual é a 2024, e cada projeto escolhe a sua no Cargo.toml.
- Crates de edições diferentes funcionam juntas no mesmo programa.
- O canal stable é o do dia a dia, e o nightly tem recursos em experiência.

## variaveis-e-mutabilidade-em-rust
- Uma variável criada com let não muda de valor.
- Com let mut ela pode mudar, e quem lê o código já sabe disso.
- Repetir let com o mesmo nome cria outra variável, que pode ter outro tipo.
- const é um valor fixo, conhecido na compilação e escrito em maiúsculas.

## tipos-basicos-em-rust
- O número no nome do tipo é a quantidade de bits; i aceita negativos e u não aceita.
- Sem você dizer nada, inteiro é i32 e número com vírgula é f64.
- Rust não converte números sozinho: use from, try_from ou as.
- Tupla junta tipos diferentes, e array junta vários do mesmo tipo com tamanho fixo.

## string-e-str
- String é dona do texto e pode crescer.
- &str é uma vista de um texto guardado em outro lugar.
- Texto entre aspas no código é &str.
- Em parâmetros, prefira &str; em campos de struct, comece com String.

## formatacao-com-println
- Chaves dentro do texto viram o valor da variável.
- {:?} mostra o valor para quem programa, e {} para quem usa.
- Depois dos dois-pontos vêm largura, alinhamento, zeros e casas decimais.
- dbg! mostra o arquivo, a linha e a conta, e devolve o valor.

## funcoes-em-rust
- Todo parâmetro precisa do tipo escrito.
- O tipo da resposta vem depois da seta.
- A última expressão, sem ponto e vírgula, é o valor devolvido.
- Para devolver dois valores, use uma tupla.

## expressoes-em-rust
- Expressão produz um valor; instrução só faz algo.
- O if devolve valor, e por isso não existe operador ternário.
- Um bloco vale a sua última linha sem ponto e vírgula.
- Todos os caminhos de um if usado como valor precisam ter o mesmo tipo.

## if-e-lacos-em-rust
- A condição do if precisa ser bool; número e texto não servem.
- for percorre listas e faixas, e é o laço mais usado.
- 1..5 para antes do 5, e 1..=5 inclui o 5.
- loop repete até um break, que pode devolver um valor.

## ownership
- Cada valor tem um dono, que é uma variável.
- Só existe um dono por vez.
- Quando o dono sai de cena, o valor é jogado fora e a memória é devolvida.
- Tudo isso é decidido na compilação, sem coletor de lixo.

## move-em-rust
- Atribuir ou passar um valor para uma função transfere a posse.
- Depois do move, a variável antiga não pode mais ser usada.
- O move não duplica o conteúdo: copia só a etiqueta.
- Quase sempre a saída é emprestar com &, em vez de entregar.

## copy-e-clone
- Números, bool, char e referências de leitura são Copy: a cópia é automática.
- String e Vec não são Copy, porque são donos de memória no heap.
- clone() faz a cópia completa e aparece no código, para você ver o custo.
- Uma struct sua pode ser Copy se todos os campos também forem.

## emprestimos-em-rust
- O sinal & cria uma referência: dá acesso sem entregar a posse.
- Pode haver quantos leitores você quiser ao mesmo tempo.
- Quem pega emprestado para ler não pode mudar o valor.
- O asterisco segue a referência até o valor, e muitas vezes nem é preciso.

## emprestimo-mutavel
- &mut empresta com direito de alterar.
- Só pode haver um empréstimo mutável por vez, e nenhum leitor junto.
- O valor original precisa ter sido criado com let mut.
- A regra evita que alguém mude o dado enquanto outro está usando.

## borrow-checker
- Ou muitos leitores, ou um escritor: nunca os dois ao mesmo tempo.
- Nenhuma referência pode durar mais que o valor.
- O empréstimo termina no último uso, então mudar a ordem das linhas resolve muitos erros.
- As saídas comuns são reordenar, copiar um valor pequeno ou separar em partes.

## slices-em-rust
- Um slice é um endereço e um tamanho: aponta para um trecho que já existe.
- &v[1..4] pega as posições 1, 2 e 3.
- &[T] serve para arrays e Vec, e por isso é bom em parâmetros.
- Pedir um trecho que não existe para o programa; get devolve um Option.

## lifetimes
- Lifetime é o trecho do programa em que uma referência é válida.
- O valor emprestado precisa viver pelo menos tanto quanto a referência.
- Na maior parte do tempo, o compilador calcula tudo sozinho.
- Quando ele reclama, devolva o próprio valor ou crie o dono num lugar mais de fora.

## anotacoes-de-lifetime
- A anotação diz de qual parâmetro vem a referência devolvida.
- Ela não muda quanto tempo os valores vivem.
- Com um só parâmetro por referência, o compilador preenche sozinho.
- Etiquete só os parâmetros que podem estar na resposta.

## lifetimes-em-structs-e-static
- Struct com referência precisa de lifetime e não vive mais que o dono.
- Na dúvida, guarde o valor próprio, como String, no lugar da referência.
- "&'static str é o texto escrito no código, que existe o programa inteiro."
- "T: 'static quer dizer que não depende de nenhum empréstimo curto."

## structs-em-rust
- Uma struct junta campos com nome e tipo.
- Para criar uma, preencha todos os campos.
- A permissão de mudar vale para a struct inteira, e não campo a campo.
- "A sintaxe ..outra copia os campos que faltam de um valor já existente."

## metodos-em-rust
- Métodos ficam num bloco impl e recebem o valor em self.
- &self lê, &mut self altera e self consome.
- Função sem self é chamada com dois pares de dois-pontos, como Conta::nova.
- Rust não tem palavra especial para construtor, e o costume é uma função new.

## derive-em-rust
- "#[derive(...)] gera código repetitivo para o seu tipo."
- Debug permite mostrar com {:?}, e PartialEq permite comparar com ==.
- Todos os campos precisam ter a mesma capacidade.
- Default cria um valor inicial, que combina com a sintaxe de completar campos.

## enums-em-rust
- Struct é isto e aquilo; enum é isto ou aquilo.
- Cada variante pode carregar dados diferentes.
- O match obriga você a tratar todas as opções.
- Um bom enum torna impossível representar uma situação absurda.

## option-em-rust
- Option é Some com o valor dentro, ou None.
- Rust não tem null, então quem pode faltar avisa no tipo.
- unwrap_or dá um valor reserva, e map transforma só quando há algo.
- unwrap para o programa quando é None; deixe para casos em que None é impossível.

## match-em-rust
- match testa os moldes de cima para baixo e usa o primeiro que combina.
- Todos os casos precisam estar cobertos, ou não compila.
- O molde também tira os dados de dentro do valor.
- O sublinhado cobre o resto, e um if depois do molde refina a escolha.

## if-let-e-let-else
- if let trata um molde e ignora o resto.
- let else abre o valor ou sai da função, sem afundar o código em chaves.
- Na edição 2024 dá para juntar vários let num if, com &&.
- matches! responde só sim ou não.

## vec-em-rust
- Vec guarda itens do mesmo tipo e cresce sozinho.
- push põe no fim, pop tira do fim, e os dois são rápidos.
- Mexer no começo ou no meio empurra todos os outros.
- with_capacity reserva espaço quando você já sabe quantos itens virão.

## texto-e-utf-8-em-rust
- Todo texto em Rust é UTF-8 válido.
- len conta bytes, e chars().count() conta caracteres.
- Não existe texto[0], porque a posição de um byte pode cair no meio de uma letra.
- split, trim, replace e parse cobrem a maior parte do trabalho.

## hashmap-em-rust
- HashMap liga uma chave única a um valor.
- get devolve Option, porque a chave pode não existir.
- entry resolve o caso de criar se não houver e depois alterar.
- A ordem ao percorrer não é garantida e muda a cada execução.

## outras-colecoes-em-rust
- HashSet guarda itens sem repetição e responde rápido se algo está lá.
- BTreeMap é um mapa sempre em ordem de chave.
- VecDeque entra e sai rápido pelas duas pontas.
- BinaryHeap entrega sempre o maior primeiro.

## closures-em-rust
- Uma closure se escreve com barras em volta dos parâmetros.
- Ela usa as variáveis de fora, pegando emprestado sempre que possível.
- move faz a closure levar as variáveis embora consigo.
- Fn só lê, FnMut altera e FnOnce consome, e por isso roda uma vez só.

## iteradores-em-rust
- Um iterador tem um método essencial, next, que devolve Some com o item ou None no fim.
- O for é um atalho para chamar next até acabar.
- iter empresta, iter_mut empresta para alterar e into_iter consome.
- Iteradores são preguiçosos: sem alguém que consuma, nada acontece.

## adaptadores-de-iteradores
- Um adaptador recebe um iterador e devolve outro.
- filter escolhe, map transforma, take e skip cortam.
- Cada item atravessa a linha inteira antes do próximo, sem listas no meio.
- collect para Result junta tudo ou para no primeiro erro.

## iterador-proprio-em-rust
- Basta escrever next, e dezenas de métodos vêm de graça.
- IntoIterator faz o seu tipo funcionar dentro do for.
- Para casos pequenos, from_fn e successors dispensam criar um tipo.
- Uma função pode devolver impl Iterator, sem montar uma lista.

## result-em-rust
- Result é Ok com o resultado ou Err com o erro.
- Rust não tem exceções, então toda função que pode falhar avisa no tipo.
- O compilador avisa quando você ignora um Result.
- Use Option para ausência normal e Result quando importa saber o motivo.

## operador-interrogacao-em-rust
- Depois de um Result, o ? entrega o valor do Ok ou sai da função com o Err.
- A função precisa devolver Result ou Option.
- Ele converte o erro para o tipo da função, se houver um From.
- A main também pode devolver Result.

## panic-em-rust
- panic para a thread atual e mostra o arquivo, a linha e o motivo.
- Serve para defeitos do programa, e não para erros esperados.
- unwrap e expect dão panic quando não há valor; expect explica o porquê.
- "RUST_BACKTRACE=1 mostra o caminho das chamadas até o ponto da falha."

## erros-proprios-em-rust
- Um enum lista as falhas possíveis, e o match trata cada uma.
- Display dá a mensagem, e a trait Error diz que o tipo é um erro.
- From ensina o ? a converter um erro no outro.
- Guarde o erro original em source para não perder a causa.

## thiserror
- thiserror gera o código repetitivo de um erro próprio.
- "#[error(...)] escreve a mensagem, e #[from] cria a conversão usada pelo ?."
- Ela não aparece na interface pública da sua biblioteca.
- É a escolha comum para bibliotecas e para o núcleo de uma aplicação.

## anyhow
- anyhow::Result aceita qualquer erro com o operador ?.
- context acrescenta uma frase que diz o que se tentava fazer.
- bail! sai com erro na hora, e ensure! confere uma condição.
- Use em programas finais; em bibliotecas, prefira um erro com variantes.

## modulos-em-rust
- mod cria um módulo, dentro do arquivo ou em outro arquivo.
- Tudo é privado até você escrever pub.
- use traz um nome comprido para perto.
- crate é a raiz do projeto, e super é o módulo de cima.

## crates-e-versoes-no-cargo
- Crate é a unidade que o compilador monta, e pode ser programa ou biblioteca.
- Escrever 1.4 no Cargo.toml aceita 1.4 em diante, e nunca a 2.
- Em versões 0.x, o segundo número faz o papel do primeiro.
- O Cargo.lock guarda as versões exatas, e cargo update as renova dentro da regra.

## features-do-cargo
- Feature é um interruptor que inclui ou exclui partes de uma crate.
- "Ligue com features = [...] e desligue o padrão com default-features = false."
- "#[cfg(...)] faz o compilador ignorar o trecho quando a condição é falsa."
- Features somam: ligar uma nunca pode tirar nada de quem já usava.

## workspaces-do-cargo
- Um workspace junta crates irmãs num só projeto.
- Todas dividem o Cargo.lock e a pasta target.
- "As versões ficam num lugar só, em [workspace.dependencies]."
- Com -p você escolhe a crate do comando, e sem ele o comando vale para o conjunto.

## seguranca-das-dependencias-em-rust
- cargo audit compara o seu Cargo.lock com a lista pública de falhas.
- cargo deny também confere licenças, repetições e origens.
- Uma idade mínima de publicação evita pegar uma versão maliciosa recém-lançada.
- Cada dependência a menos é uma preocupação a menos.

## generics-em-rust
- T é um espaço reservado para um tipo que quem usa escolhe.
- Funções, structs, enums e métodos podem ser genéricos.
- Para fazer algo com um T, é preciso dizer o que ele sabe fazer.
- O compilador gera uma versão para cada tipo usado, sem custo na execução.

## traits-em-rust
- Uma trait lista métodos que um tipo precisa oferecer.
- impl Trait for Tipo assina o contrato.
- Um método pode já vir com corpo, e o tipo o troca se quiser.
- Você pode implementar uma trait se ela ou o tipo for do seu projeto.

## trait-bounds
- "T: Trait diz que T precisa ter aquela capacidade."
- Com o sinal de mais, você exige várias ao mesmo tempo.
- impl Trait é a forma curta, boa para casos comuns.
- where tira as exigências do meio da assinatura quando são muitas.

## trait-objects
- dyn Trait é algum tipo com aquela trait, descoberto só na execução.
- Ele fica sempre atrás de um ponteiro, como Box ou &.
- Com generics, a escolha é na compilação; com dyn, na execução.
- Nem toda trait pode virar dyn.

## conversoes-em-rust
- Implemente From, e o into vem de graça.
- From é para conversão que nunca falha.
- TryFrom devolve Result, para quando pode falhar.
- FromStr é o que faz o parse funcionar com o seu tipo.

## display-em-rust
- Display define o texto para pessoas, usado por {}.
- Basta implementar o método fmt com write!.
- Quem tem Display ganha to_string de graça.
- f.pad respeita a largura e o alinhamento pedidos no molde.

## tipos-associados-em-rust
- Um tipo associado é escolhido por quem implementa a trait.
- Genérico permite várias implementações; tipo associado, só uma.
- Os operadores são traits, como Add para o sinal de mais.
- Output diz o tipo do resultado da conta.

## drop-em-rust
- drop roda quando o dono sai de escopo, mesmo com ? ou panic.
- As variáveis são desfeitas na ordem contrária à da criação.
- A função drop libera um valor antes da hora.
- Arquivos, travas e conexões usam isso para se fechar sozinhos.

## box-em-rust
- Box guarda o valor no heap e deixa na pilha só o endereço.
- Ela é dona do valor e o libera sozinha.
- É necessária em tipos que contêm a si mesmos e em dyn Trait.
- Deref faz a caixa se comportar como o valor de dentro.

## rc-e-weak
- Rc conta os donos e libera o valor quando a conta chega a zero.
- Rc::clone soma um dono, sem copiar o conteúdo.
- Dois Rc que apontam um para o outro nunca são liberados.
- Weak aponta sem contar como dono, e quebra o ciclo.

## refcell-em-rust
- RefCell deixa alterar um valor mesmo por uma referência de leitura.
- A regra de um escritor ou muitos leitores continua, mas é conferida na execução.
- Quebrar a regra vira panic, e não erro de compilação.
- Cell serve para valores pequenos, que se trocam inteiros.

## cow-em-rust
- Cow é um enum com dois casos, emprestado ou próprio.
- Serve para funções que quase sempre devolvem o texto como veio.
- to_mut faz a cópia só na primeira alteração.
- into_owned entrega um valor próprio no final.

## threads-em-rust
- spawn começa uma thread, e join espera por ela e pega o resultado.
- A closure precisa de move, porque a thread pode durar mais que a função.
- thread::scope permite emprestar variáveis locais com segurança.
- Para dividir um cálculo grande, a crate rayon faz o trabalho com uma palavra.

## canais-em-rust
- Um canal tem uma ponta que envia e uma que recebe.
- Vários podem enviar, e só um recebe.
- O valor enviado muda de dono, então ninguém o altera pelas costas.
- Quando todas as pontas de envio somem, o recebedor sabe que acabou.

## arc-e-mutex-em-rust
- Arc é um Rc que pode atravessar threads.
- Mutex só entrega o dado a quem pega a trava.
- A trava se solta sozinha quando a guarda sai de escopo.
- Segure a trava pelo menor tempo possível, e nunca durante uma espera longa.

## rwlock-e-atomicos-em-rust
- RwLock deixa muitos lerem juntos, ou um escrever sozinho.
- Atômicos somam e trocam números sem trava.
- LazyLock cria um valor global na primeira vez em que é usado.
- static mut é perigoso e quase nunca é necessário.

## send-e-sync
- Send quer dizer que o valor pode mudar de thread.
- Sync quer dizer que várias threads podem olhar para ele ao mesmo tempo.
- O compilador dá os selos sozinho, olhando os campos.
- Rc e RefCell não têm os selos completos; Arc e Mutex têm.

## async-em-rust
- async cria uma future, que é a descrição de um trabalho ainda não feito.
- Nada acontece até um .await ou um executor conduzir a future.
- No .await, a tarefa cede a vez enquanto espera.
- Rust não traz executor, e o mais usado é o Tokio.

## tokio
- Tokio é o executor async mais usado em Rust.
- "#[tokio::main] cria o motor e roda a sua main dentro dele."
- Ele traz versões async de rede, tempo, canais e travas.
- Ligue só as features que usa, ou full enquanto aprende.

## tarefas-do-tokio
- tokio::spawn solta uma tarefa que anda sozinha.
- JoinSet cuida de um grupo e entrega os resultados conforme terminam.
- spawn_blocking tira o trabalho pesado do caminho das outras tarefas.
- O que atravessa um .await numa tarefa precisa ser Send.

## canais-do-tokio
- mpsc é a fila de trabalho, com muitos enviando e um recebendo.
- oneshot leva uma única resposta.
- broadcast entrega cada mensagem a todos.
- watch guarda só o último valor, como um termômetro.

## select-do-tokio
- select! espera vários ramos e executa o primeiro que terminar.
- Os ramos que perderam são cancelados na hora.
- Num loop, ele atende mensagens, relógio e pedido de parada.
- Com biased, a ordem dos ramos vira prioridade.

## cancelamento-no-tokio
- Descartar uma future é cancelá-la, no .await em que ela estava.
- timeout põe prazo em qualquer espera.
- CancellationToken avisa muitas tarefas de uma vez, e cada uma se arruma antes de sair.
- Um TaskTracker espera todas terminarem de se arrumar.

## streams-em-rust
- Stream é um iterador cujo próximo item pode demorar.
- Percorre-se com while let e next().await.
- StreamExt traz map, filter, take e outros.
- buffer_unordered faz vários ao mesmo tempo, com um teto.

## serde
- Serialize transforma o seu tipo em texto, e Deserialize faz o caminho de volta.
- A leitura já valida, porque campo faltando ou tipo errado vira Err.
- Atributos ajustam nomes, padrões e campos opcionais.
- O formato é outra crate, como serde_json ou toml.

## arquivos-em-rust
- read_to_string lê tudo de uma vez, e serve para arquivos pequenos.
- BufReader lê aos poucos, e serve para arquivos de qualquer tamanho.
- Path e PathBuf montam caminhos que funcionam no Windows e no Linux.
- Toda operação devolve Result, porque o disco pode falhar.

## clap
- A struct descreve os argumentos, e o clap preenche.
- Comentários com três barras viram o texto de ajuda.
- O tipo do campo já faz a validação.
- Subcomandos são um enum, com um caso para cada um.

## tracing-em-rust
- tracing registra eventos, e tracing-subscriber decide como e onde mostrá-los.
- Campos com nome são melhores que tudo dentro da frase.
- Um span marca um período, e os eventos de dentro herdam os seus campos.
- RUST_LOG escolhe o nível sem recompilar.

## axum
- axum é um framework web feito pela equipe do Tokio.
- O Router liga cada caminho e método a uma função async.
- O que a função devolve vira a resposta HTTP.
- nest agrupa rotas, e fallback responde ao que não existe.

## extratores-do-axum
- Cada parâmetro da função tira uma parte do pedido.
- Path vem do caminho, Query do que está depois da interrogação e Json do corpo.
- State entrega o que é compartilhado, como a conexão com o banco.
- O extrator que lê o corpo precisa ser o último parâmetro.

## erros-no-axum
- Uma rota pode devolver Result, desde que o erro saiba virar resposta.
- Implemente IntoResponse no seu enum de erros, uma vez.
- Com From, o ? converte erros de banco e de arquivo sozinho.
- O detalhe técnico vai para o log, e quem chamou recebe uma mensagem segura.

## middlewares-do-axum
- Um middleware envolve as rotas, como as camadas de uma cebola.
- A crate tower-http traz os mais comuns prontos.
- from_fn cria o seu com uma função async.
- A última camada acrescentada é a primeira a receber o pedido.

## encerramento-gracioso-em-rust
- O sistema avisa com SIGTERM antes de matar o processo.
- with_graceful_shutdown para de aceitar pedidos novos e termina os que já entraram.
- Escute também o Ctrl+C, para funcionar igual na sua máquina.
- Ponha um limite de tempo, para um pedido teimoso não prender tudo.

## sqlx
- sqlx é async e funciona com PostgreSQL, MySQL e SQLite.
- Um pool mantém conexões prontas e pode ser clonado à vontade.
- bind manda os valores separados do SQL, e evita injeção.
- A macro query! confere a consulta contra o banco durante a compilação.

## migracoes-e-transacoes-com-sqlx
- Migração é um arquivo SQL numerado, aplicado uma vez, em ordem.
- migrate! embute os arquivos no executável.
- begin abre a transação, e commit confirma tudo.
- Sair sem commit, por erro ou por ?, desfaz sozinho.

## cliente-http-em-rust
- reqwest é o cliente HTTP mais usado em Rust.
- Crie um Client uma vez e reaproveite, porque ele guarda conexões.
- Sempre ponha um prazo.
- Um 404 não é Err; use error_for_status para virar erro.

## testar-uma-api-axum
- O Router é um valor comum, e aceita um pedido direto no teste.
- Uma função que monta o app permite testar as mesmas rotas de produção.
- Confira o código, o corpo e também os casos de erro.
- Com banco, dê um limpo para cada teste.

## testes-unitarios-em-rust
- Uma função com a anotação de teste é encontrada e rodada pelo cargo test.
- assert_eq! mostra os dois valores quando são diferentes.
- Os testes unitários ficam no mesmo arquivo do código e enxergam o que é privado.
- Um teste pode devolver Result e usar o operador ?.

## testes-de-integracao-em-rust
- Ficam na pasta tests, ao lado de src.
- Só enxergam o que é público.
- Cada arquivo vira um programa de teste separado.
- Também servem para rodar o executável de verdade e conferir a saída.

## testes-de-documentacao-em-rust
- Comentários com três barras viram documentação em Markdown.
- cargo doc gera um site com tudo o que é público.
- Cada bloco de código do comentário é compilado e executado por cargo test.
- Assim, um exemplo desatualizado quebra o teste.

## proptest
- Em vez de exemplos, você escreve uma regra que vale para qualquer entrada.
- proptest inventa centenas de entradas e tenta quebrar a regra.
- Quando acha uma, reduz ao menor caso que ainda falha.
- Ida e volta é a propriedade mais útil para começar.

## benchmarks-em-rust
- Medir uma vez com um relógio engana, porque o computador faz outras coisas.
- criterion repete milhares de vezes e mostra a margem de erro.
- black_box impede o compilador de jogar a conta fora.
- Guarde a medida de antes para comparar com a de depois.

## clippy-e-rustfmt
- rustfmt deixa todo código Rust com a mesma cara e acaba com discussão de espaço.
- Clippy aponta defeitos prováveis e jeitos mais claros, com centenas de conselhos.
- Os conselhos se configuram no Cargo.toml, em lints.
- Na CI, formato errado ou aviso novo barram a mudança.

## custo-zero-em-rust
- Closures, iteradores e generics somem na compilação otimizada.
- Um filter seguido de sum vira o mesmo tipo de código que um for escrito à mão.
- Custo zero não é tudo de graça: clone, alocação e dyn têm preço.
- Só vale na compilação com release.

## pilha-e-heap-em-rust
- A pilha guarda o que tem tamanho conhecido e some sozinha no fim da função.
- O heap guarda o que cresce ou precisa durar mais.
- String e Vec têm uma etiqueta na pilha e o conteúdo no heap.
- Mover copia só a etiqueta. Clonar copia o conteúdo.

## layout-de-memoria-em-rust
- Cada tipo precisa começar num endereço múltiplo do seu alinhamento.
- Para isso, podem sobrar bytes vazios entre os campos.
- O Rust reordena os campos para desperdiçar menos.
- Um enum ocupa o tamanho da maior variante, mais a marca.

## profiling-em-rust
- Um perfil mostra em quais funções o tempo foi gasto.
- Compile com release e com informação de depuração, para ver os nomes.
- O flame graph é a forma mais comum de ler o resultado.
- Alocações demais são uma causa frequente, e o dhat conta cada uma.

## macros-declarativas-em-rust
- Uma macro recebe pedaços de código e devolve código.
- O ponto de exclamação no nome marca a chamada, como em println!.
- Ela aceita qualquer quantidade de argumentos, o que uma função não faz.
- Prefira função. Macro é para o que a função não alcança.

## macros-procedurais-em-rust
- É uma função que recebe código e devolve código.
- É ela que está por trás de derive(Serialize) e de tokio::main.
- Precisa morar numa crate separada, marcada como proc-macro.
- syn lê o código, e quote escreve o novo.

## const-generics
- Um generic comum deixa o tipo em aberto. Este deixa um número em aberto.
- Serve principalmente para arrays de qualquer tamanho.
- Tamanhos que não combinam viram erro de compilação.
- O número precisa ser conhecido na compilação.

## unsafe-em-rust
- unsafe libera cinco ações que o compilador não sabe conferir.
- As outras regras do Rust continuam valendo dentro do bloco.
- Quem escreve o bloco assume a responsabilidade e explica por que é seguro.
- A maioria dos projetos nunca precisa escrever um.

## ffi-em-rust
- FFI é a ponte entre linguagens, e o idioma comum é o do C.
- Chamar C exige unsafe, porque o compilador não vê o outro lado.
- Rust também pode virar uma biblioteca para C, Python e outras.
- bindgen e cbindgen escrevem as declarações por você.

## no-std
- A biblioteca padrão se divide em core, alloc e std.
- core não precisa de sistema nenhum e já traz Option, Result e iteradores.
- Com no_std, a sua crate usa só core, e talvez alloc.
- É assim que se escreve Rust para microcontroladores.

## rust-no-webassembly
- WebAssembly é um formato de programa que o navegador executa.
- wasm-bindgen faz a ponte entre os tipos do Rust e os do JavaScript.
- wasm-pack compila e entrega um pacote pronto para importar.
- Compensa para contas pesadas, e não para mexer na página.

## newtype-em-rust
- É uma struct com um campo só, que dá nome próprio a um valor comum.
- Impede trocar o id do cliente pelo id do pedido.
- Com o campo privado, garante que só existe valor já conferido.
- Também permite implementar um trait de fora num tipo de fora.

## builder-em-rust
- Rust não tem argumento opcional nem valor padrão em função.
- Para poucas opções, uma struct com Default já resolve.
- O builder monta aos poucos e confere tudo no fim.
- A crate bon escreve o builder para você.

## typestate-em-rust
- Cada estado vira um tipo, com só os métodos que fazem sentido nele.
- Mudar de estado consome o valor antigo e entrega um novo.
- Chamar na ordem errada é erro de compilação.
- Se o estado só se conhece ao rodar, use enum.

## build-de-release-em-rust
- A versão de desenvolvimento compila rápido. A de release roda rápido.
- As opções ficam em profile.release, no Cargo.toml.
- lto e codegen-units trocam tempo de compilação por um programa melhor.
- strip tira os nomes internos e costuma ser o que mais diminui o arquivo.

## compilacao-cruzada-em-rust
- O compilador já sabe gerar código para muitos sistemas.
- rustup target add baixa a biblioteca padrão do alvo.
- O que costuma faltar é o linker, a ferramenta que junta as peças.
- O alvo musl gera um arquivo que roda em qualquer Linux.

## docker-minimo-para-rust
- A imagem com o compilador passa de 1 GB, e ninguém precisa dela em produção.
- Duas etapas resolvem: uma compila, a outra só recebe o arquivo.
- Com o alvo musl, a imagem final pode começar vazia.
- Compilar as dependências antes do seu código aproveita o cache.

## projeto-cli-em-rust
- Três arquivos: a regra, o armazenamento e os comandos.
- A regra não conhece nem o terminal nem o arquivo.
- Todo erro chega ao usuário com o caminho e o motivo.
- Os testes rodam o programa de verdade numa pasta temporária.

## projeto-api-em-rust
- Quatro arquivos: montagem, rotas, erros e a main.
- A regra de um leitor por vez fica numa única atualização no banco.
- Cada erro vira um código HTTP e um JSON com a mensagem.
- Os testes usam um banco em memória, novo a cada um.

## projeto-worker-em-rust
- Um canal com limite faz o papel da fila.
- Um número fixo de workers pega um trabalho por vez.
- Cada tentativa tem prazo, e a espera dobra a cada falha.
- Ao parar, ninguém pega trabalho novo, e o que começou termina.

## cheat-sheet-de-rust
- Sintaxe, posse, textos, coleções e erros, em tabelas curtas.
- Inclui os erros do compilador mais comuns, com o conserto.
- Cada parte aponta para o artigo que explica.

## cheat-sheet-do-cargo
- Comandos do dia a dia, de dependências e de publicação.
- Um Cargo.toml comentado com as partes mais comuns.
- Uma lista de crates conhecidas para cada necessidade.

## banco-chave-valor-em-rust
- O banco guarda pares de chave e valor em arquivos que só crescem no fim.
- Um índice na memória diz em que arquivo e em que byte está o valor de cada chave.
- Cinco perigos guiam o desenho: queda no meio, disco lento, trava única, disco cheio de lixo e cliente estranho.
- O redis-cli conversa com ele, porque o servidor fala a mesma língua do Redis.

## banco-chave-valor-em-rust-arquitetura
- O trait Motor é a porta: o servidor não sabe qual banco está do outro lado.
- O módulo registro só conhece bytes, e por isso é testado sem arquivo.
- Option separa o valor vazio da chave apagada, que são coisas diferentes.
- O main tem vinte linhas e é o único que conhece todas as peças.

## banco-chave-valor-em-rust-segmentos
- Escrever só no fim é o jeito mais rápido e mais seguro de usar um disco.
- A visita aos registros para no primeiro que não confere e devolve até onde estava bom.
- read_at lê de uma posição sem mexer no arquivo, e várias threads leem juntas.
- O nome do arquivo conta a história: seg recebe, tmp está sendo feito, base resume os anteriores.

## banco-chave-valor-em-rust-indice
- O índice guarda onde está o valor, e não o valor.
- Todos os pedidos de gravação passam por uma fila e por uma thread só.
- A trava de leitura dura o tempo de copiar um endereço, e o disco é lido depois de soltá-la.
- Se o disco falha ao confirmar, o banco para de gravar, em vez de tentar de novo.

## banco-chave-valor-em-rust-compactacao
- Um registro só vale se o índice ainda aponta exatamente para ele.
- As chaves mudam de endereço aos poucos, em blocos, com a trava fechada por instantes.
- A troca de nome é o momento em que a limpeza passa a valer, e ela acontece de uma vez.
- Se a queda vier antes da troca, os arquivos antigos ainda estão todos lá.

## banco-chave-valor-em-rust-servidor
- O protocolo é texto com tamanhos, e cada tamanho é conferido antes de reservar memória.
- Cada cliente tem uma thread com pilha pequena, e o número de clientes tem teto.
- A vaga é devolvida pelo Drop, mesmo que a conversa acabe em pânico.
- Pedidos que chegam juntos recebem as respostas juntas, numa ida só à rede.

## banco-chave-valor-em-rust-desempenho
- Com muitos gravando, juntar as idas ao disco rendeu mais de vinte vezes.
- Com uma thread só gravando, não houve ganho: o disco manda.
- Na versão ingênua, uma leitura chegou a esperar quatro segundos por causa de quem gravava.
- Pela rede, quem limita é a viagem do pedido, e não o banco.

## banco-chave-valor-em-rust-testes-e-entrega
- Um teste corta o arquivo em todos os bytes possíveis e exige sempre um começo da história.
- O proptest inventa sequências de passos e compara o banco com um HashMap.
- Outro teste mata o servidor com dezesseis clientes gravando e procura cada chave confirmada.
- A entrega é um binário de menos de 1 MB.
