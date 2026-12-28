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
