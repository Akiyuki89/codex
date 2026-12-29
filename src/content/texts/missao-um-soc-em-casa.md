> [!definicao]
>
> Nesta **missão**, você junta o módulo inteiro em um centro de operações do tamanho de uma mesa: registros entram, regras reconhecem, um caso aparece, e você escreve o que aconteceu.

> [!analogia] A estação de trem de brinquedo
>
> O avô e o neto montam uma **ferrovia** na mesa. No primeiro dia, um **trilho em círculo** e um trem. Só isso, e já **anda**. No segundo, um sinal. No terceiro, uma ponte. O vizinho comprou a caixa enorme, com cem peças, e espalhou tudo no chão. Faz seis meses, e o trem dele **nunca deu uma volta**.

```animacao
ferrovia-na-mesa-cy
```

## O primeiro círculo

Antes de instalar qualquer produto, faça a volta completa com um programa. Este lê eventos, aplica quatro regras e junta por conta:

```py soc.py
import json
import sys
from collections import defaultdict
from datetime import datetime, timedelta

REGRAS = {
    "muitas recusas": lambda e, m: e["acao"] == "login" and not e["ok"] and m["recusas"][e["conta"]] == 10,
    "entrou depois das recusas": lambda e, m: e["acao"] == "login" and e["ok"] and m["recusas"][e["conta"]] >= 10,
    "conta nova": lambda e, m: e["acao"] == "conta_criada" and e["autor"] != "ansible",
    "muitos dados": lambda e, m: e["acao"] == "envio" and e["gb"] > 5,
}
memoria = {"recusas": defaultdict(int)}
casos, lidos = {}, 0

for linha in sys.stdin:
    e = json.loads(linha)
    lidos += 1
    hora = datetime.fromisoformat(e["hora"])
    if e["acao"] == "login" and not e["ok"]:
        memoria["recusas"][e["conta"]] += 1
    for nome, regra in REGRAS.items():
        if regra(e, memoria):
            caso = casos.setdefault(e["conta"], {"inicio": hora, "fatos": []})
            if hora - caso["inicio"] < timedelta(hours=4):
                caso["fatos"].append(f"{hora:%H:%M} {nome} em {e['maquina']}")

print(f"{lidos} eventos lidos")
for conta, c in casos.items():
    grave = len(c["fatos"]) >= 3
    print(f"{'CASO GRAVE' if grave else 'anotado':10} {conta}: " + " | ".join(c["fatos"]))
```

Demos a ele um dia fictício, com 227 eventos:

```text saída
227 eventos lidos
anotado    rui: 07:09 muitas recusas em vpn
CASO GRAVE deploy: 22:09 muitas recusas em portal | 22:14 entrou depois das recusas em portal | 22:20 conta nova em portal | 23:40 muitos dados em arquivos
```

O Rui errou a senha onze vezes de manhã. A conta `deploy` tem uma **história**, em quatro atos. As 23 recusas espalhadas dos alunos não aparecem.

É um brinquedo: não esquece recusas antigas nem lê vários arquivos. E já tem as quatro partes de um SOC.

## Quatro semanas

| Semana | Acrescente | Pronto quando |
| --- | --- | --- |
| **1** | Duas VMs na [rede isolada](/conceitos/rede-isolada-para-estudos). Uma gera, outra recebe | Um login na primeira aparece na segunda |
| **2** | [auditd](/conceitos/auditd) ou [Sysmon](/conceitos/sysmon), e horários em UTC | Criar uma conta aparece em menos de um minuto |
| **3** | Quatro regras no Git, com testes | Uma regra quebrada é barrada |
| **4** | Um caso simulado, e o relatório | Alguém de fora entende |

Só depois troque o programa por um SIEM de verdade. O [Wazuh](https://documentation.wazuh.com/current/quickstart.html) pede uma máquina com 8 GB de memória. Se o seu notebook não aguenta, o arquivo JSON e o `jq` ensinam a mesma coisa.

## O caso simulado

Você faz os dois papéis, com ações de administração comuns, na **sua** máquina:

**Um roteiro inofensivo**

```fluxo
Erre a sua senha doze vezes
Entre com a certa
Crie a conta "teste-soc"
Copie um arquivo grande e inútil para a outra VM
Agora esqueça que foi você
Investigue só pelos registros
```

Dois dias entre a ação e a investigação ajudam a esquecer. Melhor ainda: peça a uma amiga para escolher a hora.

## O relatório

```text relatorio-01.md
RESUMO     A conta deploy foi usada por outra pessoa em 28/12, das 22:14 às 23:40
LINHA DO TEMPO
  22:00-22:11  12 recusas no portal
  22:14        entrou
  22:20        criou a conta suporte2
  23:40        18,6 GB saíram do servidor de arquivos
PERCEBEMOS EM   22:09, pela regra "muitas recusas"
PODERIA SER     22:00, com alerta por origem nova
NÃO SEI         o que havia nos 18,6 GB: o servidor não registra leitura
CONTER          encerrar sessões, trocar a credencial, desativar suporte2
MUDAR           MFA na conta deploy; registrar leitura de arquivos
```

A linha **NÃO SEI** é a mais valiosa. Ela aponta a próxima fonte a ligar, e mostra honestidade a quem lê.

## Entrega

- [ ] A rede é isolada, e conferi
- [ ] Todos os dados são inventados
- [ ] Quatro regras, com exemplos que disparam e que não
- [ ] Um alarme falso medido e reduzido
- [ ] Um relatório de uma página
- [ ] Um desenho do caminho dos logs
- [ ] Publicado, **sem** endereço, nome ou senha da minha casa

> [!nao] Colecionar ferramentas
>
> Seis produtos instalados e nenhum caso escrito rendem uma tela cheia de gráficos vazios. Em uma entrevista, a pergunta será “conte algo que você investigou”.

> [!atencao] Observe só o que é seu
>
> Capturar o tráfego da família, da república ou do vizinho é bisbilhotar, mesmo “para estudar”. Mantenha o laboratório nas suas máquinas, com os seus dados inventados.
