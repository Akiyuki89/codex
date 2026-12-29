> [!definicao]
>
> **Força bruta** é tentar muitas senhas contra uma conta. **Password spraying** é tentar **uma** senha comum contra muitas contas, devagar, para não acionar o bloqueio. Cada uma deixa um **desenho** diferente nas recusas.

> [!analogia] As chaves do corredor
>
> No corredor do hotel, alguém testa **cem chaves** em uma porta. Faz barulho, e o vizinho reclama. Outra pessoa é mais esperta: pega **uma chave** e experimenta, de leve, em **todas as portas**. Cada hóspede ouve só **um** barulhinho e volta a dormir. Só quem olha o corredor **inteiro**, pela câmera, percebe o passeio.

```animacao
chaves-do-corredor-cy
```

## Modelo mental

| Desenho | Por conta | Por endereço | Quem percebe |
| --- | --- | --- | --- |
| Muitas senhas, uma conta | **Muitas** recusas | Muitas | Contagem por conta |
| Uma senha, muitas contas | Uma ou duas | **Muitas contas** | Contagem por endereço |
| Muitos endereços, uma conta | Muitas | Uma cada | Contagem de **origens** |

No ATT&CK, são a T1110.001 e a [T1110.003](https://attack.mitre.org/techniques/T1110/003/).

## Três contagens em um programa

O arquivo de teste tem cinco histórias inventadas: as três da tabela, o Rui que errou três vezes, e 35 alunos entrando pelo mesmo endereço, que é o da escola.

```py senhas.py
import json
from collections import defaultdict
from datetime import datetime, timedelta

JANELA = timedelta(minutes=10)
por_conta, por_ip, origens = defaultdict(list), defaultdict(list), defaultdict(list)
avisados = set()


def recentes(fila, agora):
    while fila and agora - fila[0][0] > JANELA:
        fila.pop(0)
    return fila


def avisa(tipo, alvo, texto):
    if (tipo, alvo) not in avisados:
        avisados.add((tipo, alvo))
        print(f"{agora:%H:%M:%S}  {tipo:14} {alvo:14} {texto}")


for linha in open("logins.jsonl"):
    e = json.loads(linha)
    agora = datetime.fromisoformat(e["hora"])
    if e["ok"]:
        if ("muitas contas", e["ip"]) in avisados:
            avisa("ENTROU", e["conta"], f"depois das recusas de {e['ip']}")
        continue
    por_conta[e["conta"], e["ip"]].append((agora,))
    por_ip[e["ip"]].append((agora, e["conta"]))
    origens[e["conta"]].append((agora, e["ip"]))
    if len(recentes(por_conta[e["conta"], e["ip"]], agora)) >= 10:
        avisa("muitas senhas", e["conta"], f"10 recusas de {e['ip']}")
    if len({c for _, c in recentes(por_ip[e["ip"]], agora)}) >= 15:
        avisa("muitas contas", e["ip"], "15 contas diferentes recusadas")
    if len({i for _, i in recentes(origens[e["conta"]], agora)}) >= 20:
        avisa("muitas origens", e["conta"], "20 endereços contra a mesma conta")
```

O resultado:

```text saída
22:00:36  muitas senhas  ana            10 recusas de 198.51.100.7
22:07:06  muitas contas  203.0.113.9    15 contas diferentes recusadas
22:11:09  ENTROU         aluno041       depois das recusas de 203.0.113.9
22:24:07  muitas origens marta          20 endereços contra a mesma conta
```

O **Rui** não aparece. A **escola**, com 35 contas no mesmo endereço, também não: a regra conta contas **recusadas**, e não contas.

A linha que acorda alguém é a terceira. O `aluno041` usava a senha que todo mundo usa.

## Como aparece no seu log

- **Aplicação e proxy:** muitos 401 na mesma rota
- **Windows:** evento 4625. No domínio, o 4771 e o 4776
- **Nuvem e identidade:** relatório de entradas, com o motivo da recusa
- **Um detalhe útil:** o motivo “conta não existe” repetido mostra alguém **adivinhando nomes**

## Os números são seus

Dez, quinze e vinte serviram ao exemplo. Para descobrir os seus:

**Uma tarde de histórico**

```fluxo
Separe 30 dias de recusas
Qual a maior quantidade por conta, em 10 minutos?
Qual a maior por endereço?
Ponha o corte um pouco acima
Rode de novo: quantos alertas teriam saído?
```

Quem ataca com calma espalha por **dias**. Faça uma segunda contagem com janela de 24 horas e corte menor, que vai para a fila em vez de tocar o telefone.

## Como corrigir de verdade

| Medida | Resolve |
| --- | --- |
| **Passkey** ou MFA forte | A senha certa deixa de bastar |
| Recusar senhas conhecidas em vazamentos | A senha que todo mundo usa |
| Atraso crescente por conta **e** por origem | O volume |
| Resposta igual para conta que existe e que não existe | A adivinhação de nomes |
| Fechar protocolos antigos sem MFA | A porta dos fundos |

- [ ] Tenho as três contagens, e não só a primeira
- [ ] O acerto depois das recusas é um alerta **separado** e mais grave
- [ ] A conta que entrou assim é bloqueada e a pessoa recebe uma ligação
- [ ] Endereços da própria organização estão marcados

> [!nao] Bloquear a conta depois de três erros
>
> Vira uma arma: qualquer um tranca a diretora do lado de fora, basta errar de propósito. Prefira **atrasar** e pedir uma segunda prova.

> [!atencao] Para praticar o outro lado
>
> O exercício ofensivo pertence às plataformas de treino. A [Web Security Academy](https://portswigger.net/web-security/authentication) tem laboratórios de autenticação com alvos feitos para isso.
