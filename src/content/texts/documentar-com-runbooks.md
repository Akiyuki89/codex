> [!definicao]
>
> Um **runbook** é uma página curta ligada a **um** alerta. Ela conta o que o aviso significa, como confirmar, **o que fazer agora** e quem chamar se não resolver.

> [!analogia] O cartão na poltrona do avião
>
> Ninguém lê o manual do avião em uma emergência. Lê o **cartão**: desenhos grandes, passos numerados, nada de história. Ele foi escrito para uma pessoa **assustada**, com pouco tempo e que nunca fez aquilo.

```animacao
cartao-da-poltrona
```

## O modelo

Seis partes, nesta ordem:

1. **O que está acontecendo**, em uma frase, do ponto de vista do cliente
2. **Confirme**: uma consulta e o que esperar dela
3. **Pare o sangramento**: a ação que devolve o serviço, mesmo sem saber a causa
4. **Investigue**: três ou quatro perguntas, com as consultas prontas
5. **Quem chamar**, e quando
6. **Depois**: o que registrar

A parte 3 vem **antes** da 4 de propósito. Entender é ótimo, mas com clientes esperando, primeiro se volta a versão.

## Um exemplo inteiro

O alerta `PedidosFalhando` da pizzaria. As respostas são de um incidente de verdade no laboratório, na sexta às 20h30.

> **PedidosFalhando: mais de 5% dos pedidos dão erro**
>
> **Impacto.** O cliente monta a pizza, clica em “Pedir” e recebe “tente de novo”. Perdemos vendas a cada minuto.

**1. Confirme e veja qual loja**

```promql
sum by (instance) (rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m]))
  / sum by (instance) (rate(http_requests_total{rota="/pedidos"}[5m])) * 100
```

```text saída
{instance="loja-1"} => 9.231 %
{instance="loja-2"} => 0 %
```

> Normal: abaixo de 0,5. **Só uma loja** alta: siga para o passo 2. **As duas**: pule para o passo 3.

**2. A loja está com versão diferente?**

```promql
pizzaria_info
```

```text saída
pizzaria_info{instance="loja-1", job="pizzaria", versao="2.4.1"} => 1
pizzaria_info{instance="loja-2", job="pizzaria", versao="2.4.1"} => 1
```

> Se a loja com erro tem a versão mais nova, **volte a versão agora**, sem investigar: `./publicar.sh loja-1 --voltar`. O erro deve cair em 3 minutos.
>
> Versões **iguais**, como aqui? Não foi a publicação. Tire a loja do balanceador, para os clientes irem para a outra, e siga para o passo 4.

> **3. As duas com erro?** Provável falha no pagamento. Veja a página de status do provedor. Se ele estiver fora, ligue o “pagar na entrega”: painel administrativo, *Configurações*, *Pagamento*.
>
> **4. Quem chamar.** Não melhorou em 15 minutos: Beto, pelo telefone do plantão. Pagamento: suporte do provedor, contrato na pasta do plantão.
>
> **5. Depois.** Anote a hora de início e de fim. Salve o gráfico. Se algum passo daqui não funcionou, **corrija esta página**.

Repare no que ele tem: **números** do que é normal, comandos que se copiam e uma decisão em cada passo.

## Ligar ao alerta

```yaml regras.yml
groups:
  - name: pedidos
    rules:
      - alert: PedidosFalhando
        expr: pedidos:falhas:fracao5m > 0.05
        for: 10m
        labels:
          severity: critical
        annotations:
          summary: "Mais de 5% dos pedidos falham na {{ $labels.instance }}"
          runbook_url: "https://wiki.pizzaria.exemplo/runbooks/pedidos-falhando"
      - alert: DiscoEnchendo
        expr: predict_linear(node_filesystem_avail_bytes[6h], 4 * 86400) < 0
        labels:
          severity: warning
```

O link chega junto com o aviso, no celular.

## Um teste para não esquecer

O segundo alerta ali em cima está sem runbook. Na esteira, poucas linhas acham isso:

```py confere.py
import sys, yaml

faltas = 0
for grupo in yaml.safe_load(open(sys.argv[1]))["groups"]:
    for regra in grupo["rules"]:
        if "alert" in regra and "runbook_url" not in regra.get("annotations", {}):
            print(f'{regra["alert"]}: sem runbook_url')
            faltas += 1
sys.exit(faltas > 0)
```

O resultado:

```text saída
DiscoEnchendo: sem runbook_url
```

## Runbook que envelhece bem

- [ ] Uma página. Se tem dez, são dez alertas.
- [ ] Nada de “verifique se está normal” sem dizer **o que é normal**
- [ ] Comandos testados, inclusive por alguém de **outra** equipe
- [ ] Data da última revisão no topo
- [ ] Guardado onde dá para abrir **com o sistema fora do ar**

O último já fez vítimas: a wiki rodava no mesmo cluster que caiu.

> [!nao] Runbook que só repete passos
>
> Se a solução é sempre “rode este comando”, um programa pode rodá-lo. Documente o que exige **julgamento**, e automatize o resto.

> [!atencao] Simulado
>
> Uma vez por trimestre, alguém novo segue um runbook no ambiente de teste, em voz alta. Cada dúvida é uma linha a corrigir.
