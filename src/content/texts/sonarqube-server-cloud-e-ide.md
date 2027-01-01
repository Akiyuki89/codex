> [!definicao]
>
> São três produtos da mesma família. O **SonarQube Server** roda em uma máquina sua. O **SonarQube Cloud** roda na máquina da Sonar. O **SonarQube for IDE** é uma extensão do editor, que avisa **enquanto você digita**.

> [!analogia] Oficina, concessionária e o painel do carro
>
> Ter **oficina própria** dá controle: as ferramentas são suas, e o aluguel também. Levar à **concessionária** poupa a dor de cabeça, mas o carro dorme lá. E a **luz do painel** acende na hora em que o óleo baixa, muito antes de qualquer revisão. Quem espera a revisão para olhar a luz do óleo paga um motor.

```animacao
luz-do-painel-sonar
```

## Lado a lado

| | Server | Cloud | For IDE |
| --- | --- | --- | --- |
| Onde roda | Sua máquina | Nuvem da Sonar | Seu editor |
| Quem atualiza e faz backup | Você | A Sonar | Ninguém: é uma extensão |
| O código sai da empresa | Não | O scanner envia o relatório, com os trechos | Não |
| Branches e pull requests | Nas edições pagas | Sim | Não se aplica |
| Guarda histórico | Sim | Sim | Não |
| Quando avisa | Na análise | Na análise | Ao digitar |

O Cloud tem um plano gratuito com limites. Eles mudam, e a página de planos da Sonar é o lugar para conferir.

## Os nomes de antes

| Nome antigo | Nome atual |
| --- | --- |
| SonarQube Community Edition | SonarQube Community Build |
| SonarQube | SonarQube Server |
| SonarCloud | SonarQube Cloud |
| SonarLint | SonarQube for IDE |

## Por que usar a extensão mesmo tendo servidor

Um erro custa mais caro quanto mais tarde aparece:

**O preço do mesmo erro**

```fluxo
No editor: você conserta em um minuto
Na análise do CI: volta ao código, corrige, envia de novo
Na revisão: outra pessoa para o que fazia
Em produção: o cliente descobre primeiro
```

## O modo conectado

Sozinha, a extensão usa as regras **dela**. O servidor usa as **do time**. Sem combinar, o editor fica verde e o servidor reprova.

O **modo conectado** liga os dois: a extensão passa a seguir as regras, as exclusões e os "isto é falso positivo" do servidor. Funciona no VS Code, no IntelliJ, no Visual Studio e no Eclipse. O passo a passo está em [SonarQube for IDE](/conceitos/sonarqube-for-ide).

```ramos
Por onde começar?
Quero melhorar hoje, sem pedir nada a ninguém -> For IDE
O projeto é aberto, no GitHub -> Cloud
O código não pode sair da empresa -> Server
O time já tem servidor -> Server, mais a extensão em modo conectado
```

> [!nao] Um não lê o outro
>
> Um projeto no Cloud não aparece no Server, e vice-versa. São dois sistemas separados, com usuários e tokens próprios. Escolha um para cada projeto.

> [!atencao] A luz do painel
>
> Server é a sua oficina, Cloud é a da marca, e a extensão é a luz que acende na hora. Use a luz sempre, com qualquer das oficinas.
