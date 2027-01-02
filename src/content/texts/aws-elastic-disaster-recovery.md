> [!definicao]
>
> O **AWS Elastic Disaster Recovery** (DRS) mantém na AWS uma cópia viva do **disco** de um servidor. Um agente instalado nele envia cada bloco gravado. No desastre, você escolhe um ponto no tempo, e a AWS liga uma máquina com aquele disco.

> [!analogia] O dublê de corpo
>
> No filme, o dublê passa meses estudando o ator: o jeito de andar, a cicatriz nova, o corte de cabelo de ontem. Ele não aparece na tela e ganha pouco enquanto espera. No dia em que o ator quebra a perna, o dublê entra com a **mesma cara de hoje**, e a cena continua.

```animacao
duble-de-corpo-aws
```

## Para quem ele existe

Um sistema moderno se reconstrói: imagem do contêiner, infraestrutura em código e uma réplica do banco. O DRS é para o outro tipo:

- o sistema da contabilidade instalado em 2014 em um Windows, que ninguém sabe reinstalar;
- o servidor no escritório da quitanda, que nem está na AWS;
- o programa de terceiros que só funciona naquela máquina, com aquela licença.

## Como funciona por dentro

**Do servidor à cópia**

```fluxo
Agente no servidor | lê cada bloco gravado no disco, sem reiniciar a máquina
Rede | os blocos viajam comprimidos e cifrados
Servidor de réplica | uma máquina pequena na AWS recebe os blocos de vários servidores
Discos de espera | um volume EBS para cada disco original
Pontos no tempo | fotos tiradas ao longo do caminho, para escolher a hora de voltar
```

No desastre:

**Do botão ao servidor no ar**

```fluxo
Escolher o ponto | o mais recente, ou o de antes do vírus
Converter | a AWS ajusta o disco para ligar no EC2
Ligar | no tamanho que você definiu antes
Conferir e trocar o DNS | o servidor tem outro endereço
```

A AWS fala em perda de **segundos** e volta em **minutos**. Na prática, um Windows com muitos serviços leva o tempo do próprio Windows.

## DRS, MGN ou Backup

| | DRS | [MGN](/conceitos/replicar-servidores-com-aws-mgn) | [AWS Backup](/conceitos/aws-backup) |
|---|---|---|---|
| Para quê | estar pronto para um desastre | mudar de vez para a AWS | guardar cópias por meses |
| Dura | para sempre | até a mudança acabar | pela retenção |
| Perda | segundos | segundos | o intervalo entre cópias |
| Volta | sim: devolve ao lugar de origem | não | restaura onde você mandar |

O DRS e o MGN usam a mesma técnica de cópia. Muda o objetivo.

## Quanto custa

São **US$ 0,028 por hora** por servidor copiado, o mesmo valor em todas as regiões, mais a estrutura de espera. Para três servidores com 300 GB no total:

```text a parte do DRS: 3 servidores o mês inteiro
3 x 0,028 x 730 = US$ 61,32
```

```text a estrutura de espera, com preços de São Paulo
servidor de réplica (um t3.small custa 2 t3.micro)  1.460 horas  US$     24,53
discos de espera                                         300 GB  US$     45,60
pontos no tempo (estimativa)                              90 GB  US$      6,12
------------------------------------------------------------------------------
Total do mês                                                     US$     76,25
```

As máquinas grandes só aparecem na conta durante o ensaio e o desastre. Compare com manter três servidores iguais ligados o mês todo, sem uso.

## Ensaiar sem medo

O **drill** liga cópias em uma rede separada. O servidor original continua, e a replicação também. Faça pelo menos duas vezes por ano:

1. Ligue as cópias na rede de ensaio, sem rota para a produção.
2. Entre em cada uma. O serviço subiu? O banco abriu?
3. Faça uma tarefa real, do começo ao fim.
4. Anote os minutos e desligue tudo.

O passo 1 é sério. Uma cópia fiel liga **achando que é a verdadeira**: ela envia e-mails, cobra cartões e conversa com os parceiros.

Este artigo foi escrito pela documentação. O emulador não tem o DRS, e nenhum servidor foi replicado.

## Quando não usar

```ramos
O DRS é a ferramenta certa?
O sistema roda em contêiner, com infraestrutura em código -> não: recrie na outra região
É um banco gerenciado, como RDS ou Aurora -> não: use réplica ou cópia de backup
O servidor é antigo, único e importante -> sim
O servidor já vai ser desligado este ano -> backup, e pronto
```

> [!atencao] O vírus também foi copiado
>
> A cópia contínua leva **tudo**, inclusive os arquivos cifrados por um criminoso às 2h. Recuperar "o mais recente" devolve o servidor já sequestrado. Por isso existem os pontos no tempo: escolha um de antes do ataque. Como eles duram poucos dias, mantenha também [cópias antigas e trancadas](/conceitos/backup-a-prova-de-sequestro-de-dados-na-aws).
