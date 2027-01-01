> [!definicao]
>
> **Análise de pull request** examina só o que a mudança traz e escreve o resultado **na própria página** do GitHub ou do GitLab, antes do merge. Ela começa na edição **Developer**, e existe também no SonarQube Cloud. Na **Community Build**, não.

> [!analogia] Provar antes de servir
>
> O cozinheiro que prova a sopa **na panela** conserta o sal com uma colher de água. O que só descobre quando o prato chega à mesa tem que pedir desculpas. Se você não pode pagar alguém para provar toda panela, pelo menos dê uma **colher** a cada cozinheiro.

```animacao
provar-a-sopa-sonar
```

## O que as pagas fazem

**Um pull request na edição Developer**

```fluxo
Alguém abre o pull request
O CI analisa só as linhas que mudaram
O portão do código novo dá o veredito
O SonarQube comenta na página, com os links
O merge fica bloqueado se reprovar
```

O scanner descobre a branch e o número do pull request pelas variáveis do CI. Você quase não configura nada.

## O que acontece na gratuita

Peça uma branch, e ela recusa:

```bash
sonar-scanner -Dsonar.branch.name=minha-mudanca
```

```text saída
To use the property "sonar.branch.name" and analyze branches, Developer Edition or above is 
required.
```

## O erro comum: analisar a branch no mesmo projeto

Sem a opção, o scanner aceita, e é pior: ele grava a **sua branch** por cima do resultado da principal. Dois pull requests abertos, e o painel muda de ideia a cada envio. O histórico vira uma mistura de coisas que talvez nunca entrem.

## Como chegar perto, sem pagar

| Caminho | Pega antes do merge? | Trabalho |
| --- | --- | --- |
| Extensão do editor, em modo conectado | Sim, na máquina de cada um | Pouco |
| ESLint com `eslint-plugin-sonarjs` no pull request | Sim, para JavaScript | Pouco |
| Analisar a principal **a cada** merge, e consertar na hora | Não, mas em minutos | Nenhum |
| Um projeto temporário por pull request | Sim, com ressalvas | Médio: precisa criar e apagar |
| SonarQube Cloud, para projeto aberto | Sim | Pouco |

O projeto temporário compara mal: sem passado, **tudo** nele é novo. Serve para ver a lista, e não para julgar a mudança.

```ramos
Qual faz sentido?
Projeto de código aberto -> SonarQube Cloud
Time pequeno, JavaScript -> ESLint no pull request, e a gratuita na principal
Time grande, várias linguagens -> Faça a conta da Developer
Alguém sugeriu o plugin da comunidade -> Leia antes sobre os riscos de plugins
```

> [!nao] Verde na principal é o que vale
>
> Com a gratuita, combine: se a principal ficar vermelha, consertar é a **primeira** tarefa de quem fez o último merge. Com essa regra cumprida, a diferença para a versão paga encolhe bastante.

> [!atencao] Uma colher para cada um
>
> Provar na panela é melhor do que desculpar-se na mesa. Sem o provador oficial, distribua colheres.
