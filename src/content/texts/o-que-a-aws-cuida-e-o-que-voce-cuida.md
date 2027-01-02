> [!definicao]
>
> Segurança na AWS tem **dois donos**. A AWS cuida da segurança **da** nuvem (prédios, máquinas, rede). Você cuida da segurança **na** nuvem (dados, permissões, configuração).

> [!analogia] O cofre do banco
>
> O banco garante a parede, o alarme e o guarda. Se a Jandira deixa **a chave do cofre dela** em cima do balcão e alguém leva as joias, o banco não errou. Parede nenhuma protege de chave esquecida.

```animacao
cofre-do-banco-aws
```

## A linha

| A AWS cuida | Você cuida |
|---|---|
| prédio, energia, portaria | quem entra na **sua conta** |
| máquina física e disco queimado | o que fica **público** ou fechado |
| separar um cliente do outro | senha, segunda etapa e chaves |
| rede entre datacenters | portas abertas nos seus servidores |
| o programa dos serviços gerenciados | atualizar o sistema das **suas** máquinas |
| apagar disco antes de descartar | cópia de segurança e **teste** dela |

## De quem foi?

```ramos
Um arquivo de clientes apareceu na internet. Por quê?
O bucket foi aberto ao público -> Seu lado
Uma chave foi parar no GitHub -> Seu lado
Uma falha no servidor que você não atualizou -> Seu lado
Alguém invadiu o prédio e levou o disco -> Lado da AWS, e o disco está cifrado
```

Nos casos que viram notícia, o motivo está quase sempre nas três primeiras linhas. A boa notícia: são as que **você** consegue evitar.

## Três coisas que nunca mudam de dono

Não importa o serviço, estas são suas:

1. **Os dados**: o que guardar, por quanto tempo, quem pode ver.
2. **As identidades**: quem existe na conta e [o que pode fazer](/conceitos/menor-privilegio-na-pratica-na-aws).
3. **A configuração**: cada opção ligada ou desligada.

O resto da linha sobe e desce conforme o serviço: veja [como a divisão muda](/conceitos/como-a-divisao-muda-por-servico-na-aws).

## "Mas a AWS é certificada"

A AWS tem dezenas de certificações, e você baixa os relatórios no serviço **AWS Artifact**. Elas dizem que **a parte dela** está em ordem. Seu sistema pode rodar em cima de tudo isso com senha `admin`. Quando um auditor pergunta, mostre os dois: o relatório da AWS e a prova do que você faz.

## Por onde começar

Cinco medidas fecham a maior parte dos buracos do seu lado:

- segunda etapa no [root](/conceitos/usuario-root-e-mfa-na-aws) e em todo mundo;
- nenhuma [chave fixa](/conceitos/credenciais-a-ordem-de-busca-na-aws);
- bloqueio de acesso público do S3 **na conta inteira**;
- [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) e [GuardDuty](/conceitos/amazon-guardduty) ligados;
- uma restauração de backup testada por mês.

> [!atencao] "Está na nuvem, está seguro"
>
> A nuvem dá **ferramentas** melhores que as de um servidor na sala. Elas vêm desligadas ou no mínimo, porque a AWS não sabe o que o seu sistema precisa. Seguro é quem liga, confere e mantém.
