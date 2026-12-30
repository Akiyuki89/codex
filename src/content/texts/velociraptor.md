> [!definicao]
>
> O **Velociraptor** é uma ferramenta livre de **investigação à distância**. Um agente em cada computador responde a perguntas escritas em **VQL**, uma linguagem parecida com SQL, e envia de volta as evidências pedidas.

> [!analogia] O mutirão do cachorro perdido
>
> Sozinho, o dono leva a noite toda. Com o bairro no grupo de mensagens, uma foto e uma pergunta bastam: “ele está no seu quintal?”. Cada um olha o próprio. Em dez minutos há trezentos “não” e um “está aqui, com a orelha machucada”.

```animacao
mutirao-do-cachorro
```

## O problema que ele resolve

Um computador deu sinal. Você achou o arquivo, o caminho e o resumo. A pergunta seguinte é sempre a mesma: **quantas outras?**

| Modo | Tempo para 200 máquinas |
| --- | --- |
| ir de mesa em mesa | dias |
| copiar cada disco | semanas |
| perguntar a todas | minutos, e quem estiver desligada responde ao ligar |

## Três palavras

- **Artefato**: uma pergunta pronta, com nome, como “tarefas agendadas do Windows” ou “histórico do navegador”. Há centenas.
- **Coleta**: rodar artefatos em **uma** máquina.
- **Caçada** (*hunt*): rodar em **todas**, ou em um grupo.

Um exemplo de VQL, para achar um arquivo pelo nome e trazer o resumo dele:

```sql
SELECT OSPath, Size, Mtime, hash(path=OSPath).SHA256 AS sha256
FROM glob(globs="C:/Users/*/AppData/Roaming/upd/*.exe")
```

Repare no que **não** está ali: nenhuma cópia de disco. A máquina calcula, e só a resposta viaja.

## Ler o resultado de uma caçada

Duzentas respostas chegam em uma tabela. O que se procura é a exceção e a **primeira** ocorrência. Um pedaço:

```text caca.csv
maquina,caminho,criado_em,sha256
secretaria-02,C:/Users/lia/AppData/Roaming/upd/upd.exe,2026-11-27T10:41,9f31aa
sala-07,C:/Users/prof/AppData/Roaming/upd/upd.exe,2026-11-25T16:02,9f31aa
cantina-01,C:/Users/beto/AppData/Roaming/upd/upd.exe,2026-11-27T10:58,9f31aa
biblioteca-03,C:/Users/bib/AppData/Roaming/upd/upd.exe,2026-08-02T09:00,1c77d0
```

```text responderam.txt
total 200
responderam 183
```

```py leitura.py
import csv
from collections import defaultdict

linhas = sorted(csv.DictReader(open("caca.csv")), key=lambda l: l["criado_em"])
por = defaultdict(list)
for l in linhas:
    por[l["sha256"]].append(l)

ALVO = "9f31aa"
print(f"com o arquivo do caso: {len(por[ALVO])}")
print(f"a primeira foi {por[ALVO][0]['maquina']}, em {por[ALVO][0]['criado_em']}")
for h, ls in por.items():
    if h != ALVO:
        print(f"mesmo caminho e outro conteúdo: {', '.join(x['maquina'] for x in ls)} -> examinar à parte")

n = dict(l.split() for l in open("responderam.txt"))
print(f"sem resposta: {int(n['total']) - int(n['responderam'])} máquinas. A busca não terminou.")
```

O resultado:

```text saída
com o arquivo do caso: 3
a primeira foi sala-07, em 2026-11-25T16:02
mesmo caminho e outro conteúdo: biblioteca-03 -> examinar à parte
sem resposta: 17 máquinas. A busca não terminou.
```

Três fatos que mudam o caso. A secretaria **não** foi a primeira: a sala 7 veio dois dias antes, e é lá que está a resposta de como entrou. A biblioteca tem outra coisa no mesmo lugar, talvez legítima. E 17 máquinas ainda não falaram.

## O poder, e o cuidado

O mesmo agente que lê também pode **executar** comandos e isolar a máquina. Quem toma o servidor toma a escola inteira. Já houve casos de invasores **instalando** o Velociraptor por conta própria, porque é legítimo e faz tudo o que querem.

- [ ] Servidor em rede própria, nunca na internet aberta.
- [ ] Atualização rápida. Em 2026 saíram várias correções de segurança dele.
- [ ] Entrada só com MFA, e poucas pessoas.
- [ ] Duas pessoas para iniciar caçada que **altera** algo.
- [ ] Registro de quem perguntou o quê, guardado fora.
- [ ] Encontrou o agente em uma máquina e não foi você? Incidente.

## Antes do dia ruim

Instalar durante o incidente é possível e dói. O agente chega às máquinas pela mesma rede que você está tentando fechar.

1. Instale o servidor em ambiente de teste, com cinco máquinas.
2. Rode os artefatos de **persistência** e guarde o resultado como normal.
3. Combine com direção e equipe o que se pode coletar. São computadores com vida dentro.
4. Ensaie uma caçada por trimestre.

## Ele, ou o osquery?

| | osquery | Velociraptor |
| --- | --- | --- |
| Ideia | acompanhar sempre | investigar quando preciso |
| Traz arquivos | não | sim |
| Memória, artefatos forenses | pouco | muito |
| Muda algo na máquina | não | pode |

Quem tem um [EDR](/conceitos/edr-e-xdr) comercial provavelmente já tem uma função de busca parecida. Pergunte ao fornecedor antes de instalar outra coisa.

> [!nao] Só a leitura rodou
>
> O Velociraptor não foi instalado. O VQL segue a documentação, e a tabela é inventada. O programa que lê a tabela rodou.

> [!atencao] Pergunte pelo silêncio
>
> Toda caçada termina com duas listas: quem tem e **quem não respondeu**. A segunda é a que costuma esconder a surpresa.

## Fontes

- [Velociraptor: documentação](https://docs.velociraptor.app/)
- [Velociraptor: avisos de segurança](https://docs.velociraptor.app/announcements/advisories/)
