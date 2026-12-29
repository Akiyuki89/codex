> [!definicao]
>
> **Analisar logs com Python** é ensinar o programa a ler cada linha, guardar só o necessário e responder perguntas com **memória**: “quem errou dez vezes **em um minuto**?”, “e depois, **entrou**?”.

> [!analogia] O contador do pedágio
>
> No **pedágio**, uma pessoa conta os carros. Ela não guarda os carros: faz um risquinho, e o carro **vai embora**. Para saber se há congestionamento, olha só os riscos dos **últimos cinco minutos** e apaga os velhos. Se guardasse cada carro que passou no dia, precisaria de um estacionamento do tamanho da cidade.

```animacao
contador-do-pedagio-cy
```

## O molde da linha

Com [nomes nos grupos](/conceitos/expressoes-regulares-para-seguranca), o código fica legível:

```py
LINHA = re.compile(
    r'(?P<ip>\S+) \S+ \S+ \[(?P<hora>[^\]]+)\] '
    r'"(?P<metodo>[A-Z]+) (?P<caminho>\S+) [^"]*" (?P<status>\d{3}) '
)
JANELA, LIMITE = timedelta(minutes=1), 10
```

## A janela que anda

```py analisa.py (trecho)
def analisa(linhas):
    recentes, alertas, ruins = defaultdict(deque), {}, 0
    for linha in linhas:
        m = LINHA.match(linha)
        if not m:
            ruins += 1
            continue
        if m["metodo"] != "POST" or m["caminho"] != "/login":
            continue
        ip, hora = m["ip"], datetime.strptime(m["hora"], "%d/%b/%Y:%H:%M:%S %z")
        if m["status"] == "401":
            fila = recentes[ip]
            fila.append(hora)
            while hora - fila[0] > JANELA:
                fila.popleft()
            if len(fila) >= LIMITE:
                a = alertas.setdefault(ip, {"ip": ip, "inicio": fila[0].isoformat(), "pico": 0, "entrou": None})
                a["pico"] = max(a["pico"], len(fila))
        elif m["status"] in ("200", "302") and ip in alertas:
            alertas[ip]["entrou"] = alertas[ip]["entrou"] or hora.isoformat()
    return list(alertas.values()), ruins
```

Cada endereço tem uma **fila** de horários. Entra o novo, saem os que têm mais de um minuto. Se sobrarem dez, é alerta. O `elif` guarda a pergunta mais importante: depois da rajada, **alguma entrou?**

```json python3 analisa.py portal.log
{"ip": "203.0.113.77", "inicio": "2026-11-17T10:14:00+00:00", "pico": 47, "entrou": "2026-11-17T10:17:54+00:00"}
```

E, na saída de erros:

```text
1 alertas, 1 linhas fora do padrão
```

O resultado confere com o que achamos à mão com [awk e jq](/conceitos/logs-com-grep-awk-e-jq): mesmo endereço, mesma hora de entrada. Tínhamos colado uma linha cortada no arquivo, e ela foi **contada**. Se esse número subir de repente, o formato do log mudou, e o seu detector ficou cego.

A Ana, que errou duas vezes, não virou alerta. Um limite baixo demais transforma todo distraído em suspeito.

## Um arquivo maior que a paciência

Repetimos o log até 519.600 linhas, 49 MB, e medimos a memória:

| Jeito de ler | Memória máxima |
| --- | --- |
| `for linha in f` | **9 MB** |
| `f.readlines()` | 84 MB |

Com um log de 5 GB, o primeiro continuaria perto dos 9 MB. O segundo derrubaria o programa. A função `analisa` aceita qualquer coisa que dê linhas: um arquivo, um `gzip.open(…, "rt")` ou uma lista de teste.

## O log também recebe texto de estranhos

**Modelo mental.** Se um campo escrito pelo visitante tem uma quebra de linha e o seu programa o grava como veio, ele cria uma **linha inteira** no seu log. É a *log injection*.

Imprimimos o mesmo texto de dois jeitos:

```text
agente: Mozilla/5.0
192.0.2.99 - - linha inventada

agente: 'Mozilla/5.0\n192.0.2.99 - - linha inventada'
```

**Como corrigir.** Com `repr()`, a quebra fica visível e não quebra nada. Melhor ainda, grave em **JSON**: o `json.dumps` já faz isso, e cada evento continua sendo uma linha só. O nosso `analisa.py` escreve assim.

## Testar o detector

```py
def linha(seg, status):
    return f'192.0.2.9 - - [17/Nov/2026:08:00:{seg:02d} +0000] "POST /login HTTP/1.1" {status} 64 "-" "x"'

assert analisa([linha(s, 401) for s in range(9)])[0] == []           # nove: silêncio
assert len(analisa([linha(s, 401) for s in range(10)])[0]) == 1      # dez: alerta
```

- [ ] O teste cobre um a menos e o número exato do limite
- [ ] O programa diz quantas linhas não entendeu
- [ ] Os horários têm fuso
- [ ] O relatório não copia senhas nem tokens

> [!nao] Bloquear sozinho com base no resultado
>
> Um erro no molde, e você tranca a escola inteira para fora. Comece **avisando**. Só automatize o bloqueio depois de semanas sem falso alarme, com prazo para expirar e uma lista de quem nunca bloquear.

> [!atencao] Quem vai devagar passa
>
> Dez por minuto não pega quem tenta uma senha a cada cinco minutos, nem quem usa cem endereços contra a mesma conta. Conte também **por conta**, e por dia. Cada regra enxerga um tipo de pressa.
