> [!definicao]
>
> Uma **revisão** é uma conversa guiada pelas perguntas dos [seis pilares](/conceitos/os-seis-pilares-na-aws). Ela termina com uma lista de riscos em ordem de gravidade. A **AWS Well-Architected Tool**, no console, traz as perguntas e guarda as respostas, sem custo.

> [!analogia] A revisão da van
>
> Antes da safra, a Jandira leva a van à oficina. O mecânico **não desmonta tudo**. Ele segue uma folha: freio, pneu, óleo, farol. Sai com três itens: freio **hoje**, pneu em dois meses, arranhão quando sobrar dinheiro.

```animacao
revisao-da-van-aws
```

## Antes

- Escolha **um** sistema, e não a empresa inteira.
- Chame três pessoas: quem programa, quem opera e quem sabe o quanto custa parar.
- Leve o desenho **atual**. Se ele não existe, desenhar já é metade da revisão.

## Durante

**Duas horas**

```fluxo
Contar o caminho de um pedido | 15 min, do clique ao banco
Perguntar o que cai em cada caixa | 30 min
Responder aos pilares mais críticos | 60 min
Separar os riscos em três montes | 15 min
```

Não tente as dezenas de perguntas no primeiro dia. Comece por segurança e confiabilidade.

## Dez perguntas que acham quase tudo

1. Se a zona `a` cair agora, o que para?
2. Quando foi a última vez que **restauramos** um backup?
3. Quem recebe o alarme às 3 da manhã, e o que faz?
4. Existe alguma chave de acesso fixa? Onde?
5. Quem pode apagar o banco de produção?
6. Como se desfaz a publicação de hoje?
7. Qual cota está mais perto do teto?
8. Qual é o item mais caro da conta, e por quê?
9. O que acontece com um pedido que falha no meio?
10. Se a única pessoa que sabe sair de férias, o que trava?

## Depois

Cada risco vira uma linha com **dono** e **data**:

| Risco | Gravidade | O que fazer | Dono | Até |
|---|---|---|---|---|
| Banco em uma zona só | alta | ligar Multi-AZ | Rui | 10/01 |
| Nunca testamos a volta do backup | alta | ensaio de uma hora | Bia | 17/01 |
| Log sem prazo para apagar | média | 30 dias | Rui | 31/01 |
| Máquina de teste ligada à noite | baixa | desligar às 20h | Ana | fevereiro |

Mais de dez linhas de gravidade alta? Escolha três. Uma lista de quarenta itens não é feita por ninguém.

## O que a máquina já sabe

Parte das respostas pode vir pronta: o [Trusted Advisor](/conceitos/recomendacoes-do-trusted-advisor) acha porta aberta e recurso parado, e o [Security Hub](/conceitos/aws-security-hub-cspm) confere configurações de segurança. Use os dois para preparar a conversa. Eles não sabem responder à pergunta 10.

> [!atencao] Revisão que vira enfeite
>
> O relatório de 60 páginas vai para uma pasta, e os mesmos riscos aparecem no ano seguinte. Escolha três, ponha no quadro de tarefas do time **junto com o resto do trabalho** e marque a próxima revisão antes de sair da sala.
