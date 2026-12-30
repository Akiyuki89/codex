> [!definicao]
>
> Organizar um dashboard é decidir **o que a pessoa vê primeiro**, o que vê depois e o que só aparece se ela pedir. A regra é ir do **geral ao detalhe**, para que os primeiros cinco segundos já digam se há problema.

> [!analogia] A primeira página do jornal
>
> A **manchete** diz o principal. O **resumo** conta em três linhas. Quem quer mais abre a página 7. Se o jornal começasse pela tabela da bolsa e pusesse a manchete no caderno de esportes, ninguém entenderia o dia.

```animacao
primeira-pagina-do-jornal
```

## As três camadas

```text
┌───────────┬───────────┬───────────┐
│ movimento │   erros   │  demora   │   1. está tudo bem?
├───────────┴─────┬─────┴───────────┤
│ erros por loja  │ demora por rota │   2. onde está o problema?
├─────────────────┴─────────────────┤
│ ▸ servidores   ▸ banco   ▸ forno  │   3. por quê? (fechado)
└───────────────────────────────────┘
```

1. **Está tudo bem?** Três ou quatro números grandes, com cor.
2. **Onde?** Os mesmos sinais, separados por loja, rota ou versão.
3. **Por quê?** Causas possíveis, em grupos fechados.

Quem abre em um dia comum lê só a primeira linha. Quem está em um incidente desce.

## Por que o canto esquerdo

Quem lê em português começa no **alto, à esquerda**. É o lugar mais caro da página. Ponha ali o sinal que, sozinho, faria alguém levantar da cadeira. Um texto de boas-vindas ou o logotipo ocupam esse espaço à toa.

## As ferramentas

- **Rows** (*Add row*): agrupam quadros sob um título que abre e fecha. Fechada, a linha **não faz consultas**, e a página abre mais rápido.
- **Tabs** (*Add tab*): abas no alto. Boas para públicos diferentes na mesma página, como “plantão” e “negócio”.
- **Auto grid** ou **Custom grid**: quadros iguais alinhados sozinhos, ou cada um do tamanho que você arrastar.

## Alinhar o tempo

Quadros que se explicam ficam **um embaixo do outro**, com a mesma largura. O olho desce em linha reta: “às 20h05 subiu o erro, e às 20h05 subiu a demora”. Lado a lado, essa comparação exige ler os dois eixos.

Em *Settings*, **Graph tooltip: Shared crosshair** faz a mira aparecer em **todos** ao mesmo tempo. Ligue sempre.

## Títulos e descrições

O título é a pergunta ou a resposta, e não o nome da métrica:

| Ruim | Bom |
| --- | --- |
| `http_requests_total 5xx` | Pedidos que falham |
| `CPU` | CPU usada por loja |
| `Panel title` | (nem salve) |

O campo **Description** vira um ícone de *i* no canto do quadro. Duas frases mudam a vida de quem está de plantão:

> Parte dos pedidos com erro 5xx. Normal: abaixo de 0,5%. Se passar de 5%, veja o runbook “pedidos falhando”.

O **normal** é a parte mais valiosa. Só quem convive com o sistema sabe, e é o que falta às 3h da manhã.

## Quantos quadros?

Cabem na tela, **sem rolar**, uns oito ou dez. É um bom limite para o que está aberto. O resto vai em linhas fechadas ou em **outra página**, com um link.

Cada quadro é ao menos uma consulta. Com 40 quadros, vinte pessoas olhando e atualização de 30 segundos, são **26 consultas por segundo** no Prometheus, só para enfeitar.

## Uma página, um público

- **Plantão**: está quebrado? onde?
- **Equipe**: como foi a semana? o que está piorando?
- **Negócio**: quantos pedidos, quanto dinheiro?

Tentar atender os três na mesma tela não atende nenhum.

## Arrumar o que já existe

- [ ] Escreva no alto **a pergunta** que a página responde. Se não souber, pergunte a quem usa.
- [ ] Apague os quadros que **ninguém** soube explicar.
- [ ] Mova os sintomas para cima e as causas para baixo.
- [ ] Feche as linhas de detalhe.
- [ ] Ponha **unidade** e **descrição** no que sobrou.
- [ ] Confira no **celular**: o plantão começa por ele.
- [ ] Peça para alguém de outra equipe ler em voz alta o que vê.

> [!nao] Acrescentar um quadro a cada incidente
>
> Em um ano são trinta, cada um útil **uma** vez. Depois do incidente, pergunte se o quadro teria mostrado o problema **antes**. Se não, deixe no Explore.

> [!atencao] Olhe quem olha
>
> O Grafana mostra na lista os dashboards vistos há pouco tempo, e a versão paga conta as visitas. Na OSS, uma alternativa simples: avise que vai arquivar e espere alguém reclamar.
