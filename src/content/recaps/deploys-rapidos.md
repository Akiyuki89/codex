## o-que-e-um-deploy
- Deploy é copiar o projeto para um computador que não desliga e que tem um endereço público.
- O endereço localhost só existe dentro do seu computador: ninguém de fora consegue abrir.
- Quase todo deploy segue a mesma ordem: enviar o código, instalar pacotes, construir, ligar e conferir.
- Produção é o nome do ambiente que as pessoas usam de verdade.

## tipos-de-hospedagem
- Front pronto é um punhado de arquivos: qualquer hospedagem estática serve, e costuma ser de graça.
- Função acorda para responder um pedido e volta a dormir: boa para pouco tráfego, ruim para trabalho longo.
- Servidor gerenciado fica ligado o tempo todo e a plataforma cuida da máquina.
- VPS é um computador inteiro seu: mais barato por tamanho e mais trabalhoso.

## como-escolher-onde-publicar
- Comece pelo tipo do projeto, depois pelo orçamento e só então pela marca.
- Para front puro, Netlify e Vercel têm plano grátis e deploy a cada push.
- Para API ligada o tempo todo, espere pagar: Heroku, Mau e Square Cloud não têm plano grátis permanente.
- O VPS sai barato por tamanho, e a conta inclui o seu tempo de manutenção.

## projeto-recados-para-os-deploys
- O front mora em web/ e a API mora em api/, cada um com o seu package.json.
- A API separa o aplicativo (app.js) de quem abre a porta (index.js), o que ajuda em qualquer plataforma.
- A lista em memória some a cada reinício: isso é de propósito, e o banco entra depois.
- Antes de publicar, os dois precisam rodar juntos no seu computador.

## preparar-a-api-para-o-deploy
- A plataforma escolhe a porta e avisa pela variável PORT: a API precisa ler esse valor.
- Escutar em 0.0.0.0 aceita visita de fora; escutar em 127.0.0.1 aceita só da própria máquina.
- O script start liga a versão final, e pacotes usados em produção ficam em dependencies.
- Uma rota /saude responde rápido e mostra à plataforma que a API está viva.
- No Express 5, o erro de porta ocupada chega no callback do listen: trate, ou o programa sai calado.

## preparar-o-front-para-o-deploy
- O que vai ao ar é a pasta do build (dist no Vite), e não o código da pasta src.
- npm run preview serve a pasta final no seu computador: é o ensaio geral.
- Em app de página única, o servidor precisa devolver index.html para toda rota que não é arquivo.
- O endereço da API entra no build, então mudar a variável pede um build novo.

## variaveis-e-segredos-no-deploy
- Segredo não entra no código nem no Git: vai no painel da plataforma, como variável de ambiente.
- O que começa com VITE_ ou NEXT_PUBLIC_ é escrito dentro do JavaScript, e qualquer visitante lê.
- Variável do front é lida no build; variável da API é lida quando o programa liga.
- Vazou uma chave? Troque no serviço que a criou. Apagar do Git não resolve.

## dominio-e-https-no-deploy
- O domínio é comprado em um registrador e apontado para a plataforma com registros DNS.
- CNAME aponta um nome para outro nome; registro A aponta um nome para um número IP.
- O domínio sem www (raiz) costuma pedir registro A ou ALIAS, porque CNAME não vale na raiz.
- As plataformas emitem o certificado HTTPS sozinhas depois que o DNS está certo.

## o-que-e-netlify
- A Netlify constrói o seu front a cada push e entrega os arquivos por servidores espalhados pelo mundo.
- Cada deploy é uma foto completa do site: a troca é de uma vez, e a foto antiga continua guardada.
- O back entra como funções, que acordam por pedido, ou como conteúdo estático com serviços externos.
- Todo projeto ganha um endereço grátis terminado em netlify.app, já com HTTPS.

## planos-e-creditos-da-netlify
- O plano Free dá 300 créditos por mês e não cobra nada: acabou o crédito, o site para.
- Cada deploy de produção custa 15 créditos, então 300 créditos dão até 20 publicações.
- Previews e deploys de teste não gastam crédito de deploy, e por isso são o lugar certo para experimentar.
- Tráfego gasta 20 créditos por gigabyte: imagem pesada come o plano mais depressa que visita.

## primeiro-deploy-na-netlify
- O Netlify Drop publica uma pasta pronta arrastada para o navegador.
- Arraste a pasta do build (dist), e não a pasta do projeto: o Drop não constrói nada.
- Cada arrasto novo no mesmo projeto vira um deploy novo.
- Para trabalho de verdade, conecte o Git depois: o Drop é o primeiro gosto.

## deploy-do-front-na-netlify
- Conectado o repositório, cada push na branch principal vira um deploy de produção.
- Três campos importam: pasta base, comando de build e pasta de publicação.
- Pull requests ganham um endereço de teste próprio.
- Se o projeto tem web e api no mesmo repositório, a pasta base é web.

## netlify-toml
- O netlify.toml mora na raiz do repositório e vence o que está no painel.
- A seção build diz a pasta base, o comando e a pasta de publicação.
- Seções context mudam o comando para produção, previews e branches.
- Variáveis escritas nele só existem no build: a função não as enxerga.

## redirecionamentos-na-netlify
- Status 200 troca o conteúdo sem mudar o endereço; 301 manda o navegador para outro lugar.
- A regra que resolve o F5 em app de página única manda tudo para index.html com status 200.
- Arquivos que existem vencem a regra, a menos que você force.
- Com proxy, o front chama /api no próprio domínio, e o CORS deixa de ser assunto.

## nextjs-na-netlify
- A Netlify reconhece o Next.js e aplica o adaptador OpenNext, sem configuração.
- Páginas que rodam no servidor viram funções, e gastam computação.
- Com output export, o Next.js vira arquivos parados: publica-se a pasta out.
- A regra de SPA não entra em projeto Next.js, porque ele cuida das próprias rotas.

## netlify-functions
- Cada arquivo em netlify/functions vira uma função com endereço próprio.
- A função recebe um Request e devolve um Response, os mesmos objetos do navegador.
- O limite é de 60 segundos por pedido; funções em segundo plano chegam a 15 minutos.
- Nada na memória é garantido entre dois pedidos.

## api-express-na-netlify
- O pacote serverless-http traduz o pedido da função para um pedido que o Express entende.
- Front e API ficam no mesmo endereço, e o CORS deixa de ser necessário.
- Na raiz, não use type module: o empacotador gera um formato que briga com ele.
- WebSocket, fila e estado em memória não combinam com função.

## banco-e-arquivos-na-netlify
- O Netlify Database é um Postgres criado e cuidado pela plataforma, em planos por crédito.
- Cada pull request ganha uma cópia própria do banco: testar não estraga a produção.
- Mudanças de tabela vão em arquivos SQL numerados, aplicados antes de publicar.
- Blobs guarda arquivos e valores soltos por nome, sem tabela.

## formularios-na-netlify
- Ligue a detecção de formulários no painel e publique de novo.
- O atributo data-netlify marca o formulário que a plataforma deve receber.
- A Netlify procura formulários no HTML publicado: os criados só por JavaScript precisam de uma cópia parada.
- Nos planos por crédito, formulários são gratuitos e sem limite de envios.

## netlify-cli
- netlify dev e netlify serve imitam a plataforma no seu computador, com regras e funções.
- netlify deploy cria um rascunho com endereço próprio e não mexe no site no ar.
- netlify deploy --prod publica de verdade.
- netlify link liga a pasta a um projeto que já existe.

## variaveis-de-ambiente-na-netlify
- Cadastre no painel ou com netlify env:set, e publique de novo para valer.
- Um valor pode mudar conforme o contexto: produção, preview ou branch.
- O que está no netlify.toml existe só durante o build.
- Escopos, que limitam onde a variável aparece, são do plano Pro.

## previews-e-rollback-na-netlify
- Cada pull request ganha um site de teste com endereço próprio, chamado Deploy Preview.
- Voltar é publicar de novo um deploy antigo: não há build, então leva segundos.
- Com o Git ligado, o próximo push publica por cima da volta; trave se precisar de tempo.
- Deploys antigos são apagados depois de 30 dias no plano grátis.

## dominio-na-netlify
- Adicione o domínio no projeto antes de mexer no DNS.
- O www aponta por CNAME para o endereço netlify.app do projeto.
- A raiz aponta por ALIAS ou por registro A.
- O certificado é gratuito, emitido e renovado pela plataforma.

## erros-comuns-na-netlify
- Leia o log de cima para baixo e pare no primeiro erro: os outros costumam ser consequência.
- Page not found em tudo indica pasta de publicação errada; só no F5 indica regra de SPA faltando.
- Build que passa em casa e falha lá costuma ser maiúscula, versão do Node ou pacote fora do package.json.
- Falha em função aparece no log da função, e não no log do build.

## cheat-sheet-da-netlify
- Front: base web, comando npm run build, publicação dist.
- Regra de SPA no fim da lista e regra da API no começo.
- Rascunho com netlify deploy, produção com netlify deploy --prod.
- Voltar é escolher um deploy antigo e publicar.

## o-que-e-vercel
- A Vercel constrói a cada push e dá um endereço único a cada deploy.
- É a empresa por trás do Next.js, e por isso o Next.js funciona nela sem adaptador.
- Uma API em Express, Fastify, NestJS ou FastAPI vira uma função, quase sem mudar o código.
- O primeiro deploy de um projeto novo vai direto para produção.

## planos-e-limites-da-vercel
- O plano Hobby é grátis e vale só para uso pessoal, não comercial.
- Passou do limite no Hobby? O recurso para e volta em até 30 dias, sem cobrança.
- O plano Pro custa 20 dólares por mês e já traz 20 dólares de crédito de uso.
- No Pro, uso acima do crédito é cobrado: configure um teto de gasto.

## deploy-do-front-na-vercel
- Importe em vercel.com/new e confira dois campos: Root Directory e Framework Preset.
- Em repositório com front e back, o Root Directory é a pasta do front.
- Depois do primeiro, cada push na main publica e cada branch ganha um preview.
- App de página única precisa da regra de rewrite no vercel.json.

## nextjs-na-vercel
- A Vercel reconhece o Next.js: não preencha comando nem pasta de saída.
- Página pronta é entregue como arquivo; página feita na hora vira função.
- Rotas em app/api e Server Actions vão junto, no mesmo endereço.
- Não crie a regra de SPA: o Next.js cuida das próprias rotas.

## vercel-json
- Rewrite troca o conteúdo sem mudar o endereço; redirect manda o navegador para outro lugar.
- As regras são lidas em ordem, e vale a primeira que combina.
- Com uma pasta api junto do front, a regra de SPA precisa deixar /api de fora.
- O arquivo mora no Root Directory do projeto, e não na raiz do repositório.

## vercel-functions
- Um arquivo na pasta api vira uma rota: api/ola.js atende em /api/ola.
- A função exporta GET, POST e os outros métodos, e usa Request e Response.
- No plano grátis, cada pedido pode durar até 300 segundos, com 2 GB de memória.
- O pedido e a resposta têm limite de 4,5 MB: arquivo grande vai direto para um armazenamento.

## api-express-na-vercel
- A Vercel procura app, depois index, depois server, na raiz ou em src.
- O arquivo encontrado precisa exportar o app como padrão ou chamar listen.
- Não é preciso criar pasta api nem escrever vercel.json.
- A lista em memória continua sem garantia: use um banco.

## api-nest-na-vercel
- A Vercel procura src/main.ts e usa o bootstrap que o Nest já criou.
- O app precisa escutar em process.env.PORT, como o projeto novo já faz.
- A API inteira vira uma função: os limites de tempo e tamanho valem para ela toda.
- Filas, WebSocket longo e tarefas de fundo pedem um servidor ligado.

## front-e-back-juntos-na-vercel
- Dois projetos do mesmo repositório publicam e voltam atrás separados, e precisam de CORS.
- Services publica os dois juntos em um endereço só; em dezembro de 2026 está em beta.
- Uma pasta api dentro do front resolve quando a API é pequena.
- Cada projeto usa um Root Directory diferente.

## banco-e-arquivos-na-vercel
- A Vercel não tem banco próprio: você instala um parceiro, como o Neon, pelo Marketplace.
- A instalação cria as variáveis de conexão no projeto.
- Arquivos de usuário vão para o Vercel Blob, e nunca para o disco da função.
- Deixe função e banco na mesma região.

## tarefas-agendadas-na-vercel
- Um cron é uma linha no vercel.json com o caminho da função e o horário.
- O horário é sempre em UTC: some três horas ao de Brasília.
- No plano grátis, cada tarefa roda no máximo uma vez por dia, e dentro de uma hora de folga.
- Proteja a rota com CRON_SECRET, porque o endereço é público.

## vercel-cli
- vercel sozinho cria um preview; vercel --prod publica.
- vercel dev imita a plataforma no computador, e o modo local dispensa conta.
- vercel link liga a pasta a um projeto do painel.
- vercel env pull traz as variáveis para um arquivo local.

## variaveis-de-ambiente-na-vercel
- Escolha para quais ambientes o valor vale: produção, preview ou desenvolvimento.
- Config pode ser lida no painel depois; Secret, não.
- Deploy antigo guarda o valor antigo: depois de mudar, publique de novo.
- Rollback também traz de volta os valores daquela época.

## previews-e-rollback-na-vercel
- Cada push em uma branch cria um preview com endereço que não muda mais.
- Instant Rollback troca a vitrine sem construir de novo.
- No plano grátis, só dá para voltar para o deploy imediatamente anterior.
- Depois de um rollback, os novos pushes na main deixam de ir sozinhos para o domínio.

## dominio-na-vercel
- Adicione o domínio em Settings, Domains, e copie os registros que aparecem ali.
- Os valores variam por projeto: use os da sua tela, e não os de um tutorial.
- A Vercel sugere www junto com a raiz, com redirecionamento entre os dois.
- O certificado HTTPS sai sozinho quando o DNS confere.

## erros-comuns-na-vercel
- O código em maiúsculas na página de erro diz em qual parte procurar.
- 404 em tudo é pasta errada; 404 só no F5 é regra de SPA.
- 500 e 504 são da função: abra os Logs e chame a rota de novo.
- Deploy com Ready quer dizer que construiu, e não que funciona.

## cheat-sheet-da-vercel
- Importar, escolher Root Directory, cadastrar variáveis e publicar.
- vercel cria preview, vercel --prod publica.
- app.js com export default é o jeito seguro de publicar Express.
- Hobby é pessoal e não comercial.

## o-que-e-heroku
- Você envia o código, o Heroku descobre a linguagem, instala tudo e liga o programa.
- O programa roda em um dyno, um contêiner que reinicia ao menos uma vez por dia.
- Desde fevereiro de 2026, o Heroku está em manutenção: sem recursos novos, e sem data para acabar.
- Não existe mais plano grátis, e a conta pede cartão.

## dynos-e-precos-do-heroku
- Um dyno é um contêiner isolado que roda um comando seu.
- O Eco custa 5 dólares, divide mil horas entre os apps e dorme depois de 30 minutos parado.
- O Basic custa 7 dólares e não dorme.
- Mais de um dyno web ao mesmo tempo só a partir do Standard.

## procfile
- Cada linha do Procfile tem um nome, dois-pontos e o comando.
- Só o processo web recebe visitas da internet.
- O nome é Procfile, com P maiúsculo, sem extensão, na raiz do projeto.
- heroku local liga tudo no seu computador, lendo o arquivo .env.

## deploy-da-api-no-heroku
- A conta precisa de cartão antes de criar o primeiro app.
- heroku create faz o app e adiciona o destino heroku ao seu Git.
- git push heroku main envia, constrói e liga.
- Se a API está em uma subpasta, envie só ela com git subtree.

## deploy-do-front-no-heroku
- O Heroku não tem hospedagem estática: alguém precisa servir os arquivos.
- O pacote serve entrega a pasta dist e devolve index.html para as rotas do app.
- Ele precisa estar em dependencies, porque o Heroku remove o resto depois do build.
- Um front parado ocupa um dyno pago; em Netlify ou Vercel sairia de graça.

## deploy-do-heroku-pelo-github
- A ligação fica na aba Deploy do app, no painel.
- Você precisa ser administrador do repositório para ligar o automático.
- Marque a opção que espera o CI passar antes de publicar.
- A integração publica a raiz do repositório: monorepo pede outro caminho.

## docker-no-heroku
- O caminho padrão do Heroku é o buildpack; Docker é para quando ele não basta.
- Com heroku.yml, o Heroku constrói a imagem a cada git push.
- Com container:push, você constrói em casa e envia pronta.
- O contêiner também precisa escutar na porta da variável PORT.

## config-vars-do-heroku
- heroku config:set grava, heroku config mostra, heroku config:unset apaga.
- Cada mudança cria uma release nova e reinicia o app.
- Mude várias de uma vez, no mesmo comando.
- Add-ons criam as deles sozinhos, como DATABASE_URL.

## heroku-postgres
- O banco é um add-on: um comando cria e grava a DATABASE_URL.
- A conexão exige SSL; sem isso, o banco recusa.
- O menor plano tem 1 GB, 20 conexões e custa 5 dólares por mês.
- Backup não vem ligado nos planos Essential: agende você.

## redis-e-tarefas-agendadas-no-heroku
- O Redis do Heroku se chama Key-Value Store e usa o Valkey, um programa compatível.
- O plano mini não grava em disco: serve para cache, e não para dado que não pode sumir.
- O Scheduler roda um comando a cada 10 minutos, por hora ou por dia.
- O Scheduler pode falhar de vez em quando: a tarefa precisa aguentar.

## release-phase
- O comando release roda uma vez, depois do build e antes de a versão ir ao ar.
- Se ele falhar, a versão antiga continua atendendo.
- Ele também roda ao mudar config var, promover e voltar versão: precisa poder repetir.
- O limite é de uma hora.

## pipelines-e-review-apps
- Um pipeline junta apps do mesmo projeto em etapas: revisão, ensaio e produção.
- Promover leva o pacote já testado para a etapa seguinte, sem novo build.
- Review app é um app inteiro criado para um pull request, e é cobrado.
- Cada etapa tem as suas variáveis e o seu banco.

## logs-e-rollback-no-heroku
- heroku logs --tail mostra o que acontece agora.
- O Heroku guarda só as últimas 1.500 linhas: depois disso, some.
- heroku rollback cria uma versão nova, igual à antiga.
- O banco não volta: rollback mexe em código e variáveis.

## dominio-no-heroku
- Você cadastra o domínio no app e recebe um endereço terminado em herokudns.com.
- O www usa CNAME; o domínio raiz precisa de ALIAS ou ANAME.
- O Heroku não dá número IP: registro A não serve.
- O certificado sai sozinho depois de heroku certs:auto:enable.

## erros-comuns-no-heroku
- "Application error" na tela é genérico: a causa está no log.
- Códigos H vêm da porta de entrada; códigos R vêm do dyno.
- H10 é programa que caiu, H12 é demora, H14 é nenhum dyno ligado.
- R10 quase sempre é porta fixa no código.

## cheat-sheet-do-heroku
- Criar, configurar variáveis, enviar, ligar e olhar o log.
- Procfile na raiz, com P maiúsculo e sem extensão.
- O disco do dyno não guarda nada.
- Plataforma em manutenção desde fevereiro de 2026.

## o-que-e-o-mau
- O Mau publica aplicações NestJS na AWS sem você montar a AWS na mão.
- Ele foi feito para back-end: não hospeda o seu front.
- Você paga duas contas: a assinatura do Mau e o uso da AWS.
- Ele também cria bancos, filas, tarefas agendadas e workers.

## planos-e-custo-do-mau
- São três planos: Developer, Professional e Business.
- Pagando por ano, o valor do mês cai bastante.
- A conta da AWS é separada e depende do que você liga.
- Ao cancelar, a aplicação segue na AWS, mas sem o painel do Mau.

## preparar-a-api-nest-para-o-mau
- A porta vem de process.env.PORT, e a API escuta em 0.0.0.0.
- CORS aceita só o endereço do seu front.
- Uma rota de saúde diz à plataforma se a cópia está bem.
- Sem um .dockerignore seu, o arquivo .env entra na imagem.

## deploy-com-o-mau
- Você precisa do Docker rodando no seu computador.
- No Nest 12, o comando é nest deploy; nos anteriores, instale @nestjs/mau.
- O comando pede a chave e o segredo criados no painel.
- Rode na pasta que tem o nest-cli.json.

## o-que-o-mau-deploy-faz
- O comando confere o projeto, faz login, constrói, envia e troca a versão.
- Sem Dockerfile seu, ele usa um próprio com Node 24.
- Se outra pessoa publicou no meio, a opção on-conflict decide o que fazer.
- Em monorepo, passe o nome da aplicação.

## github-actions-com-o-mau
- No CI, instale o pacote @nestjs/mau e use mau deploy, que não faz perguntas.
- A chave e o segredo ficam nos segredos do GitHub.
- O deploy só roda se os testes passarem.
- Um deploy por vez evita que uma versão velha passe na frente.

## front-para-uma-api-no-mau
- O front vai para a Netlify ou a Vercel, e a API fica no Mau.
- VITE_API_URL recebe o endereço da API, com https.
- WEB_URL, na API, recebe o endereço do front, sem barra no final.
- Um redirecionamento no front dispensa o CORS.

## variaveis-de-ambiente-no-mau
- Variáveis da API ficam no painel do Mau, e não na imagem.
- MAU_KEY e MAU_SECRET são outra coisa: servem para publicar.
- Um valor passado por build-arg fica gravado na imagem.
- Conferir as variáveis ao ligar evita erro às três da manhã.

## bancos-e-filas-no-mau
- O banco é criado no painel e fica na sua conta da nuvem, cobrado pela AWS.
- A API recebe o endereço por uma variável.
- Worker é uma aplicação sem porta aberta, que trabalha pela fila.
- Tarefa agendada roda em horário marcado e desliga.

## logs-terminal-e-escala-no-mau
- Os logs aparecem no painel; em formato JSON ficam mais fáceis de buscar.
- mau ssh abre um terminal dentro do contêiner.
- mau access-logs gera um relatório dos acessos.
- Mais cópias só ajudam se a API não guarda nada na memória.

## erros-comuns-no-mau
- Os erros se dividem em três grupos: antes do build, no build e depois de publicar.
- Sem nest-cli.json na pasta, o comando nem começa.
- Construir a imagem em casa mostra o erro de build sem gastar um deploy.
- Se a versão nova não fica de pé, leia o log dela no painel.

## cheat-sheet-do-mau
- Requisitos: Node 20, Docker ligado, nest-cli.json na pasta e conta no Mau.
- nest deploy no terminal, mau deploy no CI.
- Front vai para outro lugar.
- Duas contas para pagar: Mau e AWS.

## o-que-e-a-square-cloud
- Você envia um zip com o projeto, e ela instala os pacotes e liga.
- O build não roda lá: você constrói no seu computador.
- Cobra em real, aceita Pix e não tem plano grátis.
- O mesmo plano roda várias aplicações, até acabar a memória contratada.

## planos-da-square-cloud
- O preço depende da memória total contratada.
- Um site ou API pede no mínimo 512 MB; um bot, 256 MB; um banco, 1 GB.
- Domínio próprio e banco gerenciado começam no plano Standard.
- Aplicação parada continua ocupando a memória reservada.

## arquivo-squarecloud-app
- Ele fica na raiz do que você envia, com linhas CHAVE=valor.
- Não pode haver espaço em volta do sinal de igual.
- SUBDOMAIN precisa existir já no primeiro envio de um site.
- VERSION aceita só recommended ou latest.

## deploy-da-api-na-square-cloud
- A API precisa ler PORT e HOST: lá valem 80 e 0.0.0.0.
- Entre na pasta da API, crie o squarecloud.app e rode squarecloud upload.
- O .env vai junto no zip se você não criar um squarecloud.ignore.
- O upload cria uma aplicação nova; para atualizar, use commit.

## api-nest-na-square-cloud
- Rode npm run build antes de cada envio.
- MAIN aponta para dist/main.js.
- Não use nest start lá: a CLI do Nest é devDependency.
- Vale para qualquer projeto em TypeScript, com ou sem Nest.

## deploy-do-front-na-square-cloud
- Site estático não precisa de servidor: MAIN aponta para o arquivo HTML.
- Você envia a pasta dist, e não o projeto.
- Em app de página única, o arquivo principal se chama spa.html.
- O squarecloud.app fica em public, para o Vite copiar para dist.

## nextjs-na-square-cloud
- O build roda em casa, e o servidor do Next roda lá.
- START=npm run start e RUNTIME=nodejs no lugar de MAIN.
- Reserve 1 GB de memória.
- NEXT_PUBLIC entra no build: defina antes de construir.

## cli-da-square-cloud
- O login abre o navegador: não há chave para copiar.
- A CLI descobre a aplicação pela linha ID do squarecloud.app.
- upload cria, commit atualiza.
- squarecloud zip mostra o que seria enviado, sem enviar.

## github-na-square-cloud
- A ligação direta publica a raiz do repositório, sem build e sem testes.
- Projeto em TypeScript precisa do GitHub Actions, que constrói antes.
- A aplicação precisa existir: o robô atualiza, não cria.
- A chave do robô deve valer só para aquela aplicação.

## variaveis-de-ambiente-na-square-cloud
- PORT, HOST e NODE_ENV já vêm definidos.
- squarecloud app env set grava uma ou várias.
- A mudança só vale depois de reiniciar.
- replace apaga tudo que você não listou.

## banco-na-square-cloud
- Banco gerenciado pede o plano Standard e reserva no mínimo 1 GB.
- A conexão usa um certificado, além do usuário e da senha.
- Ao criar, dá para ligar o banco à aplicação, e as variáveis entram sozinhas.
- Backup de aplicação não inclui o banco: são separados.

## dominio-na-square-cloud
- Domínio próprio começa no plano Standard, um por aplicação.
- O CNAME aponta para cname.squareweb.app.
- Um registro TXT prova que o domínio é seu.
- Se não validar em 24 horas, o domínio sai, e você adiciona de novo.

## atualizar-e-voltar-na-square-cloud
- commit manda arquivos para a aplicação que já existe.
- O código novo só roda depois do reinício.
- Arquivo que você apagou do projeto continua lá.
- Com --snapshot antes, um comando desfaz.

## erros-comuns-na-square-cloud
- Erro no envio vem com código; erro ao ligar aparece no console.
- No console, conserte o primeiro erro: os seguintes são consequência.
- Site offline quase sempre é porta ou endereço errado.
- Cannot find module é pacote em devDependencies ou build que não foi.

## cheat-sheet-da-square-cloud
- Construa em casa, envie o resultado.
- upload uma vez, commit sempre.
- PORT e HOST vêm do ambiente.
- .env no squarecloud.ignore.

## o-que-e-um-vps-da-hostinger
- VPS é uma máquina virtual com Linux, com acesso total de administrador.
- Front, API e banco podem morar juntos nela por um preço fixo.
- Atualização, firewall e backup são trabalho seu.
- Quase tudo que você aprende aqui vale em qualquer outro VPS.

## planos-do-vps-da-hostinger
- O preço da propaganda vale para o contrato de 24 meses, pago de uma vez.
- Na renovação, o valor por mês cerca de dobra: faça a conta com ele.
- KVM 1, com 4 GB, roda front, API e banco de um projeto pequeno.
- Há 30 dias para pedir o dinheiro de volta.

## criar-o-vps-na-hostinger
- Crie a chave SSH no seu computador antes de configurar.
- Escolha o data center no Brasil se o público está no Brasil.
- Ubuntu LTS é a escolha com mais tutoriais e suporte longo.
- Trocar o sistema depois apaga tudo que está na máquina.

## primeiro-acesso-ao-vps
- ssh root@IP abre um terminal dentro do servidor.
- Atualize o sistema antes de instalar qualquer coisa.
- Crie um usuário comum com sudo e use-o no dia a dia.
- Só desligue a senha depois de testar a entrada com chave em outra janela.

## firewall-no-vps-da-hostinger
- Abra só 22, 80 e 443: SSH, HTTP e HTTPS.
- São dois firewalls: o do painel, antes da máquina, e o ufw, dentro dela.
- Libere o SSH antes de ligar o ufw.
- Porta publicada pelo Docker passa por cima do ufw.

## dominio-no-vps-da-hostinger
- O registro A liga um nome a um número IPv4.
- Crie um para a raiz, um para www e um para a API.
- Apague os registros antigos com o mesmo nome.
- O nome certo no DNS vem antes do HTTPS.

## node-e-pm2-no-vps
- O Node do apt do Ubuntu é antigo: use o repositório do NodeSource.
- PM2 mantém a API ligada e religa se ela cair.
- pm2 save e pm2 startup fazem ela voltar depois de um reinício da máquina.
- A API escuta só em 127.0.0.1, e o Nginx fala com ela.

## nginx-no-vps
- O Nginx recebe tudo nas portas 80 e 443 e decide para onde vai.
- O front é uma pasta de arquivos; a API é um repasse para a porta 3000.
- try_files faz o F5 funcionar nas rotas do React.
- 502 quer dizer: o Nginx está bem, a API é que não respondeu.

## https-com-certbot-no-vps
- O certificado é grátis e vale por pouco tempo: a renovação precisa ser automática.
- O domínio já deve apontar para o VPS, e a porta 80 deve estar aberta.
- O Certbot altera o arquivo do Nginx sozinho.
- Um comando de ensaio confirma que a renovação vai funcionar.

## docker-no-vps
- Instale pelo repositório oficial do Docker, e não pelo pacote do Ubuntu.
- Entrar no grupo docker equivale a ser root: só para quem você confia.
- Publique portas em 127.0.0.1, ou o mundo alcança.
- Imagens antigas enchem o disco: limpe de tempos em tempos.

## front-api-e-banco-com-compose-no-vps
- Três serviços: web, api e banco. Só o web tem porta publicada.
- O Caddy entrega o front, repassa /api e cuida do certificado.
- Os contêineres se encontram pelo nome do serviço.
- Os dados do banco ficam em um volume, que sobrevive a atualizações.

## docker-manager-da-hostinger
- Ele aparece em VPS criado com o modelo de sistema que já traz o Docker.
- Um projeto é um arquivo Compose colado, enviado ou apontado por endereço.
- Cada contêiner tem log e terminal no navegador.
- Delete remove o projeto e os contêineres: faça backup antes.

## deploy-no-vps-com-github-actions
- O GitHub entra no VPS por SSH com uma chave feita só para isso.
- Um script no servidor faz a troca, e o fluxo só chama o script.
- O script confere a rota de saúde e desfaz se ela não responder.
- A identidade do servidor é fixada, para o robô não entrar na máquina errada.

## backup-no-vps-da-hostinger
- O backup semanal vem ligado e guarda as duas últimas cópias.
- O snapshot some depois de um dia: serve para antes de uma mudança.
- Restaurar pelo painel apaga tudo que veio depois.
- Tenha uma cópia do banco fora da Hostinger.

## erros-comuns-no-vps
- Siga o caminho do pedido: DNS, firewall, Nginx, API, banco.
- Timeout é porta fechada; refused é porta aberta sem ninguém.
- 502 é a API; 403 é permissão de pasta; 413 é tamanho.
- Disco cheio causa erros estranhos em todo lugar: confira cedo.

## cheat-sheet-do-vps-da-hostinger
- Ordem: acesso, firewall, domínio, programa, HTTPS, backup.
- Só as portas 22, 80 e 443 abertas.
- A API ouve em 127.0.0.1.
- Backup só conta depois de restaurado uma vez.

## comparacao-das-plataformas-de-deploy
- Front estático: Netlify ou Vercel, de graça.
- API sempre ligada, sem cuidar de servidor: Square Cloud ou Heroku.
- API Nest na AWS sem montar a AWS: Mau.
- Vários projetos por um preço fixo, com trabalho seu: VPS.

## trocar-de-plataforma-de-deploy
- Suba a casa nova antes de mexer na velha.
- Baixe o TTL do DNS um dia antes.
- O banco é a parte difícil: pare as escritas durante a cópia.
- Só desligue a antiga depois de uma semana sem visitas nela.

## checklist-do-deploy
- Antes: build limpo, variáveis, porta e segredos fora do Git.
- Durante: migração que aguenta as duas versões.
- Depois: abrir de verdade, em celular e sem estar logado.
- Sempre: saber como voltar antes de publicar.

## cheat-sheet-dos-deploys
- Cada plataforma tem um arquivo de configuração e um comando de publicar.
- A regra da SPA muda de nome, e o problema é sempre o mesmo.
- 404 é pasta ou regra; 502 e 503 são o programa.
- Todas têm log: comece por ele.

## mural-no-ar
- Front na Netlify, API e Postgres no VPS, com um endereço só para o navegador.
- Duas cópias da API permitem publicar sem parar.
- Uma versão quebrada é barrada e desfeita sozinha.
- Todos os números do projeto foram medidos em laboratório.

## mural-no-ar-arquitetura
- O domínio sabe o que é um aviso válido, e mais nada.
- A aplicação descreve as duas ações: publicar e listar.
- A infra fala com o mundo: HTTP, Postgres e memória.
- Só um arquivo conhece todas as peças e as encaixa.

## mural-no-ar-api
- Cada publicação leva uma chave única, criada no navegador.
- O banco recusa a segunda gravação com a mesma chave.
- /saude diz que o programa está ligado; /pronto diz que pode receber visitas.
- Erro de regra é 400; problema nosso é 503.

## mural-no-ar-publicacao
- Azul e verde são a mesma API, em dois contêineres.
- O Caddy pergunta /pronto a cada segundo e só manda visita para quem responde.
- O script troca uma cópia, espera ficar pronta e só então troca a outra.
- Falhou? As duas voltam para a versão anterior.

## mural-no-ar-falhas
- Cópia morta de repente: nenhum erro.
- Versão quebrada: barrada na primeira cópia e desfeita.
- Banco parado: erro 503 rápido, e volta sozinho.
- Com uma cópia só, a mesma troca deu dez erros e uma pausa de cinco segundos.

## mural-no-ar-desempenho
- Devolver os 100 mil avisos dava 21 MB por resposta e derrubou a API.
- Em páginas de 20, a resposta caiu para 3 KB.
- Guardar a resposta por um segundo dobrou os pedidos por segundo.
- Quem já tem a lista recebe 304, sem corpo nenhum.

## mural-no-ar-testes-e-entrega
- Nove testes sem Docker nem banco cobrem as regras e as rotas.
- A imagem é construída uma vez, no GitHub, com o nome do commit.
- O VPS só baixa a imagem e roda o script.
- O front é publicado pela Netlify, depois da API.
