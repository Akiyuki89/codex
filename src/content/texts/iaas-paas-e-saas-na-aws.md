> [!definicao]
>
> As três siglas respondem a uma pergunta: **quanto já vem pronto?** *Infrastructure as a Service* (máquina crua), *Platform as a Service* (lugar para pôr o código) e *Software as a Service* (o programa funcionando).

> [!analogia] O almoço
>
> Para almoçar, a Jandira pode **alugar a cozinha** e cozinhar; pode levar os ingredientes a uma **cozinha com cozinheiro**, que prepara do jeito dela; ou pode **sentar no restaurante** e pedir o prato. Nos três ela come. Muda quem lava a panela e quem escolhe o tempero.

```animacao
tres-almocos-aws
```

## Os três na AWS

| | IaaS | PaaS | SaaS |
|---|---|---|---|
| Você recebe | uma máquina com sistema | um lugar que roda o seu código | um programa pronto |
| Exemplo na AWS | [EC2](/conceitos/criar-a-primeira-instancia-no-ec2) | [Elastic Beanstalk](/conceitos/publicar-uma-aplicacao-no-elastic-beanstalk), [Lambda](/conceitos/aws-lambda) | [Amazon Connect](/conceitos/amazon-connect), [Quick Sight](/conceitos/paineis-com-amazon-quick-sight) |
| Você cuida de | sistema, atualizações, programa, dados | código e dados | usuários e dados |
| Você escolhe | tudo | linguagem e tamanho | quase nada |

## O meio do caminho

A vida real não cabe em três caixas. Um banco no [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) não é uma máquina sua nem um programa de escritório. É um **serviço gerenciado**: a AWS instala, copia e conserta; você cria as tabelas e escreve as consultas. Quase tudo o que a AWS tem de mais útil mora nesse meio.

## O mesmo site, em três níveis

**Quanto sobra para você**

```fluxo
EC2 | instalar, atualizar, vigiar, escalar e publicar
Beanstalk | enviar o código e escolher o tamanho
Lambda | enviar uma função
```

Descendo na lista, some trabalho e some liberdade. No EC2 você instala qualquer biblioteca do sistema. Na Lambda, a função tem prazo para terminar.

## Como escolher

```ramos
O que esta parte do sistema exige?
Um programa antigo que precisa de um sistema operacional específico -> IaaS, com EC2
Código meu, sem exigência estranha -> PaaS ou gerenciado, com contêiner ou função
Algo que todo mundo tem igual, como e-mail ou central telefônica -> SaaS
```

Comece pelo mais pronto que atenda. Subir de nível depois costuma ser **mais difícil** do que descer: quem montou a própria cozinha tem apego ao fogão.

> [!atencao] Gerenciado não quer dizer sem trabalho
>
> No banco gerenciado, a AWS faz a cópia de segurança. Ninguém na AWS vai notar que falta um índice, que a senha é `123456` ou que o disco está quase cheio. A lista do que sobra muda por serviço, e está em [como a divisão muda](/conceitos/como-a-divisao-muda-por-servico-na-aws).
