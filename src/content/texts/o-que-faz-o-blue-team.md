> [!definicao]
>
> **Blue Team** é quem **defende**: prepara os sistemas, vigia o que acontece, responde quando algo dá errado e usa o que aprendeu para melhorar.

> [!analogia] O farol e a faroleira
>
> A **faroleira** mora na ilha. De dia, ela **limpa** a lente e troca a lâmpada antes de queimar. De noite, olha o **mar** que conhece de cor. Se uma luz aparece onde nunca há barco, ela **nota**. Aí toca o sino, chama o barco de resgate e anota no livro. No dia seguinte, muda uma pedra de lugar, para que aquilo não se repita.

```animacao
farol-e-a-faroleira-cy
```

## O ciclo do trabalho

**Da semana calma à semana difícil**

```fluxo
Preparar: inventário, atualização, backup, treino
Vigiar: logs, alertas, caça
Responder: conter, limpar, voltar
Melhorar: o que muda para não repetir?
```

A maior parte do tempo passa no primeiro e no último passo. Quem só apaga incêndio nunca tem tempo de tirar o capim seco.

## A vantagem de estar em casa

Costuma-se dizer que quem ataca precisa acertar uma vez, e quem defende precisa acertar sempre. É meia verdade. Depois de entrar, o invasor está em um lugar que **não conhece**. Cada passo dele pode fazer barulho. Você conhece a planta e pode:

- Deixar uma [armadilha](/conceitos/honeypots) em um corredor que ninguém usa
- Mudar a fechadura no meio da noite
- Saber que a Ana nunca entra às três da manhã

Isso só funciona para quem **conhece o normal**.

## O retrato do normal

Um exemplo do portal da escola fictícia, que cabe em uma folha:

| Pergunta | O normal |
| --- | --- |
| Quem entra no servidor? | Leo e Eva, por chave, de dia |
| Com quem ele conversa? | Banco, relógio, atualizações |
| Que contas novas surgem? | Só pela automação, às terças |
| Quanto sai de dados por dia? | De 2 a 4 GB |
| O que roda às 3h? | Backup, por 40 minutos |

Um dia aparece uma conta criada na quinta, às 23h20, pela conta de publicação. Sem a tabela, é uma linha perdida. Com ela, é um **alerta**.

## Dois números para acompanhar

| Medida | Pergunta | Como melhorar |
| --- | --- | --- |
| **Tempo até perceber** | Quando começou e quando vimos? | Mais registro, regra melhor |
| **Tempo até conter** | Quando vimos e quando parou? | [Runbook](/conceitos/runbooks-e-playbooks-de-seguranca) treinado, poder de decisão |

Cuidado com “quantidade de alertas fechados”. Se virar meta, as pessoas fecham sem ler.

## Se você é uma equipe de uma pessoa

- [ ] Tenho uma lista do que existe e de quem é o dono
- [ ] As correções graves saem em poucos dias
- [ ] Existe uma cópia que [não se apaga](/conceitos/backup-que-resiste-a-ransomware)
- [ ] Os logs vão para [outra máquina](/conceitos/coletar-e-centralizar-logs)
- [ ] Cinco alertas bons chegam a um telefone que alguém atende
- [ ] Uma folha diz o que fazer na primeira hora

> [!nao] Comprar olhos sem ter quem olhe
>
> Uma ferramenta cara gerando mil alertas por dia, sem ninguém para ler, protege **menos** do que cinco alertas lidos. Comece pelo que a equipe consegue acompanhar.

> [!atencao] Defender cansa de um jeito diferente
>
> O sucesso é invisível: nada aconteceu. Registre o que foi **evitado** e mostre. E cuide das escalas. Gente cansada fecha o alerta certo.
