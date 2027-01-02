> [!definicao]
>
> Uma **conta da AWS** é, ao mesmo tempo, um limite de **segurança**, de **cotas** e de **fatura**. Dois sistemas na mesma conta ficam separados por políticas, que alguém pode errar. Em contas diferentes, ficam separados por **padrão**: nada atravessa sem permissão dos dois lados.

> [!analogia] Apartamentos e quartos
>
> Em uma casa, a porta do quarto tranca, mas todos usam o mesmo disjuntor e a mesma caixa-d'água. Uma panela esquecida enche a casa de fumaça. Em **apartamentos**, cada um tem o próprio registro, o próprio medidor e uma parede de concreto. O incêndio do 32 é problema do 32.

```animacao
apartamentos-e-quartos-aws
```

## O que a parede separa

| | Mesma conta | Contas diferentes |
| --- | --- | --- |
| Política mal escrita em testes | Alcança a produção | Para na porta |
| `terraform destroy` na pasta errada | Apaga tudo | Apaga só aquela |
| Teste de carga | Gasta a cota da Lambda da produção | Gasta a dele |
| "Quanto custa o sistema X?" | Depende de etiquetas | Uma linha da fatura |
| Chave vazada | A empresa | Um pedaço |

A linha da cota surpreende. As [1.000 execuções simultâneas](/conceitos/limites-que-aparecem-em-producao-na-aws) da Lambda são **por conta e região**. Um teste de carga no ambiente errado deixa o site sem fôlego, sem defeito nenhum no código.

## Por onde cortar

**A ordem que costuma dar certo**

```fluxo
1. Gestão separada de tudo | Ela não roda nada
2. Produção separada do resto | O corte que mais paga
3. Registros e segurança | Quem opera não apaga o rastro
4. Um sistema por conta | Quando há times ou dados sensíveis
5. Um cliente por conta | Só em casos especiais
```

Para a quitanda da Jandira, com quatro pessoas, os primeiros resolvem: **gestão**, **produção**, **testes** e uma conta de **registros**. São quatro contas.

O erro oposto também existe. Uma empresa de cinco pessoas com vinte contas passa a semana configurando acesso.

## Conta não é rede

Duas contas não são duas redes isoladas por mágica, nem uma exigência de redes diferentes. Dá para ter a VPC em uma conta e **emprestar** as sub-redes às outras, com o [AWS RAM](/conceitos/compartilhar-recursos-com-aws-ram). E uma conta pode ter cinco VPCs sem conversa.

## O que fica mais difícil

| Tarefa | Com uma conta | Com várias, a resposta é |
| --- | --- | --- |
| Entrar | Um login | [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center) |
| Ver logs | Um lugar | Conta de registros, trilha da organização |
| Publicar | Um papel | Um papel por conta, com o [mesmo pipeline](/conceitos/publicar-em-varias-contas-na-aws) |
| Ler dado de outro sistema | Uma política | [Papel ou política de recurso](/conceitos/assumir-um-papel-em-outra-conta-na-aws) |
| Conectar redes | Nada | Sub-rede emprestada ou [Transit Gateway](/conceitos/aws-transit-gateway) |

Tudo isso se resolve uma vez. Por isso se monta a [fundação](/conceitos/landing-zone-a-fundacao-de-uma-empresa-na-aws) antes de ter trinta contas.

## Quanto custa

Uma conta vazia custa **zero**. O que cresce são as peças repetidas em cada uma:

```text Conta do mês: três contas, cada uma com a sua saída para a internet
NAT Gateway, um por conta  2.190 horas  US$    203,67
Balanceador, um por conta  2.190 horas  US$     74,46
-----------------------------------------------------
Total do mês                            US$    278,13
```

```text Conta do mês: a mesma coisa com rede emprestada
NAT Gateway, um para as três    730 horas  US$     67,89
Balanceador, um por conta     2.190 horas  US$     74,46
--------------------------------------------------------
Total do mês                               US$    142,35
```

São preços de São Paulo de 1º de janeiro de 2027, e mudam. A conta ignora o tráfego e deixa um NAT por vez, quando o [recomendado](/conceitos/nat-gateway-na-aws) em produção é um por zona.

## Já tenho tudo em uma conta. E agora?

Não mude a produção. Ela é a parte difícil de mover. Faça o contrário:

1. Crie a organização a partir de uma conta **nova**, que será a de gestão.
2. Convide a conta atual. Ela vira "produção", com tudo no lugar.
3. Crie a de testes e **recrie** lá os ambientes que não são produção.
4. Apague da conta antiga o que era teste.

Sem dados para migrar e sem troca de endereço, isso leva dias, e não meses.

> [!nao] Contas por cliente
>
> Empresas que vendem software às vezes dão uma conta a cada cliente grande. É o isolamento mais forte, e exige automação séria. Os outros modelos estão em [silo, pool e ponte](/conceitos/modelos-de-isolamento-silo-pool-e-ponte-na-aws).

> [!atencao] O nome diz tudo
>
> `quitanda-producao` e `quitanda-testes`, nunca `aws-2`. No dia do incidente, às três da manhã, o nome da conta no canto da tela é a última barreira contra apagar a errada.
