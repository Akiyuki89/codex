> [!definicao]
>
> **Alta disponibilidade** é continuar funcionando quando uma peça quebra. No Prometheus, o jeito é o mais simples possível: **dois servidores idênticos**, cada um coletando tudo, sem saber do outro.

> [!analogia] Os dois goleiros do treino
>
> Não há revezamento nem troca de passes. Cada um defende o **seu gol**, com as mesmas bolas. Se um se machuca, o outro já estava jogando. Não é preciso avisar, promover nem esperar aquecer.

```animacao
dois-goleiros
```

## Por que não um cluster?

Um cluster precisa combinar quem manda e copiar dados pela rede. Quando a rede falha, ele se atrapalha, e é justamente **aí** que se precisa dos alertas. Duas cópias independentes gastam o dobro e não têm o que quebrar entre elas.

## Os dois arquivos

São iguais, menos por uma linha:

```yaml prometheus-a.yml
global:
  scrape_interval: 1s
  evaluation_interval: 1s
  external_labels:
    replica: a

rule_files: [regras.yml]

alerting:
  alert_relabel_configs:
    - regex: replica
      action: labeldrop
  alertmanagers:
    - static_configs:
        - targets: ["localhost:9093"]

scrape_configs:
  - job_name: pizzaria
    static_configs:
      - targets: ["localhost:8000"]
```

- **`external_labels`** identifica a cópia quando os dados saem dela.
- **`labeldrop`** tira essa marca dos **alertas**. Sem isso, os dois avisos seriam diferentes, e chegariam em dobro.

Derrubei a API com os dois no ar. **Sem** as linhas do `labeldrop`:

```text saída
firing    ApiFora  replica=a
firing    ApiFora  replica=b
```

Com elas:

```text saída
firing    ApiFora  replica=-
```

Os dois Prometheus enviaram. O Alertmanager viu dois avisos **iguais** e mandou um.

## Um morre

Matei a cópia A e derrubei a API de novo:

```text saída
firing    ApiFora  replica=-
```

Ninguém percebeu a falta. Não houve troca de papéis, porque não havia papel.

## O buraco

A cópia A voltou. Quantos pontos cada uma tem do último minuto?

```text saída
cópia A   21 pontos
cópia B   37 pontos
```

O tempo em que A esteve parada **não volta**. Elas não se copiam. Se o Grafana consulta a A, aparece um buraco. Três saídas:

- um **balanceador** com sessão fixa, preferindo uma e caindo na outra;
- [Thanos](/conceitos/thanos), que junta as duas e tapa o buraco de uma com a outra;
- [remote write](/conceitos/remote-write) das duas para um armazenamento que remove repetidos.

E não ponha as duas em um balanceador que **alterna**. As coletas acontecem em instantes diferentes, e o gráfico treme a cada atualização.

## O Alertmanager também

Um só Alertmanager é um ponto único de falha. Ele, sim, tem um cluster:

```bash
alertmanager --cluster.peer=alertmanager-1:9094 --cluster.peer=alertmanager-2:9094
```

As cópias trocam entre si o que já foi avisado e os silêncios. Dois cuidados:

- Cada Prometheus deve apontar para **todos** os Alertmanagers, e não para um balanceador.
- Se eles perdem contato entre si, os dois avisam. Aviso repetido é melhor do que aviso nenhum.

## Onde colocar

Duas cópias na **mesma máquina** protegem pouco. Separe em máquinas e, se puder, em zonas diferentes. No Kubernetes, o Operator faz isso com `replicas: 2` e uma regra de *anti-affinity*.

- [ ] Configurações vindas do **mesmo** arquivo no Git
- [ ] Label de réplica diferente em cada uma
- [ ] Atualização **uma por vez**
- [ ] Cada uma coleta a outra

> [!nao] Duas não multiplicam capacidade
>
> Cada cópia faz o trabalho **inteiro**. Se uma está sem memória, a outra estará também, na mesma hora. Isso é proteção contra queda, e não contra excesso.

> [!atencao] Três ou mais?
>
> Raramente compensa. Duas cópias e um [batimento para fora](/conceitos/observar-o-prometheus) cobrem quase tudo o que acontece na vida real.
