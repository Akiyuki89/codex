> [!definicao]
>
> **Triagem** é a primeira leitura de um alerta. O objetivo é decidir **rápido e com motivo**: é real? É grave? Quem age, e quando?

> [!analogia] A enfermeira do pronto-socorro
>
> Na porta do **pronto-socorro**, a enfermeira não cura ninguém. Ela olha, pergunta, mede e põe uma **pulseira colorida**. Quem está sem ar passa na frente de quem torceu o dedo, mesmo tendo chegado **depois**. Ela anota **por quê**. E se o dedo torcido começar a suar frio, ela **muda** a cor.

```animacao
enfermeira-do-pronto-socorro-cy
```

## Cinco perguntas, sempre iguais

**Dez minutos por alerta**

```fluxo
O que a regra viu, exatamente?
Quem e qual máquina? É importante?
Isso é normal para ela?
O que aconteceu antes e depois?
Decido: fechar, vigiar ou agir
```

A terceira resolve a maioria dos casos. A quarta pega os que enganam.

## Três alertas de verdade no portal fictício

**1. “Cinco recusas de login: rui, 8h10.”**
Mesmo endereço de sempre, segunda-feira, e às 8h16 ele entrou. Voltou de férias e esqueceu a senha. *Fecho: comportamento esperado, sem ação.*

**2. “Seis recusas e entrada: ana, 22h07.”**
De um país onde ela nunca esteve. Às 22h31, uma regra passou a **encaminhar** os e-mails dela para fora. Três sinais ligados. *Ajo: encerro sessões, bloqueio, ligo para a Ana, passo ao N2.*

**3. “Programa desconhecido em um notebook.”**
O programa é o instalador da impressora nova, assinado, em doze máquinas ao mesmo tempo, na hora em que a TI avisou. *Fecho, e abro uma tarefa: ensinar a regra.*

Note que o primeiro e o segundo começam **iguais**. O que separou foi o que veio depois.

## Escrever o fechamento

| Ruim | Bom |
| --- | --- |
| “Falso positivo.” | “Rui, volta de férias. IP da casa dele, visto há 8 meses. Entrou na 6ª tentativa. Nada depois.” |
| “Ok.” | “Instalador da impressora, assinado, mudança nº 412. Pedi ajuste na regra.” |

Daqui a dois meses, durante um incidente, alguém vai procurar “ana” e ler tudo que já foi fechado sobre ela. Escreva para essa pessoa.

## Que prioridade?

| | Máquina comum | Servidor de dados ou conta de administrador |
| --- | --- | --- |
| Sinal **fraco** | Fila normal | Hoje |
| Sinal **forte** | Hoje | **Agora** |

## Quatro armadilhas da cabeça

- **Já vi isso cem vezes.** Na centésima primeira, pode ser de verdade.
- **Encontrei uma explicação.** A primeira que aparece nem sempre é a certa. Procure algo que a **contradiga**.
- **O alerta é baixo.** A gravidade foi escolhida antes de saber qual era a máquina.
- **É a diretora, melhor não incomodar.** É justamente a conta que mais interessa.

- [ ] Reli o alerta antes de abrir outras telas
- [ ] Olhei trinta minutos antes e depois
- [ ] O motivo do fechamento cabe em duas frases e faz sentido sozinho
- [ ] Regras barulhentas viraram tarefa

> [!nao] Avisar o suspeito pela conta suspeita
>
> Se a conta da Ana pode estar invadida, não mande e-mail para a Ana. Quem lê pode ser outra pessoa. Use o telefone que está no cadastro.

> [!atencao] Peça uma segunda opinião sem vergonha
>
> Um bom SOC tem o hábito de “olha comigo dois minutos?”. Errar passando adiante custa quinze minutos. Errar fechando pode custar a semana.
