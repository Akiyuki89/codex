> [!definicao]
>
> Três decisões mexem na conta mais que qualquer ajuste de texto. O **cache de prompt** guarda o começo repetido do pedido. O **lote** entrega depois, mais barato. E a **escolha do modelo** decide o preço de tudo.

> [!analogia] A costureira e o molde
>
> A costureira corta vinte aventais iguais. Riscar o **molde** dá trabalho uma vez; depois, é só encaixar. Guardou o molde em cima da mesa: se passar muito tempo, alguém o recolhe (cache). O que não é para hoje ela junta e faz **no domingo**, mais barato (lote). E bainha de pano de prato ela dá para a aprendiz, não para a mestra (modelo).

```animacao
molde-da-costureira-aws
```

## O cache

O modelo lê o pedido do começo para o fim. Se o começo for **idêntico** ao de um pedido recente, essa parte não precisa ser lida de novo. A marca `cachePoint` diz até onde vale guardar:

```py com_cache.py
pedido = {
    "modelId": "global.anthropic.claude-haiku-5-5",
    "system": [
        {"text": open("manual_da_loja.txt").read()},        # igual para todos
        {"cachePoint": {"type": "default"}},                 # guarde até aqui
    ],
    "messages": [{"role": "user", "content": [{"text": "Posso trocar banana?"}]}],   # muda sempre
}
```

Nos modelos Claude da família 5, o trecho precisa ter ao menos 512 tokens, e cabem quatro marcas. O guardado dura **cinco minutos** desde o último uso, ou uma hora, se você pedir. Há modelos que guardam sozinhos, sem marca.

## Quando compensa

Na tabela do Claude, gravar no cache custa 1,25 vez a entrada, e ler custa um décimo (valores de janeiro de 2027, na página do fabricante). Manual de 20 mil tokens, 200 perguntas:

```py cache.py
MANUAL, PERGUNTA, VEZES = 20_000, 100, 200

def equivalente(intervalo_min, validade=5):
    total = 0
    for n in range(VEZES):
        quente = n > 0 and intervalo_min <= validade
        total += MANUAL * (0.10 if quente else 1.25) + PERGUNTA
    return round(total)

print(f"sem cache:                 {VEZES * (MANUAL + PERGUNTA):>9} tokens")
print(f"uma pergunta por minuto:   {equivalente(1):>9}")
print(f"uma a cada dez minutos:    {equivalente(10):>9}")
```

```text Tokens de entrada, pelo preço cheio
sem cache:                   4020000 tokens
uma pergunta por minuto:      443000
uma a cada dez minutos:      5020000
```

Movimento constante: um décimo. Movimento parado: **mais caro** que sem cache, porque cada pergunta grava de novo e ninguém lê.

## O que estraga o cache

```text Até onde dois pedidos são iguais
data no fim:     99 % aproveitado
data no começo:  0 % aproveitado
```

Uma data no alto do texto, e nada serve. A regra é **o que não muda vem primeiro**: ferramentas, instruções, documentos. Nome do cliente, hora e pergunta ficam no fim. Confira nos campos `cacheReadInputTokens` e `cacheWriteInputTokens` da resposta.

## O lote

Para classificar 50 mil avaliações antigas, ninguém está esperando na tela. O lote lê os pedidos de um arquivo no S3, um por linha, e grava as respostas em outro:

```json pedidos.jsonl
{"recordId": "av-0001", "modelInput": {"messages": [{"role": "user", "content": [{"text": "Positiva ou negativa? 'Chegou amassado.'"}]}]}}
```

Cuidados: as respostas podem vir **fora de ordem**, e por isso existe o `recordId`; o cache não vale no lote; e **nem todo modelo aceita**. Em janeiro de 2027, o Haiku 5.5 não aceitava. Para ele, resta fazer as chamadas aos poucos.

## Qual modelo

Comece pela tarefa, e não pelo ranking da internet. Monte casos reais com a resposta certa, rode nos candidatos e escolha o **mais barato que passa da nota que você exige**. As notas abaixo são inventadas, para mostrar a conta:

```py escolher.py
# nome, acerto no seu teste, segundos, custo relativo
candidatos = [("pequeno", .93, 0.8, 1), ("médio", .95, 1.9, 6), ("grande", .97, 4.2, 15)]

def escolher(minimo, espera):
    servem = [c for c in candidatos if c[1] >= minimo and c[2] <= espera]
    return min(servem, key=lambda c: c[3])[0] if servem else "nenhum: reveja a tarefa"

print("separar avaliações (90%, 2 s):   ", escolher(.90, 2))
print("responder contrato (96%, 10 s):  ", escolher(.96, 10))
print("responder contrato (96%, 1 s):   ", escolher(.96, 1))
```

O resultado:

```text saída
separar avaliações (90%, 2 s):    pequeno
responder contrato (96%, 10 s):   grande
responder contrato (96%, 1 s):    nenhum: reveja a tarefa
```

```ramos
Por onde começar?
Separar, etiquetar, extrair campos -> o menor modelo da lista
Responder com base em documentos -> um pequeno, subindo se o teste mandar
Programar, planejar, várias ferramentas -> um médio ou grande
Precisa ficar em São Paulo -> só os que rodam na região
```

Dá para misturar: o pequeno atende todos e passa os casos difíceis para o grande.

> [!atencao] Trocar o modelo no escuro
>
> Saiu um mais novo, alguém mudou o nome na configuração, e por três dias as respostas vieram com um aviso a mais que quebrava a tela. Modelo novo é **versão nova** de uma parte do sistema: passa pelo mesmo teste, entra para uma fatia pequena dos clientes e tem volta rápida.
