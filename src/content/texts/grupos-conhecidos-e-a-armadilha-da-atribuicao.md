> [!definicao]
>
> **Atribuição** é dizer **quem** fez um ataque. Tem níveis: “foram as mesmas ferramentas”, “foi o mesmo grupo”, “foi esta pessoa, a mando daquele país”. Cada degrau exige muito mais prova do que o anterior.

> [!analogia] Quem riscou a parede?
>
> A parede da sala está riscada de **giz vermelho**. O giz vermelho está na mochila da **Bia**. Caso encerrado? A mãe olha melhor. O risco está a um metro e sessenta do chão, e a Bia tem **um metro e dez**. E o giz foi parar na mochila **hoje**. Alguém riscou e ainda deixou uma pista para acusar a irmã. Antes de descobrir quem foi, a mãe faz o útil: limpa a parede e **guarda o giz no alto**.

```animacao
quem-riscou-a-parede-cy
```

## Um caso real

Em 9 de fevereiro de 2018, a abertura das Olimpíadas de Inverno de PyeongChang teve sistemas derrubados por um programa destrutivo, o **Olympic Destroyer**.

| Momento | O que se disse |
| --- | --- |
| Primeiros dias | Trechos parecidos com os de um grupo ligado à **Coreia do Norte** |
| Março de 2018 | A Kaspersky mostra que uma dessas marcas foi **forjada** |
| Outubro de 2020 | Os Estados Unidos acusam seis oficiais da inteligência militar **russa** |

A marca era o *Rich header*, um trecho que a ferramenta de compilação deixa no arquivo. Ele batia com o do outro grupo. Só que **não combinava** com o resto do programa: tinha sido [copiado de propósito](https://securelist.com/the-devils-in-the-rich-header/84348/).

A [acusação formal](https://www.justice.gov/archives/opa/pr/six-russian-gru-officers-charged-connection-worldwide-deployment-destructive-malware-and) saiu mais de **dois anos e meio** depois, com poderes de investigação de um Estado. A Rússia negou. E acusação não é condenação.

## Por que é tão difícil

- **Pistas técnicas se copiam:** idioma, horário, trechos de código
- **Ferramentas se compram:** vinte grupos usam o mesmo programa
- **Máquinas de passagem:** o endereço é de outra vítima
- **Você vê um pedaço:** só o que aconteceu na sua rede

O endereço de um país nos seus registros mostra por onde o tráfego **passou**. Não mostra quem estava sentado ao teclado.

## A confusão dos nomes

Cada empresa agrupa pelo que **ela** viu e dá o seu nome:

| Microsoft | CrowdStrike |
| --- | --- |
| Midnight Blizzard | Cozy Bear |
| Volt Typhoon | Vanguard Panda |

Em junho de 2025, as duas [anunciaram um trabalho conjunto](https://www.microsoft.com/en-us/security/blog/2025/06/02/announcing-a-new-strategic-collaboration-to-bring-clarity-to-threat-actor-naming/) para mapear equivalências. É um dicionário, e não um nome único: os conjuntos nem sempre coincidem por inteiro. O [ATT&CK](https://attack.mitre.org/groups/) também lista os apelidos de cada grupo.

## Dizer com cuidado

| Em vez de | Escreva |
| --- | --- |
| “Foi o grupo X” | “O comportamento lembra o descrito para o grupo X. Confiança baixa: três técnicas em comum, todas frequentes” |
| “Veio da China” | “O acesso partiu de um endereço registrado na China. Isso não indica o autor” |
| “Ataque de Estado” | “Não temos elementos para dizer quem foi” |

A última frase é **profissional**. Diga sem vergonha.

## Quando o nome ajuda

| Situação | Ajuda? |
| --- | --- |
| Escolher o que caçar primeiro | Sim: o grupo mostra os próximos passos **prováveis** |
| Fechar a porta de entrada hoje | Não |
| Falar com a polícia | Entregue **fatos e registros**. A conclusão é dela |
| Falar com a imprensa | Não arrisque |

**A ordem que funciona**

```fluxo
O que aconteceu?
Como aconteceu?
Como impedir de novo?
Só então: quem costuma agir assim?
```

- [ ] Nossos relatórios separam fato, hipótese e confiança
- [ ] Toda atribuição tem ao menos uma explicação alternativa escrita
- [ ] Nenhum nome de grupo sai da casa sem revisão
- [ ] Usamos o nome para **priorizar**, nunca para adiar o conserto

> [!nao] Acusar em público
>
> Um nome errado pode atingir inocentes, atrapalhar a investigação e virar processo. Comunique o que houve com os dados das pessoas. Isso, sim, elas precisam saber.

> [!atencao] “Ataque sofisticado” costuma ser desculpa
>
> Um grupo famoso pode ter entrado por uma senha repetida. O nome assusta e tira o olho da causa, que quase sempre é simples e tem conserto.
