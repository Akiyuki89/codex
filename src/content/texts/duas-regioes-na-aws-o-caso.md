> [!definicao]
>
> Uma **região** da AWS é um conjunto de centros de dados em uma parte do mundo. Ela já é feita de várias **zonas** separadas, e perder uma zona quase não se nota em um sistema bem montado. Este projeto trata do caso raro: a região inteira com problemas.

> [!analogia] A padaria com filial
>
> O forno quebrou: usa-se o outro forno, na mesma cozinha. Faltou luz no **bairro**: nenhum forno ajuda. Aí vale a filial em outro bairro. Mas ela só serve se tiver a receita de hoje, farinha no estoque e alguém que já abriu aquela porta **antes** do apagão.

```animacao
padaria-com-filial-aws
```

## O caso

A quitanda vende para 40 lojas, e uma hora parada na sexta custa caro. O contrato com as lojas pede:

| Pergunta | Nome técnico | Resposta do negócio |
|---|---|---|
| Quanto tempo podemos ficar fora? | **RTO** | 15 minutos |
| Quanto dado podemos perder? | **RPO** | até 5 segundos de pedidos |

Quem responde a isso é a Jandira, e não a engenharia. "Nada e nunca" também é uma resposta possível, só que com outro preço.

## Quanto vale a segunda região

| Estratégia | O que fica ligado do outro lado | Volta em | Custo extra |
|---|---|---|---|
| Cópia de segurança | nada, só os backups | horas | pequeno |
| Chama piloto | o banco; os programas, desligados | dezenas de minutos | o do banco |
| **Reserva morna** | tudo, em tamanho pequeno | minutos | perto de metade |
| Ativo nas duas | tudo, em tamanho cheio | segundos | perto do dobro |

Quinze minutos pedem a **reserva morna**. Ligar servidores do zero durante uma pane é arriscado: muita gente tenta o mesmo ao mesmo tempo, e pode faltar máquina.

## O desenho

**Um dia normal**

```fluxo
Route 53 | o nome aponta para São Paulo
Balanceador e ECS em São Paulo | atendem todo mundo
Aurora em São Paulo | grava; a Virgínia acompanha, com menos de um segundo de atraso
DynamoDB | carrinhos gravados nas duas
Virgínia | duas cópias de cada serviço, conferidas a cada minuto
```

## As decisões

| Pergunta | Escolha | Por quê |
|---|---|---|
| As duas gravam? | só uma, para pedidos e pagamentos | duas gravando o mesmo estoque vendem a última cesta duas vezes |
| A troca é automática? | o tráfego pode ser; o **banco** pede uma pessoa | trocar o banco por alarme falso perde pedidos à toa |
| Qual região? | Virgínia | tem tudo; em troca, fica a uns 120 ms e em outro país |
| Os dados podem sair do Brasil? | resposta por escrito | a LGPD permite, com condições; o contrato das lojas também precisa permitir |

A última linha não é detalhe. Duas regiões mudam **onde moram** os dados das pessoas, e isso entra no aviso de privacidade.

## O que costuma ser esquecido

O banco e os servidores todo mundo lembra. Na hora, falta o resto:

- **segredos** e chaves de criptografia, que são de cada região;
- **imagens** dos contêineres, guardadas só no ECR de São Paulo;
- **limites da conta**: a Virgínia nova aceita poucas máquinas até você pedir mais;
- o **certificado** do balanceador;
- serviços de fora, que só liberam os endereços de São Paulo;
- o painel e os alarmes, que estavam... em São Paulo.

Replique tudo isso **agora**, e use o Terraform com a região como variável, para que as duas nunca se afastem.

## A conta do que é extra

```text um mês de reserva morna
banco que acompanha                                       730 horas  US$    320,35
Aurora, guardar                                              200 GB  US$     38,00
cópia de dados                                               150 GB  US$     20,70
metade do tamanho                                   1.460 vCPU-hora  US$     81,32
Fargate, memória (ARM)                                2.920 GB-hora  US$     17,87
Application Load Balancer, ligado                         730 horas  US$     24,82
Route 53, opção extra da verificação (HTTPS, 10 s)       2 recursos  US$      2,00
CloudWatch Logs, receber                                      10 GB  US$      9,00
----------------------------------------------------------------------------------
Total do mês                                                         US$    514,07
```

Os preços são de São Paulo, em janeiro de 2027. Na Virgínia, quase tudo custa menos, então a conta real fica abaixo desta.

Compare com o custo de uma hora parada, vezes a chance de ela acontecer. Para muitas empresas pequenas, o melhor negócio é outro: várias zonas, backup em outra região e um roteiro escrito.

## O que foi testado

O Terraform planeja 11 recursos nas duas regiões. A troca foi **simulada** com aritmética. Nenhum banco global foi criado.

A seguir, [os dados e o tráfego](/conceitos/duas-regioes-na-aws-dados-e-trafego-nas-duas-regioes).

> [!atencao] A causa mais comum não é a região
>
> A maioria das quedas vem de uma publicação ruim ou de uma configuração errada. Se o mesmo erro vai para as duas regiões ao mesmo tempo, a segunda não salva ninguém. Publique em uma, espere, e só então na outra.
