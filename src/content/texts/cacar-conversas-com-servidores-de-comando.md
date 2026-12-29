> [!definicao]
>
> **Comando e controle**, ou *C2*, é o canal por onde uma máquina invadida **recebe ordens**. Em geral, é ela quem liga para fora, de tempos em tempos. Essa chamada repetida se chama *beaconing*.

> [!analogia] Já chegou?
>
> Viagem de carro. O irmão mais novo pergunta “**já chegou?**”. Cinco minutos depois, de novo. E de novo. Sempre a mesma frase, do mesmo tamanho. O irmão mais velho também fala, mas é conversa: ora conta uma história, ora fica quieto meia hora. De olhos fechados, sem entender as palavras, a mãe sabe quem é quem. Só pelo **ritmo**.

```animacao
ja-chegou-cy
```

## Modelo mental

O firewall barra quem **chega** de fora. Por isso, o programa invasor faz o contrário: ele **sai**, como qualquer navegador, e pergunta “tem ordem para mim?”. Quase sempre a resposta é “não”.

No ATT&CK, é a tática [TA0011](https://attack.mitre.org/tactics/TA0011/). Usar protocolos comuns, como o da web, é a técnica [T1071](https://attack.mitre.org/techniques/T1071/).

## O que o ritmo revela

| Característica | Pessoa | Programa pedindo ordens |
| --- | --- | --- |
| Intervalo | Muito irregular | Parecido, com pequena variação |
| Tamanho | Varia bastante | Quase sempre igual |
| Horário | Expediente | Dia, noite e feriado |
| Destino | Muita gente vai | **Uma** ou duas máquinas |

Nada disso exige abrir a cifra. Bastam hora, origem, destino e quantidade.

## Medir

O programa calcula o intervalo médio e a **variação** dele. Zero é um relógio; perto de 1 é uma pessoa navegando:

```py sinal.py
import csv
from collections import defaultdict
from statistics import mean, pstdev

conexoes = defaultdict(list)
for c in csv.DictReader(open("conexoes.csv")):
    conexoes[c["maquina"], c["destino"]].append((float(c["seg"]), int(c["bytes"])))
maquinas_por_destino = defaultdict(set)
for maquina, destino in conexoes:
    maquinas_por_destino[destino].add(maquina)

print(f"{'máquina':8} {'destino':26} {'vezes':>5} {'a cada':>7} {'variação':>8} {'tamanho':>8} {'máquinas':>8}")
for (maquina, destino), lista in sorted(conexoes.items()):
    if len(lista) < 20:
        continue
    tempos = [t for t, _ in lista]
    saltos = [b - a for a, b in zip(tempos, tempos[1:])]
    variacao = pstdev(saltos) / mean(saltos)
    tamanhos = [b for _, b in lista]
    iguais = pstdev(tamanhos) / mean(tamanhos) < 0.1
    poucas = len(maquinas_por_destino[destino]) <= 2
    marca = "<- OLHAR" if variacao < 0.35 and iguais and poucas else ""
    print(f"{maquina:8} {destino:26} {len(lista):5} {mean(saltos):6.0f}s {variacao:8.2f} "
          f"{'iguais' if iguais else 'variam':>8} {len(maquinas_por_destino[destino]):8} {marca}")
```

Um dia de quatro máquinas da secretaria, com dados gerados por mim:

```text saída
máquina  destino                    vezes  a cada variação  tamanho máquinas
sec-02   atualiza.editor.example       32    901s     0.02   iguais        4
sec-02   noticias.example             132    218s     0.98   variam        4
sec-02   radio.example                482     60s     0.03   variam        1
sec-03   atualiza.editor.example       32    899s     0.02   iguais        4
sec-03   cdn-imagens.example.net       98    295s     0.12   iguais        1 <- OLHAR
sec-03   noticias.example             107    270s     1.17   variam        4
```

Tirei as linhas repetidas das outras duas máquinas. Leia os três regulares:

- **atualiza:** o mais regular de todos, mas nas **quatro** máquinas. É o editor de textos
- **radio:** só em uma, mas cada pedaço tem tamanho diferente. É alguém ouvindo música
- **cdn-imagens:** regular, igual **e** solitário. O nome parece inocente, e não prova nada

Só a **soma** dos três sinais separou o caso.

## Investigar o candidato

**Do destino ao programa**

```fluxo
Desde quando? Procure a primeira vez
Qual programa abriu a conexão?
Quem o iniciou?
O que mais mudou na máquina naquele dia?
```

O segundo passo pede registro na **máquina**, como o do [Sysmon](/conceitos/sysmon) ou do EDR. A rede sabe qual computador foi; não sabe qual programa.

Também ajuda olhar a **idade do domínio**. Registrado há seis dias e já visitado a cada cinco minutos merece atenção.

## Ferramentas prontas

A [RITA](https://github.com/activecm/rita), de código aberto, faz esse cálculo sobre registros do Zeek. Aqui usei apenas o programa acima.

## Como corrigir

- **Servidor não navega:** lista curta de destinos, o resto recusado
- **DNS só pelo servidor da casa,** com registro das consultas
- **Domínios recém-criados** bloqueados por alguns dias, com caminho para exceção
- **Máquina confirmada:** isolar da rede, **sem desligar**, e chamar a resposta

- [ ] Guardo as conexões de saída por 30 dias ou mais
- [ ] Sei dizer quais destinos só **uma** máquina visita
- [ ] Atualizadores conhecidos estão em uma lista com dono
- [ ] Consigo ligar uma conexão ao programa que a abriu

> [!nao] Bloquear o endereço e dar por resolvido
>
> O programa continua lá e pode ter um segundo endereço. O bloqueio é uma contenção. Falta achar e limpar a máquina.

> [!atencao] O ritmo pode ser disfarçado
>
> Intervalos muito longos ou bem sorteados escapam desta conta. Uma chamada por dia, por exemplo, nem chega às 20 conexões mínimas. Nesses casos, o que resta é a **raridade** do destino e o programa na máquina.
