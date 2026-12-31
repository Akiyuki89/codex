> [!definicao]
>
> A fatura do Atlas soma a **máquina por hora**, o **disco extra**, o **backup** e a **transferência** de dados.

> [!analogia] Conta do restaurante
>
> O prato custa 40. Mas vieram o couvert, duas bebidas, a sobremesa e os 10%. Ninguém mentiu: estava tudo **no cardápio**. A surpresa é de quem só olhou o prato.

```animacao
conta-do-restaurante-mongodb
```

## Do que é feita

| Item | Como é cobrado | Dica |
| --- | --- | --- |
| Máquina | Por hora ligada | O M10 fica perto de US$ 0,08 por hora. Muda por região e nuvem |
| Disco | Um tanto incluso. O extra, por GB | Só cresce: diminuir exige cuidado |
| Backup | Pelo espaço guardado | Prazo longo e cópia em outra região somam |
| Transferência | Por GB que **sai** | Mais cara para a internet do que dentro da região |
| Search Nodes, Stream Processing | Por hora, à parte | Fáceis de esquecer ligados |

Confira os valores na página de preços: eles mudam.

## A conta de um caso

**Uma loja pequena, por mês**

```fluxo
M10: uns US$ 57 -> + backup: alguns dólares -> + dados que saem: conforme o uso -> Uns US$ 60 a US$ 80
```

É uma estimativa, para dar uma ideia do tamanho. A região de São Paulo costuma ser mais cara que a da Virgínia.

## Onde cortar

```ramos
A fatura subiu
Cluster de teste ligado à noite -> Pause. Paga-se só o disco e uma taxa pequena
Máquina com 10% de uso -> Diminua um degrau
Disco cheio de dados antigos -> Online Archive, ou apague
Transferência alta -> A aplicação está em outra região? Traga fichas inteiras sem precisar?
Backup de um ano, por hora -> Revise a agenda
```

Pausar pela linha de comando:

```bash trecho
atlas clusters pause homologacao
atlas clusters start homologacao
```

Um cluster pausado **volta sozinho** depois de 30 dias. Ponha na agenda.

## O alerta de fatura

Em *Organization → Alerts*, crie um para quando a fatura passar de um valor. O Atlas **avisa**, e não desliga nada. No Flex, o teto é de US$ 30 por mês. No dedicado com escala automática, **você** define o tamanho máximo.

> [!nao] Aplicação longe do banco
>
> API em São Paulo e cluster na Virgínia: cada consulta viaja 120 ms, e cada resposta paga a saída. Ponha os dois na **mesma região** da mesma nuvem.

> [!atencao] Compare com o tempo
>
> Um VPS de US$ 10 roda um MongoDB. Mas alguém faz o backup, a atualização e atende às 3h da manhã. Se essa pessoa é você, ponha as suas horas na conta.
