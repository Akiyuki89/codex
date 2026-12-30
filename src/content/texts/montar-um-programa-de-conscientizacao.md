> [!definicao]
>
> Um **programa de conscientização** é um esforço contínuo para que as pessoas **façam** certas coisas: avisar, conferir, desconfiar na hora certa. Por que golpes funcionam com gente inteligente está em [conscientização das pessoas](/conceitos/conscientizacao-das-pessoas). Aqui, como montar o programa e medir.

> [!analogia] Ensinar a atravessar a rua
>
> Ninguém dá uma palestra anual de uma hora, com prova no fim, para uma criança. Você segura a mão, na **esquina**, toda vez: “olha para os dois lados”. E a prefeitura pinta a faixa e põe um semáforo. O hábito nasce da repetição e da rua que ajuda.

```animacao
esquina-da-escola
```

## Comece pelo comportamento

“Segurança da informação” não é um comportamento. Estes são:

| Quem | Precisa fazer | O que facilita |
| --- | --- | --- |
| todos | avisar um e-mail estranho em 1 minuto | botão no próprio e-mail |
| secretaria | confirmar mudança de conta por **outro** canal | telefone já cadastrado, regra de duas pessoas |
| professores | não mandar lista de alunos por mensagem | pasta compartilhada fácil |
| direção | nunca pedir algo urgente fora do processo | combinar isso em público |
| quem administra | usar a conta forte só quando precisa | duas contas, já prontas |

Escolha **cinco**, para o ano todo. A coluna da direita vem primeiro: se o certo é difícil, treinar não adianta.

## Doze meses

```text calendario.md
MÊS        TEMA                                  FORMATO                       TEMPO
fevereiro  como avisar (e o que acontece depois) conversa em cada reunião      5 min
março      segundo fator, juntos                 mutirão com ajuda na mesa     10 min
abril      mudança de conta de pagamento         simulação falada, secretaria  15 min
maio       lista de alunos: onde guardar         vídeo curto, gravado aqui     3 min
junho      história real, contada pela Eva       conversa                      10 min
agosto     quem chega: a primeira semana         roteiro para novatos          20 min
setembro   golpe da voz conhecida (IA)           conversa com exemplo narrado  5 min
outubro    mês da segurança: portas abertas      jogo com as famílias          1 h
novembro   compras e promoções falsas            cartão para levar para casa   2 min
dezembro   o que aprendemos; o que mudar         pergunta anônima              3 min
```

São menos de três horas por pessoa, no ano inteiro. Repare em novembro: o tema serve para a **vida** delas. Quem se protege em casa traz o hábito.

## A história vale mais que a regra

“Em junho, um professor recebeu uma mensagem que parecia da direção. Ele estranhou o horário, ligou, e era golpe. Obrigado, Davi.” Ninguém esquece. Peça licença antes de contar, e só cite nomes em **elogios**.

## E as simulações de golpe?

Mandar mensagens falsas para testar as pessoas divide opiniões. Se fizer:

- [ ] Avisado antes, a todos, que haverá ao longo do ano
- [ ] Combinado com a direção e o RH
- [ ] Sem temas cruéis: demissão, bônus, doença, filho
- [ ] Sem lista de quem clicou, nem castigo
- [ ] Quem avisa recebe um **obrigado** na hora
- [ ] O resultado muda uma **barreira**, e não só uma aula

Sempre haverá alguém que clica. O programa bom supõe isso e protege mesmo assim, com [segundo fator resistente](/conceitos/mfa-e-passkeys).

## Medir

Clique é um número ruim: basta caprichar menos na mensagem para ele cair. Meça **quem avisou** e **em quanto tempo**:

```text simulacoes.csv
mes,receberam,clicaram,avisaram,primeiro_aviso_min
2026-03,60,9,6,47
2026-06,60,11,17,12
2026-09,60,8,29,4
2026-12,60,10,38,2
```

```py mede.py
import csv

print("mês       clicou  avisou  1º aviso")
for l in csv.DictReader(open("simulacoes.csv")):
    n = int(l["receberam"])
    print(f"{l['mes']}   {int(l['clicaram']) / n:>5.0%}   {int(l['avisaram']) / n:>5.0%}   {l['primeiro_aviso_min']:>3} min  {'█' * (int(l['avisaram']) // 3)}")
```

O resultado:

```text saída
mês       clicou  avisou  1º aviso
2026-03     15%     10%    47 min  ██
2026-06     18%     28%    12 min  █████
2026-09     13%     48%     4 min  █████████
2026-12     17%     63%     2 min  ████████████
```

Quem olha só o clique diz: “não funcionou”. Agora olhe a outra coluna. O primeiro aviso chega em **dois minutos**. Com ele, a equipe bloqueia o endereço antes de a maioria abrir a mensagem. Isso é defesa de verdade.

Outros bons números: mutirões com segundo fator concluído, pedidos de ajuda feitos (subir é bom) e pagamentos confirmados por outro canal.

## O que a direção faz

Se a diretora pede “me manda a planilha no meu e-mail pessoal, é urgente”, o programa acabou. Peça a ela **três** coisas: usar o segundo fator, elogiar quem a contrariou por segurança e contar um engano dela.

## Material pronto

O [CERT.br](https://cartilha.cert.br/) publica a **Cartilha de Segurança para Internet**, com fascículos e apresentações em português, gratuitos. Comece por ela, em vez de criar do zero.

- [ ] Cinco comportamentos, com o caminho fácil pronto
- [ ] Calendário de um ano, com dono
- [ ] Canal de aviso que responde em minutos
- [ ] Um número de aviso, e não de vergonha
- [ ] Direção dando o exemplo

> [!nao] O curso obrigatório de 40 slides
>
> Todos clicam em “próximo” com a TV ligada. O relatório diz 100% de conclusão. Nenhum hábito mudou.

> [!atencao] Feche o ciclo
>
> Alguém avisou? Responda no mesmo dia: “era golpe, obrigado, já bloqueamos” ou “era verdadeiro, fez bem em perguntar”. Aviso sem resposta não se repete.
