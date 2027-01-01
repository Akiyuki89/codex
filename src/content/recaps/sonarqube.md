## o-que-e-analise-estatica
- Ela lê o código sem ligar o programa.
- Transforma o texto em uma árvore e procura desenhos ruins nela.
- Acha erros em caminhos que ninguém testou.
- Não sabe o que o programa deveria fazer.

## o-que-e-o-sonarqube
- São três peças: o scanner, o servidor e o banco.
- O scanner lê o código; o servidor guarda e compara.
- O quality gate resume tudo em passou ou não passou.
- Ele mostra o problema, a explicação e um exemplo de correção.

## edicoes-do-sonarqube
- A Community Build é gratuita.
- Ela analisa só a branch principal.
- Branches e pull requests começam na Developer.
- As pagas são cobradas por linhas de código.

## sonarqube-server-cloud-e-ide
- Server: você instala e cuida.
- Cloud: a Sonar cuida, e você envia o código.
- For IDE: uma extensão gratuita do editor.
- O modo conectado faz o editor seguir as regras do time.

## bugs-vulnerabilidades-e-code-smells
- Bug: o programa faz errado.
- Vulnerabilidade: alguém de fora tira proveito.
- Code smell: funciona, mas custa caro para mudar.
- No modo novo, os nomes são confiabilidade, segurança e manutenibilidade.

## security-hotspots
- Hotspot é uma pergunta; vulnerabilidade é uma afirmação.
- Uma pessoa revisa e diz se é seguro ali.
- Nas versões novas, eles viram issues comuns de segurança.
- Conhecer o termo ajuda a ler servidores e tutoriais antigos.

## divida-tecnica-no-sonarqube
- Cada problema tem um tempo estimado de conserto.
- A dívida é a soma desses tempos.
- Os juros são o tempo a mais que cada mudança leva.
- Dívida pequena e consciente não é pecado.

## codigo-novo-no-sonarqube
- Código novo é o que mudou desde um ponto combinado.
- O quality gate olha só para ele.
- O código velho não trava a entrega de ninguém.
- Como tudo muda um dia, o projeto inteiro melhora.

## o-que-o-sonarqube-nao-faz
- Não conhece a regra do seu negócio.
- Não executa o programa nem os testes.
- Não substitui a revisão de uma pessoa.
- Verde quer dizer "sem padrões ruins conhecidos", e só.

## requisitos-do-sonarqube
- Com 4 GB ele sobe; com 8 GB ele trabalha.
- Dois núcleos bastam para começar.
- Use SSD: a busca interna lê disco o tempo todo.
- Deixe sempre 10% do disco livre, no mínimo.

## sonarqube-com-docker-compose
- Um arquivo com dois serviços: banco e servidor.
- Volumes guardam o que não pode sumir.
- Escreva a versão exata, e nunca latest.
- A primeira subida leva um ou dois minutos.

## conectar-o-sonarqube-ao-postgresql
- Sem configurar nada, ele usa um banco de brinquedo.
- O de brinquedo não pode ser levado para o de verdade.
- Endereço, usuário e senha: três variáveis.
- O servidor cria as tabelas sozinho.

## ajustes-do-linux-para-o-sonarqube
- A busca interna abre muitos arquivos de uma vez.
- O Linux tem um limite baixo para isso.
- O ajuste é na máquina, e não no contêiner.
- Sem gravar em arquivo, ele some ao reiniciar.

## primeiro-acesso-ao-sonarqube
- O primeiro login é admin, com senha admin.
- Ele obriga a trocar a senha antes de continuar.
- Crie um usuário seu e guarde o admin.
- Todo mundo conhece a senha de fábrica.

## criar-o-primeiro-projeto-no-sonarqube
- Crie na tela ou deixe o scanner criar.
- A chave não deve mudar depois.
- Informe o nome certo da branch principal.
- O token aparece uma vez só.

## instalar-o-sonarscanner
- Java, C# e Gradle têm scanner próprio.
- Para o resto, serve o de linha de comando.
- Com npx ou Docker, não precisa instalar nada.
- Ele roda onde o código está.

## o-arquivo-sonar-project-properties
- Fica na raiz do projeto, e vai para o Git.
- Três linhas já bastam.
- O que está na linha de comando ganha do arquivo.
- O token nunca entra aqui.

## https-com-proxy-reverso-no-sonarqube
- O servidor não faz HTTPS sozinho.
- Nginx, Caddy ou Traefik cuidam do certificado.
- O relatório é grande: aumente o limite de envio.
- Diga ao SonarQube qual é o endereço público.

## usuarios-e-grupos-no-sonarqube
- Cada pessoa tem uma conta própria.
- Grupo é um time ou um papel.
- Todo mundo entra em sonar-users sozinho.
- Quem sai é desativado, e não apagado.

## permissoes-globais-e-por-projeto
- Global: mandar no servidor, nas regras e nos portões.
- Por projeto: ver, analisar, cuidar dos problemas.
- Administrar o servidor não dá acesso ao código privado.
- Dê o mínimo, e aumente se fizer falta.

## modelos-de-permissao-no-sonarqube
- O modelo vale na hora em que o projeto nasce.
- Um padrão no nome escolhe o modelo certo.
- Mudar o modelo não muda projetos antigos.
- Dá para aplicar de novo, em massa.

## tokens-do-sonarqube
- Token substitui a senha em scripts e no CI.
- O de projeto só analisa aquele projeto.
- O de usuário pode tudo o que a pessoa pode.
- Ele aparece uma vez, e tem prazo.

## login-com-github-e-gitlab-no-sonarqube
- O GitHub ou o GitLab confere a senha por você.
- A conta nasce no primeiro login.
- O endereço público do servidor precisa estar certo.
- Limite quem pode entrar pela organização.

## ldap-e-saml-no-sonarqube
- LDAP: o SonarQube pergunta ao diretório da empresa.
- SAML: outro sistema confere e manda um atestado.
- Com SAML, o SonarQube não vê a senha.
- Os dois existem na edição gratuita.

## projetos-privados-no-sonarqube
- De fábrica, projeto novo nasce público.
- Público mostra o código, e não só os números.
- Mude o padrão do servidor para privado.
- O padrão só vale para os próximos.

## proteger-o-servidor-sonarqube
- Ele guarda um mapa dos seus pontos fracos.
- Não precisa estar aberto para a internet.
- Login obrigatório, HTTPS e versão em dia.
- Poucos administradores, e tokens com prazo.

## analisar-javascript-e-typescript
- Um arquivo na raiz diz o que analisar.
- npx @sonar/scan faz a leitura.
- O SonarQube lê o seu tsconfig.json sozinho.
- Rode npm ci antes: sem os tipos, ele enxerga menos.

## analisar-java-com-maven-e-gradle
- Use o plugin do Maven ou do Gradle, não o scanner avulso.
- Compile antes: com os .class ele enxerga mais.
- A ordem é compilar, testar e analisar.
- Fixe a versão do plugin.

## analisar-python-com-sonarqube
- Informe a versão com sonar.python.version.
- Não deixe a pasta .venv entrar.
- pysonar é o scanner que vem pelo pip.
- A cobertura vem do coverage.py, em XML.

## analisar-csharp-e-dotnet
- São três passos: begin, build e end.
- Quem analisa é o próprio compilador.
- O token vai no begin e também no end.
- Não use sonar-project.properties aqui.

## incluir-cobertura-de-testes
- Primeiro os testes, depois a análise.
- Cada linguagem tem a sua propriedade.
- O relatório precisa ser do mesmo código.
- Sem relatório, a cobertura é zero.

## importar-relatorios-de-outras-ferramentas
- SARIF é o formato comum entre ferramentas.
- Há também um JSON próprio, para scripts seus.
- O problema entra com a etiqueta external.
- Ele só some quando a outra ferramenta parar de apontar.

## excluir-arquivos-da-analise
- Exclua o que é gerado ou de terceiros.
- Há quatro tipos de exclusão diferentes.
- Use o mais estreito que resolver.
- Exclusão no Git passa por revisão; na tela, não.

## ler-um-problema-e-corrigir
- Leia primeiro o porquê, e não só o título.
- Siga os passos numerados no código.
- Escreva um teste que mostre o defeito.
- Corrija, analise de novo e veja sumir.

## marcar-falso-positivo-ou-aceitar
- Falso positivo: o problema não existe.
- Aceito: existe, e decidimos conviver.
- Sempre escreva o motivo.
- NOSONAR cala a linha inteira, para sempre.

## sonarqube-for-ide
- É a antiga SonarLint, com outro nome.
- Funciona sozinha, sem servidor.
- No modo conectado, usa as regras do time.
- Ela não substitui a análise do CI.

## condicoes-do-quality-gate
- Uma condição tem medida, comparação e limite.
- Uma que falhe reprova o conjunto.
- As de código novo começam com new_.
- Mudança pequena é poupada de duas delas.

## definir-o-que-e-codigo-novo
- Versão anterior: para quem dá número às entregas.
- Dias: para quem entrega o tempo todo.
- Análise específica: para marcar um começo.
- Branch de referência: para comparar com a principal.

## github-actions-com-sonarqube
- Testes primeiro, análise depois.
- Baixe o histórico inteiro do Git.
- Token nos segredos, endereço nas variáveis.
- O servidor precisa ser alcançável pelo executor.

## gitlab-ci-com-sonarqube
- Use a imagem oficial do scanner.
- Esvazie o entrypoint dela.
- GIT_DEPTH igual a zero baixa o histórico.
- Passe a cobertura de um trabalho para o outro.

## jenkins-com-sonarqube
- withSonarQubeEnv entrega o endereço e o token.
- waitForQualityGate espera o veredito.
- Sem o webhook, a espera nunca acaba.
- Ponha sempre um prazo nela.

## azure-pipelines-com-sonarqube
- Prepare vem antes do build.
- Analyze vem depois dos testes.
- Publish traz o resultado para a tela do Azure.
- Use a versão 9 das tarefas.

## analisar-branches-e-pull-requests
- A gratuita analisa só a branch principal.
- As pagas comentam no pull request.
- Não mande a branch para o projeto principal.
- Linter e extensão do editor cobrem boa parte.

## bloquear-o-merge-quando-reprovar
- O SonarQube não bloqueia nada sozinho.
- A execução precisa sair com erro quando reprova.
- O repositório precisa exigir aquela execução.
- Deixe uma saída de emergência registrada.

## webhooks-do-sonarqube
- É um POST com um JSON, ao fim da análise.
- Com um segredo, ele vai assinado.
- Quem recebe precisa conferir a assinatura.
- Se ninguém atender em 10 segundos, ele desiste.

## como-uma-regra-do-sonarqube-funciona
- Cada regra tem uma chave, como javascript:S1764.
- Uma regra que dá positivo cria uma issue.
- A explicação vem junto: por que é ruim e como arrumar.
- Regra desligada não pergunta nada.

## quality-profiles
- Há um perfil por linguagem.
- Vêm três prontos, do mais enxuto ao mais completo.
- Para mudar, crie um perfil filho.
- Perfil diz o que procurar; quality gate diz o que reprova.

## ativar-desativar-e-ajustar-regras
- A mudança é no perfil, e vale para todos os projetos dele.
- Algumas regras têm parâmetros, como um limite.
- Desligue com um motivo escrito.
- O efeito aparece na próxima análise.

## heranca-entre-perfis
- O filho recebe tudo o que o pai tem.
- O filho pode ligar, ajustar e desligar.
- Regra nova no pai chega sozinha ao filho.
- Três níveis costumam bastar.

## severidade-e-impacto
- A gravidade vem da regra, e não do seu caso.
- No modo MQR há uma gravidade para cada qualidade.
- Ela define a nota de confiabilidade e a de segurança.
- Dá para mudar no perfil ou em uma issue só.

## regras-proprias-no-sonarqube
- Primeiro, procure: a regra pode já existir desligada.
- Modelo pronto com XPath serve para XML.
- Relatório de outra ferramenta serve para qualquer linguagem.
- Plugin em Java é o mais poderoso e o mais caro de manter.

## plugins-da-comunidade-do-sonarqube
- Acrescentam linguagens, regras e idiomas.
- Rodam dentro do servidor, com os mesmos poderes dele.
- Podem impedir o servidor de subir após uma atualização.
- Instale pouco, e anote por quê.

## analise-de-segredos-no-codigo
- Cada fornecedor tem um formato de chave reconhecível.
- Apagar a linha não apaga o histórico do Git.
- Segredo exposto se troca, e não se esconde.
- O melhor lugar para barrar é antes do commit.

## analise-de-infraestrutura-como-codigo
- Infraestrutura em arquivo também tem defeitos conhecidos.
- Dockerfile, Kubernetes e Terraform vêm na edição gratuita.
- As regras olham permissão, exposição e versão solta.
- O arquivo certo não prova que o ambiente está certo.

## notas-de-a-a-e
- Confiabilidade e segurança: vale o pior problema.
- Manutenibilidade: vale a dívida comparada ao tamanho.
- Um problema grave basta para derrubar a nota.
- Na API, A é 1.0 e E é 5.0.

## confiabilidade-seguranca-e-manutenibilidade
- Confiabilidade: faz o certo, sempre.
- Segurança: resiste a quem quer abusar.
- Manutenibilidade: outra pessoa consegue mudar.
- Um mesmo problema pode pesar em mais de uma.

## cobertura-de-linhas-e-de-condicoes
- Linha coberta é linha que algum teste executou.
- Condição coberta é caminho de um if percorrido.
- O SonarQube junta as duas em um número.
- Executar não é o mesmo que conferir.

## duplicacao-de-codigo
- Duplicar não quebra nada no dia da cópia.
- Quebra no dia em que só uma cópia é corrigida.
- O SonarQube compara sequências, e não só linhas iguais.
- Nem toda repetição deve virar uma função.

## complexidade-ciclomatica
- Começa em 1 e soma 1 a cada decisão.
- if, laço, case, && e || contam.
- Dá o tamanho do trabalho de testar.
- Não diz se o código é fácil de ler.

## complexidade-cognitiva
- Mede leitura, e não quantidade de testes.
- Cada nível de aninhamento custa mais.
- Uma sequência simples quase não pesa.
- O limite comum é 15 por função.

## indice-de-divida-tecnica
- É a dívida dividida pelo custo de escrever tudo.
- O custo padrão é de 30 minutos por linha.
- Até 5%, a nota é A.
- Serve para comparar projetos de tamanhos diferentes.

## acompanhar-a-evolucao-no-sonarqube
- A aba Activity guarda cada análise.
- Informe a versão do projeto, para marcar as entregas.
- Compare o projeto com ele mesmo.
- Uma mudança de regra também mexe na linha.

## metricas-que-viram-armadilha
- Medida que vira meta deixa de ser boa medida.
- Teste sem conferência sobe a cobertura e não protege.
- Nunca avalie pessoas por estes números.
- Mais de um número, lido junto, engana menos.

## onde-ficam-os-logs-do-sonarqube
- sonar.log conta quem ligou e quem caiu.
- web.log é da tela e da API.
- ce.log é de quem processa as análises.
- es.log é da busca.

## o-servidor-nao-sobe
- Espere dois minutos antes de concluir.
- Procure os primeiros erros, e não o último.
- Banco, memória, limite do Linux, disco e permissão.
- Não apague volumes para "resolver".

## falta-de-memoria-no-sonarqube
- O número 137 quer dizer que o sistema matou.
- OutOfMemoryError quer dizer que o heap encheu.
- O primeiro pede mais memória na máquina.
- O segundo pede mais heap para aquele processo.

## o-scanner-nao-conecta
- Teste com curl da mesma máquina do scanner.
- localhost dentro de um contêiner é o próprio contêiner.
- 401 é o token; 403 é a permissão.
- PKIX é certificado que o Java não conhece.

## cobertura-aparece-zerada
- Veja se o relatório existe antes da análise.
- Leia os avisos do scanner sobre ele.
- Compare os caminhos de dentro do arquivo.
- Propriedade com nome errado não dá erro.

## analise-presa-na-fila
- O scanner entrega; o servidor processa depois.
- A edição gratuita processa uma análise por vez.
- A tarefa falhada guarda o motivo.
- Cancelar não apaga o resultado anterior.

## quality-gate-nao-atualiza-no-ci
- Sem esperar, o CI fica verde sempre.
- Perguntar na hora devolve a resposta antiga.
- O arquivo report-task.txt diz qual tarefa esperar.
- Aumente o prazo só depois de olhar a fila.

## arquivos-que-nao-aparecem-na-analise
- Compare o número de arquivos lidos com o real.
- Quem está no .gitignore fica de fora.
- Arquivo de teste não entra na conta do código.
- Linguagem sem analisador também some.

## modo-debug-do-scanner
- Use -X, ou sonar.verbose=true.
- Grave em arquivo e procure, não role a tela.
- Leia antes o log normal: ele resolve a maioria.
- Apague os segredos antes de mostrar a alguém.

## organizar-varios-projetos-no-sonarqube
- Não existem pastas: existem etiquetas.
- Chave bem escolhida organiza sozinha.
- Todo projeto precisa de um time responsável.
- Projeto sem análise há um ano merece uma pergunta.

## monorepo-no-sonarqube
- Um projeto só mistura as notas de todo mundo.
- Separado, cada time vê e responde pelo seu.
- Cada pasta ganha a própria chave.
- A integração pronta com o GitHub para monorepo é paga.

## padrao-de-nomes-e-chaves-no-sonarqube
- A chave é única no servidor inteiro.
- O nome pode mudar quando quiser.
- Trocar a chave no arquivo cria outro projeto.
- Uma regra curta evita anos de confusão.

## portfolios-e-aplicacoes
- Aplicação: vários projetos entregues como um produto.
- Portfólio: muitos projetos, olhados de longe.
- Aplicação começa na Developer; portfólio, na Enterprise.
- Na gratuita, um script com a API resolve parte disso.

## quality-gate-por-tipo-de-projeto
- Um portão padrão serve à maioria.
- Crie outro só quando o risco for outro.
- Dê nome pelo motivo, e não pelo time.
- Mais de três portões viram confusão.

## acelerar-analises-grandes
- Meça as três partes: preparo, leitura e fila.
- Tirar arquivo gerado é o que mais rende.
- Guarde o cache do scanner entre execuções.
- Processar vários relatórios ao mesmo tempo é pago.

## adocao-em-codigo-legado
- Não tente zerar a lista.
- A primeira análise é só a linha de partida.
- Cobre apenas o que for novo.
- Separe as falhas graves de segurança e trate já.

## quando-mudar-de-edicao-do-sonarqube
- O motivo mais comum é ver o problema antes do merge.
- Conte as linhas antes de pedir preço.
- Compare também com o Cloud.
- Edição paga não conserta processo ruim.

## backup-do-banco-do-sonarqube
- O histórico, os usuários e as regras ficam no banco.
- O índice de busca é refeito sozinho.
- O backup pode ser feito com o servidor ligado.
- Backup que nunca foi testado é só esperança.

## versoes-lta-e-o-ciclo-de-lancamentos
- O número da versão é a data.
- Community Build: uma por mês, sem versão longa.
- Server: LTA é a que recebe correções por mais tempo.
- Na gratuita, correção de segurança é versão nova.

## planejar-a-atualizacao-do-sonarqube
- Leia as notas de todas as versões que vai pular.
- Há versões por onde é obrigatório passar.
- Ensaie em uma cópia, com o banco de verdade.
- Escolha um horário sem análises.

## atualizar-o-sonarqube-passo-a-passo
- Troque o número da imagem, nunca use latest.
- O servidor sobe esperando você autorizar a migração.
- A autorização é na página /setup.
- Confira versão, projetos e uma análise nova.

## voltar-atras-se-der-errado
- Versão antiga não abre banco já migrado.
- A volta é banco antigo mais programa antigo.
- O que foi analisado depois do backup se perde.
- Defina antes até que horas dá para desistir.

## limpeza-de-dados-antigos
- A limpeza acontece depois de cada análise.
- Quanto mais velho, menos pontos ficam.
- Problemas corrigidos somem depois de 30 dias.
- Análise com marca de versão dura mais.

## monitorar-o-servidor-sonarqube
- O estado responde UP, e a saúde responde GREEN.
- Fila que só cresce é o primeiro aviso.
- Com menos de 10% de disco, ele pode parar.
- Há números prontos para o Prometheus.

## atualizar-plugins-e-regras
- Os analisadores vêm junto com o servidor.
- Os perfis de fábrica mudam a cada versão.
- Veja o registro de mudanças do perfil.
- Plugin de terceiro se confere um por um.

## usar-a-web-api-do-sonarqube
- A tela do SonarQube usa a mesma API.
- O token vai no lugar do usuário, sem senha.
- As respostas vêm em páginas.
- Há uma lista de todas as chamadas dentro do servidor.

## criar-projetos-por-script
- Clicar cinco telas por projeto gera cinco jeitos diferentes.
- O script confere o nome antes de criar.
- Rodar duas vezes não pode dar erro.
- O token nasce só para aquele projeto.

## badges-no-readme
- É uma imagem gerada pelo servidor.
- Mostra o quality gate ou uma métrica.
- Projeto privado pede um token próprio do selo.
- Só aparece para quem alcança o servidor.

## relatorio-para-a-lideranca
- Ninguém decide nada com 1.240 code smells.
- Mostre a direção, e não a foto.
- Traduza para tempo, risco ou dinheiro.
- Termine com um pedido claro.

## convencer-o-time-sem-brigar
- Comece por uma dor que o time já tem.
- Nunca comece bloqueando a entrega.
- Quem reclama costuma ter razão em parte.
- Mostre o erro que ela teria evitado.

## sonarqube-com-eslint
- Os dois se sobrepõem em parte, e tudo bem.
- Estilo e formatação ficam fora do SonarQube.
- Combine quem manda em cada assunto.
- Dá para mostrar o ESLint dentro do SonarQube.

## revisar-codigo-gerado-por-ia
- A IA escreve com confiança, certa ou errada.
- Os erros são os de sempre, em maior quantidade.
- Mudança grande demais ninguém revisa de verdade.
- Quem aceitou o código responde por ele.

## caso-api-em-nestjs-do-zero-ao-quality-gate
- Comece pelos testes, e só depois ligue o SonarQube.
- A primeira análise vira a linha de partida.
- Olhe também o que o portão deixou passar.
- Conserte o motivo, e não o número.

## caso-reduzir-a-divida-de-um-projeto-antigo
- Primeiro fotografe o que ela faz hoje.
- Mude a forma, e nunca a regra ao mesmo tempo.
- Passos pequenos, com o teste rodando entre eles.
- Meça antes e depois.

## cheat-sheet-do-sonarqube
- Propriedades mais usadas do scanner.
- Uma linha de análise para cada linguagem.
- Chamadas úteis da API.
- O que fazer quando dá errado.

## analise-com-sonarqube
- Lê o código sem executá-lo e aponta defeitos, vulnerabilidades e trechos difíceis de manter.
- O scanner precisa do histórico completo do Git, e a cobertura vem de um relatório dos seus testes.
- Não substitui teste nem revisão.

## quality-gate
- Resume a análise em aprovado ou reprovado. O padrão olha o código novo.
- Cobertura diz que a linha rodou, e não que o resultado foi conferido.
- Há falsos positivos: alguém precisa avaliar.

## marcenaria-com-sonarqube
- O código antigo tem problemas, quase nenhum teste, e funciona.
- Ninguém vai parar tudo para arrumar, e o projeto não pede isso.
- O portão olha só para o código novo: zero problemas e 80% testado.
- Medimos também o que a ferramenta não vê, com doze defeitos plantados.

## marcenaria-com-sonarqube-arquitetura
- O servidor guarda e julga, o analisador lê o código, e os testes medem a cobertura.
- Projeto, portão e chave são criados por um roteiro que pode rodar de novo.
- Duas opções de fábrica deixariam passar o que queremos pegar.
- A chave da esteira só serve para um projeto.

## marcenaria-com-sonarqube-portao
- Código novo é tudo o que mudou desde a versão anterior.
- As condições são zero problemas novos, 80% de cobertura nova e pouca repetição.
- O legado passou com seis problemas e 33% de cobertura, porque nada nele é novo.
- A versão corrigida abriu o portão sem ninguém tocar no código antigo.

## marcenaria-com-sonarqube-regra-da-casa
- As regras de fábrica conhecem a linguagem, e não conhecem o seu negócio.
- A regra nova diz que dinheiro com número quebrado precisa de arredondamento.
- Ela roda no ESLint, e o SonarQube recebe os achados e os soma ao portão.
- A regra tem teste, com casos que ela deve acusar e casos que deve absolver.

## marcenaria-com-sonarqube-o-que-ela-erra
- Plantamos doze defeitos reais e seis funções corretas com cara suspeita.
- O conjunto pequeno achou três defeitos e fez um alarme falso.
- O completo achou quatro defeitos e fez três alarmes falsos.
- Os oito que escaparam dependem da regra do negócio, de duas pessoas ao mesmo tempo ou de seguir um valor.

## marcenaria-com-sonarqube-entrega
- O portão entra em três semanas: primeiro mostra, depois avisa, e só então fecha.
- A esteira precisa da história inteira do Git para saber o que é novo.
- O número que importa acompanhar é a dívida ao longo do tempo, e ela não pode subir.
- O banco do servidor precisa de cópia, porque é nele que mora a história.
