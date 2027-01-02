> [!definicao]
>
> O **Amazon GuardDuty** procura sinais de **invasão** na conta. Ele lê os registros de chamadas, de rede e de DNS, compara com listas de endereços maus e com a **rotina** da própria conta, e avisa quando algo foge: uma máquina falando com um endereço de mineração, uma credencial usada de um país estranho.

> [!analogia] O cachorro da rua
>
> O cachorro do seu Nelson conhece a rua. Não late para o padeiro das cinco nem para o carteiro das dez. Late quando alguém mexe no portão **às três da manhã**, ou quando o padeiro tenta entrar pela **janela**. Ele não prende ninguém. Se todo mundo usa tampão de ouvido, o latido não serve para nada.

```animacao
cachorro-da-rua-aws
```

## De onde ele tira os sinais

| Fonte | O que revela | Precisa ligar antes? |
| --- | --- | --- |
| CloudTrail, chamadas de administração | Credencial usada de lugar estranho, registros desligados | Não |
| Fluxo de rede da VPC | Máquina falando com endereço mau | Não |
| Consultas de DNS | Nome ligado a mineração ou controle remoto | Não |
| Planos extras | S3, EKS, Lambda, RDS, malware, IA, processos em execução | Sim, um a um |

As três primeiras são lidas por uma cópia própria. Você **não** precisa ter a trilha ou o *flow log* ligados.

Um limite: a detecção por DNS só vê quem usa o DNS da AWS. Máquina com outro DNS configurado fica invisível nessa parte.

## Ligar e receber

```bash
aws guardduty create-detector --enable --finding-publishing-frequency FIFTEEN_MINUTES --query 'length(DetectorId)'
aws guardduty list-detectors --query 'length(DetectorIds)'
```

```text saída
32
1
```

Um detector por região. Em uma organização, a conta de auditoria liga para todas, inclusive para as que nascerem depois.

O achado segue pelo EventBridge. Este filtro deixa passar só o que é de gravidade **alta ou crítica**:

```json acordar.json
{
  "source": ["aws.guardduty"],
  "detail-type": ["GuardDuty Finding"],
  "detail": { "severity": [{ "numeric": [">=", 7] }] }
}
```

```bash
for achado in varredura mineracao sequencia; do
  printf '%-10s ' $achado
  aws events test-event-pattern --event-pattern file://acordar.json --event file://$achado.json --query Result
done
```

```text saída
varredura  false
mineracao  true
sequencia  true
```

A varredura de portas acontece o dia inteiro em qualquer endereço público. Ela vai para o relatório da semana, e não para o telefone de alguém às três da manhã.

## Ler um achado

```text um tipo, por partes
CryptoCurrency : EC2 / BitcoinTool.B ! DNS
     |            |         |           |
  o objetivo   o alvo    a família   como foi visto
```

| Gravidade | Número | Exemplo |
| --- | --- | --- |
| Baixa | 1 a 3,9 | Alguém testando portas |
| Média | 4 a 6,9 | Login de um lugar incomum |
| Alta | 7 a 8,9 | Credencial do EC2 usada fora da AWS |
| Crítica | 9 a 10 | **Sequência** de ataque montada com vários sinais |

A sequência é a parte mais valiosa. Três sinais médios, que sozinhos ninguém olharia, viram um aviso só quando contam uma história. Vem ligada e não é cobrada à parte.

## Quanto custa

Paga-se pelo volume **lido**. Em São Paulo, em janeiro de 2027: US$ 7 por milhão de eventos do CloudTrail, e US$ 1,75 por GB de rede e DNS nos primeiros 500 GB.

```py conta.py
def mes(milhoes_de_eventos, gb_rede):
    faixas, resta, rede = ((500, 1.75), (2000, 0.88), (7500, 0.44), (float("inf"), 0.26)), gb_rede, 0
    for tamanho, preco in faixas:
        parte = min(resta, tamanho); rede += parte * preco; resta -= parte
    return milhoes_de_eventos * 7 + rede

for nome, eventos, gb in (("conta pequena", 0.3, 5), ("loja com várias equipes", 6, 300), ("tráfego pesado", 40, 6000)):
    print(f"{nome:<25} US$ {mes(eventos, gb):>8.2f}")
```

```bash
python3 conta.py
```

```text saída
conta pequena             US$    10.85
loja com várias equipes   US$   567.00
tráfego pesado            US$  4455.00
```

São 30 dias de teste, por região e por plano. O próprio console mostra a estimativa para a **sua** conta ao fim deles. Uma região sem uso custa centavos, e é nela que um invasor esconde máquinas. Por isso, todas.

Os planos extras se pagam à parte. Comece por S3, se houver dado de cliente, e por malware. Os de execução custam por vCPU e pedem um agente.

## O que fazer com os alarmes falsos

```ramos
Esse achado é normal aqui?
Sim, sempre, deste recurso -> Regra de supressão, estreita: tipo E recurso
Sim, o endereço é nosso -> Lista de IPs confiáveis
Foi um teste de segurança marcado -> Arquive à mão, com anotação
Não sei -> Investigue. Não suprima por cansaço
```

Uma supressão "todos os achados de DNS" silencia também o próximo de verdade.

## Testar o caminho

`aws guardduty create-sample-findings` cria exemplos de todos os tipos, marcados com `[SAMPLE]`. Rode uma vez e confira: o aviso chegou? A quem? Com link? A resposta costuma ser "chegou em um canal que ninguém lê".

## Quando não é a resposta

- Para saber se **há** uma porta aberta: [Config](/conceitos/regras-gerenciadas-e-proprias-na-aws) e Security Hub. O GuardDuty avisa quando alguém **entra**.
- Para **barrar**: WAF, grupos de segurança, SCP.
- Para erros do seu programa: ele não lê os seus logs.

> [!nao] Ele precisa de tempo
>
> A parte que aprende a rotina precisa observar a conta antes de avisar. Para bancos do RDS, a AWS fala em até duas semanas. Nesse começo, quem trabalha são as detecções por lista. Mais um motivo para não deixar para o dia do susto.

> [!atencao] Quem entra, desliga
>
> Uma das primeiras coisas que um invasor com poder faz é desligar o detector. Proteja com uma [SCP](/conceitos/escrever-a-primeira-scp) que nega `guardduty:DeleteDetector` e `guardduty:UpdateDetector` fora do papel da segurança.
