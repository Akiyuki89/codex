> [!definicao]
>
> Um alarme que ninguém vê é um gráfico. Um que toca toda noite é ignorado na terceira. **Plantão** é o combinado de quem atende, em quanto tempo e quem é o próximo se o primeiro não atender. **Runbook** é a folha com os passos, escrita de dia por quem entende, para quem acorda às 3h sem entender nada.

> [!analogia] Os bombeiros de plantão
>
> No quartel, o sino não toca por gato em árvore de dia de semana: isso vai para a lista da manhã. Quando o sino toca, **todos sabem que é sério**. Ninguém discute quem dirige, porque a escala está na parede. E a prancheta do caminhão traz o mapa dos hidrantes, porque ninguém decora hidrante às 3h da manhã.

```animacao
bombeiros-de-plantao-aws
```

## Isto merece um telefone?

```ramos
O cliente está sendo prejudicado agora?
Sim, e uma pessoa pode resolver -> Telefone, a qualquer hora
Sim, e o sistema se recupera sozinho -> Registre. Se repetir, vira tarefa
Ainda não, mas será hoje -> Aviso no chat, em horário comercial
Não -> Painel. Ou apague o alarme
```

Disco em 80% não acorda ninguém. Disco que enche **em duas horas**, no ritmo de agora, acorda.

## O caminho do aviso

**Da métrica à pessoa**

```fluxo
Alarme composto | um por sistema, e não trinta
SNS | o tópico do plantão
Ferramenta de plantão | escala, telefone, e cobra o "recebi"
Pessoa | abre o link do runbook
Chat | a conversa fica registrada
```

O SNS manda e-mail, SMS e chama endereços da internet. Ele **não sabe** quem está de plantão, nem liga de novo se ninguém atende. Essa parte é de outra ferramenta:

| Opção | Situação em janeiro de 2027 |
|---|---|
| Systems Manager **Incident Manager** | fechado para clientes novos desde 7 de novembro de 2025 |
| PagerDuty, Grafana IRM, Jira Service Management e outras | recebem do SNS por um endereço HTTPS |
| Amazon Q Developer no chat (o antigo AWS Chatbot) | leva o alarme ao Slack ou ao Teams, sem escala nem telefone |
| Duas pessoas, um celular | funciona no começo: SMS pelo SNS e uma planilha |

## Uma mensagem que se entende dormindo

O aviso padrão do alarme é um JSON com vinte campos. Uma função pequena no meio o traduz:

```py avisar.py
import json

RUNBOOKS = "https://wiki.quitanda.example/runbooks/"

def traduzir(alarme):
    t = alarme["Trigger"]
    tocando = alarme["NewStateValue"] == "ALARM"
    return "\n".join([
        f"{'PROBLEMA' if tocando else 'RESOLVIDO'}: {alarme['AlarmDescription']}",
        f"Medida: {t['MetricName']} passou de {t['Threshold']:g} por {t['Period'] * t['EvaluationPeriods'] // 60} min",
        f"O que fazer: {RUNBOOKS}{alarme['AlarmName']}",
    ])

def handler(evento, contexto):
    for r in evento["Records"]:
        texto = traduzir(json.loads(r["Sns"]["Message"]))
        enviar(texto)

def enviar(texto):
    print(texto)          # em produção: o endereço do chat, guardado no Secrets Manager
```

```text com um alarme de exemplo
PROBLEMA: Clientes não conseguem fechar pedidos
Medida: PedidosComErro passou de 20 por 5 min
O que fazer: https://wiki.quitanda.example/runbooks/loja-nao-vende
```

A descrição do alarme é o campo mais desperdiçado da AWS. Escreva nela o que o **cliente** sente, e não o nome da métrica.

O texto do chat precisa bater com o SNS: se a função falhar, o aviso some. Ligue o tópico **também** direto na ferramenta de plantão, e deixe a função só para o chat.

## Um runbook de verdade

```text runbooks/loja-nao-vende
LOJA NÃO VENDE                         revisado em 12/12/2026 por Bia

O cliente vê: erro ao fechar o pedido.
Gravidade: alta. Cada 10 minutos são cerca de 300 pedidos.

1. CONFIRME (1 min)
   Abra a loja no celular, fora do wi-fi. Tente pôr uma cesta no carrinho.
   Funcionou? Vá ao passo 5.

2. HOUVE PUBLICAÇÃO NA ÚLTIMA HORA? (1 min)
   aws ecs describe-services --cluster quitanda --services api \
     --query 'services[0].deployments[].[status,taskDefinition,createdAt]'
   Sim: volte a versão anterior. Não investigue antes.

3. O BANCO RESPONDE? (2 min)
   Painel "loja", segunda linha. Conexões acima de 180?
   Sim: runbook banco-cheio.

4. O PAGAMENTO ESTÁ FORA? (1 min)
   Abra a página de situação da operadora.
   Sim: ligue "só pix" (AppConfig, chave pagamento-so-pix).

5. NÃO RESOLVEU EM 15 MINUTOS?
   Ligue para a segunda pessoa da escala. Não é fraqueza, é a regra.

DEPOIS: escreva no canal o que você viu e a hora. Não precisa da causa.
```

Repare no que ele tem: o que o cliente vê, tempo em cada passo, comandos prontos para colar, e **quando pedir ajuda**. E no que não tem: explicação de como o sistema funciona.

O passo 2 é o que mais resolve. Passo que se repete igual toda vez pode virar um botão, com o [Systems Manager Automation](/conceitos/ssm-automation).

## A escala

- Duas pessoas por semana: uma atende, a outra é a reserva.
- Tempo combinado: 5 minutos para responder "recebi", 15 para subir à reserva.
- Troca em dia útil, de manhã, com uma conversa de dez minutos.
- Quem foi acordado começa mais tarde no dia seguinte.

Com menos de quatro pessoas na equipe, plantão toda noite cansa em dois meses. Melhor reduzir o que toca.

## Depois do incidente

Em até três dias, uma página, sem procurar culpado:

1. Linha do tempo, com horários. O [CloudTrail](/conceitos/investigar-uma-mudanca-no-cloudtrail) ajuda.
2. Como descobrimos? Se foi um cliente, falta um alarme.
3. O que demorou mais: perceber, entender ou consertar?
4. Uma ou duas mudanças, com nome e data. Dez ações são nenhuma.

## A revisão do mês

Liste cada vez que o telefone tocou. Para cada uma: precisava de gente? Se a resposta for não duas vezes seguidas, o alarme muda ou morre.

```text uma conta de sinceridade
Toques no mês:                 14
Com problema real:              5
Resolveram sozinhos antes:      7   -> aumentar a espera
Ninguém soube o que fazer:      2   -> escrever o runbook
```

> [!atencao] O runbook que envelheceu
>
> Às 3h, a pessoa segue o passo 3, e a tela descrita não existe mais. Um runbook errado é pior que nenhum. Uma vez por trimestre, alguém **que não o escreveu** segue a folha em um ambiente de teste e corrige o que travou. A data da última revisão fica no topo, à vista.
