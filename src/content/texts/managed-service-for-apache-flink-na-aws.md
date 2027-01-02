> [!definicao]
>
> O **Managed Service for Apache Flink** roda programas do **Flink**, que fazem contas sobre uma corrente de eventos **sem esperar ela acabar**: vendas dos últimos cinco minutos, entregador parado há tempo demais, cartão usado em duas cidades. Até 2023 ele se chamava *Kinesis Data Analytics*.

> [!analogia] A moça do placar
>
> Na quermesse, uma moça fica ao lado da barraca com um **placar**: "pastéis vendidos nos últimos dez minutos". A cada dez minutos ela escreve o total e zera. De vez em quando chega um papel atrasado: "vendi dois às 19h09". Ela espera **um minutinho** antes de fechar a conta. Depois disso, papel atrasado não entra mais.

```animacao
placar-da-quermesse-aws
```

## Hora do fato e hora da chegada

Um celular sem sinal manda o evento dois minutos depois. Qual horário vale? O do **fato**. O Flink conta assim, e por isso precisa lidar com atraso.

A **marca d'água** (*watermark*) é uma promessa: "acho que já chegou tudo até as 19h10". Ela anda atrás do evento mais novo, com uma folga que você escolhe. Quando passa do fim de uma janela, a janela fecha.

O programa imita isso em poucas linhas, com janelas de 10 minutos e folga de 2:

```py placar.py
def minuto(h): return int(h[:2]) * 60 + int(h[3:])
def hora(m): return f"{m//60:02}:{m%60:02}"

# (hora em que vendeu, quantidade), na ordem em que CHEGARAM
chegadas = [("19:01", 3), ("19:08", 2), ("19:11", 4), ("19:09", 2),
            ("19:13", 1), ("19:07", 5), ("19:22", 6)]
JANELA, FOLGA = 10, 2
abertas, fechadas, maior = {}, set(), 0

for h, qtd in chegadas:
    m = minuto(h); ini = m - m % JANELA
    if ini in fechadas:
        print(f"{h} chegou tarde demais: {qtd} fora da conta"); continue
    abertas[ini] = abertas.get(ini, 0) + qtd
    maior = max(maior, m)
    for j in sorted(list(abertas)):
        if j + JANELA <= maior - FOLGA:
            print(f"{hora(j)} a {hora(j + JANELA)}: {abertas.pop(j)} pastéis"); fechadas.add(j)
```

O resultado:

```text saída
19:00 a 19:10: 7 pastéis
19:07 chegou tarde demais: 5 fora da conta
19:10 a 19:20: 5 pastéis
```

O evento das 19h09 chegou **depois** do das 19h11 e entrou, porque a janela ainda esperava. O das 19h07 chegou quando ela já tinha fechado. Folga maior perde menos eventos e atrasa o resultado: não existe valor certo, existe o que o negócio aguenta.

A última venda, das 19h22, não apareceu. A janela dela só fecha quando vier um evento mais novo. Em horário de pouco movimento, isso confunde muita gente.

## Os tipos de janela

| Janela | Responde |
|---|---|
| **Fixa** (*tumbling*) | vendas de cada bloco de 10 minutos |
| **Deslizante** (*hopping*) | média dos últimos 10 minutos, atualizada a cada 1 |
| **Por sessão** | tudo que a pessoa fez até ficar 30 minutos quieta |

Em SQL do Flink, a janela fixa fica assim (para rodar no serviço, não executado aqui):

```sql pasteis.sql
SELECT window_start, SUM(quantidade) AS pasteis
FROM TABLE(TUMBLE(TABLE vendas, DESCRIPTOR(vendido_em), INTERVAL '10' MINUTES))
GROUP BY window_start, window_end;
```

## Memória que não se perde

O placar na mão da moça é o **estado**. Se a máquina cair, ele some? O Flink grava o estado de tempos em tempos (um **checkpoint**) junto com a posição na corrente. Ao voltar, continua dali, sem contar duas vezes **dentro dele**. O destino precisa aceitar repetição: gravar "total das 19h = 7" de novo não muda nada; "some 7" muda.

Antes de publicar uma versão nova, o serviço tira uma foto completa, o **snapshot**. Se a versão nova falhar, dá para voltar com a memória intacta.

## O que o serviço faz por você

**Do código ao resultado**

```fluxo
Escrever | Java, Python ou SQL
Empacotar e enviar ao S3 | um arquivo
Criar a aplicação | versão do Flink e paralelismo
Ligar as pontas | lê do Kinesis ou do MSK, grava no S3, em banco ou em outro stream
Rodar sem fim | checkpoints, troca de máquina e escala automática
```

Em janeiro de 2027, o serviço documenta as versões 1.15, 1.18, 1.19, 1.20, 2.2 e 2.3. Comece pela mais nova que os seus conectores aceitem. Os **notebooks Studio** deixam explorar uma corrente com SQL, na tela, antes de escrever o programa.

## Tamanho e custo

A medida é a **KPU**: 1 vCPU, 4 GB de memória e 50 GB de disco. O cálculo é:

```text
KPUs = paralelismo ÷ paralelismo por KPU
```

Com paralelismo 8 e 4 por KPU, são **2 KPUs**. A cota inicial é de 64 por aplicação. Você paga pelas KPUs **ligadas**, todas as horas, e mais uma reservada para a coordenação de cada aplicação. Confira o valor da KPU-hora na página do serviço, e desligue o que for de teste: uma corrente sem eventos custa igual.

## Quando não usar

```ramos
Que conta eu preciso fazer?
Tratar um evento por vez, sem lembrar do anterior -> Lambda lendo o stream
Somar por hora e ver no dia seguinte -> Firehose no S3 e uma consulta
Contador por minuto, pouco volume -> Lambda com DynamoDB
Janelas, junção de correntes, padrões no tempo -> Flink
```

O [Firehose](/conceitos/amazon-data-firehose) resolve o segundo caso com uma configuração, sem programa.

> [!atencao] O estado que só cresce
>
> Uma janela por cliente, sem prazo para esquecer, guarda na memória todos os clientes que já passaram. Funciona por três semanas e cai na quarta. Defina um **tempo de vida** para o estado e ponha um alarme no tamanho do checkpoint.
