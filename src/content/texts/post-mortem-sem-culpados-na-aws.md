> [!definicao]
>
> O **post-mortem** é o relatório escrito depois de uma falha: o que houve, quem sentiu, por que aconteceu e o que vai mudar. **Sem culpados** quer dizer que ele procura a falha do **sistema**, e não da pessoa. A AWS faz isso por dentro com o nome de **COE**, *Correction of Error*.

> [!analogia] A caixa-preta do avião
>
> Depois de um acidente, ninguém pergunta "de quem é a culpa?" para encerrar o caso. Abrem a **caixa-preta**, refazem minuto a minuto e mudam um manual, uma peça, uma luz no painel. Por isso o mesmo acidente **quase não se repete**. Se o piloto soubesse que seria demitido por contar, a caixa-preta estaria sempre "com defeito".

```animacao
caixa-preta-do-aviao-aws
```

O [artigo geral](/conceitos/post-mortem-sem-culpados) explica a cultura. Aqui fica a parte prática: onde a AWS guarda as provas, e um relatório inteiro.

## Juntar as provas antes que sumam

| O que provar | Onde está | Corra, porque |
|---|---|---|
| Quem mudou o quê | CloudTrail | o histórico do console guarda 90 dias |
| O que o sistema sentiu | métricas do CloudWatch | as de minuto em minuto duram 15 dias |
| O que o programa disse | registros | dura o que você configurou |
| Por que a task morreu | `describe-tasks` | pode sumir depois de uma hora |
| O que era da AWS | painel Health | eventos ficam 90 dias |

Um gráfico colado no texto vale mais que um link para um gráfico que vai vencer.

O **Incident Manager**, do Systems Manager, fazia parte disso de forma automática. Desde **7 de novembro de 2025**, ele não aceita clientes novos. Quem começa agora usa um documento e uma ferramenta de plantão.

## Os quatro tempos

```py tempos.py
from datetime import datetime

linha = {
    "começou": "14:02", "alarme tocou": "14:09", "causa provável": "14:15",
    "dano parado": "14:21", "resolvido": "15:40",
}
h = {k: datetime.strptime(v, "%H:%M") for k, v in linha.items()}
minutos = lambda a, b: int((h[b] - h[a]).total_seconds() // 60)

print("perceber:     ", minutos("começou", "alarme tocou"), "min")
print("entender:     ", minutos("alarme tocou", "causa provável"), "min")
print("parar o dano: ", minutos("causa provável", "dano parado"), "min")
print("pessoas sentiram por", minutos("começou", "dano parado"), "min")

meta = 0.999
orcamento = (1 - meta) * 30 * 24 * 60
print(f"uma meta de 99,9% permite {orcamento:.0f} min por mês; este caso gastou {minutos('começou', 'dano parado') / orcamento:.0%}")
```

O resultado:

```text saída
perceber:      7 min
entender:      6 min
parar o dano:  6 min
pessoas sentiram por 19 min
uma meta de 99,9% permite 43 min por mês; este caso gastou 44%
```

O maior pedaço mostra onde investir. Aqui, **sete minutos para perceber**: um terço do tempo total. Um alarme mais rápido renderia mais que um programador mais rápido.

A última linha exagera de propósito: conta os 19 minutos como queda total, e só uma parte das pessoas sentiu. Calcule com os **pedidos** que falharam, se puder. Veja [metas de serviço](/conceitos/metas-de-servico-slo-na-aws).

## Os porquês, até chegar ao sistema

**Por que o pagamento falhou?**

```fluxo
O aplicativo recebeu erro 500 | por quê?
A API não entendeu o campo "parcelas" | por quê?
A versão nova passou a exigi-lo, e o aplicativo 4.2 manda outro nome | por quê ninguém viu?
Os testes usam só o aplicativo mais novo | por que chegou a todos?
A publicação vai para 100% de uma vez | aqui há dois consertos
```

Pare quando a resposta for algo que **você pode mudar**. "Porque o Carlos esqueceu" é sinal de que faltou um porquê: o que **deixou** um esquecimento chegar até o cliente?

A palavra "raiz" engana. Raramente há uma só. Nesta história há duas, o teste e a publicação, e qualquer uma teria evitado o caso.

## O relatório inteiro

```text modelo preenchido
TÍTULO     Pagamento falhou para quem usa o aplicativo 4.2
DATA       2 de janeiro, das 14h02 às 14h21
AUTORA     Jandira   REVISÃO: equipe de pagamentos, 6 de janeiro

RESUMO
Por 19 minutos, quase todos os pagamentos feitos pelo aplicativo 4.2 do
iPhone falharam. A causa foi uma mudança na API que essa versão não
entendia. Voltamos a API à versão anterior. Ninguém foi cobrado a mais.

IMPACTO
Pagamentos que falharam, pessoas afetadas, vendas perdidas e recuperadas.

LINHA DO TEMPO
14h01  publicação da API
14h02  primeiros erros
14h09  alarme de erros em /pagar
14h15  ligação com a publicação
14h21  versão anterior no ar, erros em zero
15h40  versão corrigida publicada

O QUE FUNCIONOU
A volta levou quatro minutos. O alarme apontou a rota certa.

O QUE NÃO FUNCIONOU
Sete minutos até o alarme. Nenhum teste com aplicativos antigos.

ONDE TIVEMOS SORTE
Foi em horário de movimento baixo.

AÇÕES                                         DONO     ATÉ
1. Testar a API com as 3 últimas versões      Bruno    16/jan
2. Publicar para 10% e esperar 10 minutos     Lia      23/jan
3. Alarme de /pagar com janela de 1 minuto    Jandira  09/jan
```

"Onde tivemos sorte" é a parte mais honesta. Sorte não é controle: o que só não aconteceu por sorte entra na lista de ações.

## Boas ações e ações de enfeite

```ramos
Esta ação evita a próxima?
"Prestar mais atenção" -> não; ninguém consegue por decreto
"Treinar a equipe" -> pouco; some em três meses
"Escrever um procedimento" -> ajuda, se alguém o abrir às três da manhã
"Um alarme que avisa antes" -> sim; diminui o dano
"A esteira barra esse erro" -> sim; é a mais forte
```

Três ações feitas valem mais que doze anotadas. Ponha-as na mesma lista do trabalho normal, com data. Um mês depois, alguém confere.

## Leia os da AWS

A AWS publica os seus, na página *Post-Event Summaries*. Repare no estilo: horários exatos, o mecanismo explicado, nenhuma pessoa com nome, e uma lista do que vai mudar. O da [queda do S3](/conceitos/a-queda-do-s3-em-2017) tem cerca de mil palavras e é um ótimo modelo.

## A reunião

Meia hora, com o texto lido **antes**. Quem conduz não é chefe de quem errou. Três regras:

1. Fala-se do que a pessoa **sabia naquela hora**, e não do que se sabe hoje.
2. "Por que você não…" vira "o que mostrou que estava tudo bem?".
3. Quem conta o próprio erro recebe um obrigado, em voz alta.

> [!atencao] O relatório que pune
>
> O texto diz "sem culpados", e na semana seguinte alguém perde o acesso à produção. A equipe entende o recado. Na próxima falha, a linha do tempo virá com um buraco de dez minutos, e ninguém saberá dizer o que houve ali. Uma punição custa anos de relatórios honestos.
