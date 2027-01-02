> [!definicao]
>
> Passar na prova pede três coisas: entender os serviços, treinar o **tipo de pergunta** e chegar inteiro ao fim do tempo. Este artigo traz um método que usa pouco dinheiro e conta como é o dia.

> [!analogia] Aprender a nadar
>
> Assistir a vinte horas de vídeo sobre natação não ensina ninguém a nadar. Cinco idas à piscina rasa, com alguém corrigindo o braço, ensinam. O vídeo ajuda **depois** do primeiro engasgo, porque aí a pessoa sabe o que está procurando.

```animacao
piscina-rasa-aws
```

## O ciclo de um assunto

**Um assunto em três dias**

```fluxo
Ler | uma página desta trilha, ou da documentação
Fazer | criar, usar, quebrar de propósito e apagar
Explicar | em voz alta, sem olhar, para uma pessoa ou um caderno
Testar | dez questões do assunto
Anotar | só o que errou, e por quê
```

O terceiro passo é o que mais gente pula, e o que mostra o que você **não** entendeu.

## O caderno de erros

Para cada questão errada, escreva três linhas:

| | Exemplo |
|---|---|
| O que eu respondi | réplica de leitura |
| A palavra que ignorei | "continuar no ar sem perder dados" |
| A regra | sobreviver é Multi-AZ; ler mais é réplica |

Releia o caderno inteiro uma vez por semana. Em um mês, ele vale mais que qualquer resumo pronto, porque é o resumo dos **seus** buracos.

## Quanto espaçar

Rever no dia seguinte, depois de três dias, depois de uma semana, rende mais que rever cinco vezes no mesmo dia. Marque na agenda.

## Praticar sem susto na fatura

- Comece com o [nível gratuito](/conceitos/nivel-gratuito-o-que-esta-incluido-na-aws) e um [alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets).
- Use um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) para comandos e código.
- Apague tudo **no mesmo dia**. NAT Gateway, balanceador e banco cobram parados.

## Marcar

A prova pode ser em um centro ou em casa, com uma pessoa vigiando pela câmera. Em casa, a mesa precisa estar vazia, a sala fechada, e a internet estável. Se o seu computador é da empresa, teste antes: programas de segurança costumam bloquear o da prova.

Vai fazer em **inglês** e ele não é a sua língua? Há 30 minutos a mais, de graça. O pedido é feito **uma vez**, na sua conta de certificação, **antes** de marcar.

## No dia

- Documento com foto, com o nome igual ao do cadastro.
- As questões são de uma resposta ou de várias. Quando são várias, o enunciado diz **quantas**.
- **Não há desconto** por erro. Nunca deixe em branco.
- Dá para marcar e voltar.

## Gastar bem o tempo

```py ritmo.py
for nome, questoes, minutos in (("Foundational", 65, 90), ("Associate", 65, 130), ("Professional", 75, 180), ("Specialty", 65, 170)):
    primeira = minutos * 0.75 * 60 / questoes
    print(f"{nome:<14}{minutos * 60 / questoes:>5.0f} s por questão; para sobrar um quarto do tempo, {primeira:.0f} s")
```

O resultado:

```text saída
Foundational     83 s por questão; para sobrar um quarto do tempo, 62 s
Associate       120 s por questão; para sobrar um quarto do tempo, 90 s
Professional    144 s por questão; para sobrar um quarto do tempo, 108 s
Specialty       157 s por questão; para sobrar um quarto do tempo, 118 s
```

Reserve um quarto do tempo para as marcadas. Travou? Elimine duas, escolha uma, marque e siga.

## A nota

Ela vai de 100 a 1.000. O mínimo é 700 na Foundational, 720 na Associate, e 750 nas outras. É preciso passar **no total**, e não em cada assunto. O resultado costuma sair em poucos dias.

Reprovou? São **14 dias** de espera, e a prova é paga de novo. O relatório mostra em que assuntos você foi pior. Volte por ali, e não do começo.

> [!atencao] Simulado repetido engana
>
> Na terceira vez, você lembra da resposta, e a nota sobe sem você ter aprendido nada. Só conte a **primeira** vez em cada simulado. E, mesmo quando acertar, pergunte por que as outras três estão erradas.
