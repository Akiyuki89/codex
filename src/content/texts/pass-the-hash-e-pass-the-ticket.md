> [!definicao]
>
> ***Pass-the-hash*** é entrar em outra máquina usando o **resumo** da senha, sem conhecê-la. ***Pass-the-ticket*** é o mesmo com um **ingresso** do Kerberos copiado. Nos dois casos, a pessoa apresenta uma prova legítima que não é dela.

> [!analogia] O tíquete do estacionamento
>
> O manobrista não pergunta seu nome. Pega o papel, confere o número e traz o carro. Se você deixou o papel cair, o carro vai para quem achou. Trocar a fechadura da sua casa não ajuda em nada. O que ajuda é avisar a cabine, ou o papel **só valer com a sua placa**.

```animacao
tiquete-do-manobrista
```

## O que cada prova permite

| | Resumo (hash) | Ingresso |
| --- | --- | --- |
| Vem de | memória ou arquivo de contas | memória |
| Serve para | [NTLM](/conceitos/ntlm-o-jeito-antigo), e pedir ingressos | o que está escrito nele |
| Vale até | a **troca** da senha | o **vencimento**, em geral 10 horas |
| Depende de | ser administrador da máquina de onde saiu | idem |

A última linha é boa notícia. Para copiar a prova de **outra** pessoa, é preciso já ter poder total na máquina onde ela está. Tire o poder local das pessoas e o ataque perde o começo.

## Por que uma máquina vira trinta

A imagem de instalação cria o mesmo administrador local, com a mesma senha, em todas as estações. Mesma senha, mesmo resumo. O da `SEC-02` abre as outras vinte e nove.

```py alcance.py
import random

r = random.Random(3)
MAQ = [f"EST-{i:02}" for i in range(1, 31)]

def alcance(senha_de, bloqueia_rede=False):
    dominadas, fila = {"EST-01"}, ["EST-01"]
    while fila:
        m = fila.pop()
        for o in MAQ:
            if o not in dominadas and not bloqueia_rede and senha_de[o] == senha_de[m]:
                dominadas.add(o)
                fila.append(o)
    return len(dominadas)

igual = {m: "imagem-2021" for m in MAQ}
duas = {m: ("imagem-2021" if i < 18 else "imagem-2024") for i, m in enumerate(MAQ)}
unica = {m: r.randbytes(8) for m in MAQ}
print("mesma senha em todas          :", alcance(igual), "máquinas")
print("duas imagens, duas senhas     :", alcance(duas), "máquinas")
print("uma senha por máquina (LAPS)  :", alcance(unica), "máquina")
print("mesma senha, sem uso pela rede:", alcance(igual, True), "máquina")
```

O resultado:

```text saída
mesma senha em todas          : 30 máquinas
duas imagens, duas senhas     : 18 máquinas
uma senha por máquina (LAPS)  : 1 máquina
mesma senha, sem uso pela rede: 1 máquina
```

As duas últimas linhas são consertos diferentes para o mesmo problema. Faça os dois.

## As três configurações

**1. Senha única por máquina**, com [LAPS](/conceitos/laps-e-senhas-de-administrador-local).

**2. Conta local sem uso pela rede.** Nos direitos de usuário, negue o acesso **pela rede** e por **Área de Trabalho Remota** ao grupo “Conta local e membro do grupo Administradores” (`S-1-5-114`). Ela continua servindo na frente da máquina, que é para isso que existe.

**3. Contas poderosas fora das estações.** Se a prova da Eva nunca esteve na `SEC-02`, não há o que copiar. É o tema de [camadas](/conceitos/contas-em-camadas-tiering).

Somam-se Credential Guard, proteção da LSA e o grupo Protected Users, que estão em [credenciais na memória](/conceitos/credenciais-na-memoria-e-como-protege-las).

## Troquei a senha. Acabou?

Depende de qual prova foi copiada:

```ramos
O que ainda funciona
Resumo da senha -> para na troca
Ingresso já emitido -> continua até vencer
Senha de conta de computador -> troque a da máquina também
Chave krbtgt -> o caso é outro: domínio perdido
```

Por isso a resposta tem três partes: **trocar** a senha, **encerrar** as sessões e **reiniciar** a máquina de onde a prova saiu. E esperar o vencimento dos ingressos com vigilância dobrada.

## Perceber

A entrada é correta: conta certa, prova certa. O que está errado é o **contexto**.

```py contexto.py
import csv
from collections import defaultdict

CASA = {"lia": {"SEC-02"}, "eva-adm": {"ADM-01"}}
local = defaultdict(set)
for l in csv.DictReader(open("entradas.csv")):
    c, o = l["conta"], l["origem"]
    if c == "adm-local" and l["tipo"] == "3":
        local[o].add(l["destino"])
    elif l["tipo"] == "9":
        print(f"{l['hora']} {c} em {o}: entrada tipo 9, com credencial de outra pessoa. Quem é o alvo?")
    elif c in CASA and o not in CASA[c]:
        print(f"{l['hora']} {c} usada a partir de {o}, que não é a máquina dela")
for o, d in local.items():
    if len(d) >= 3:
        print(f"conta LOCAL saindo de {o} para {len(d)} estações: {', '.join(sorted(d))}")
```

O resultado:

```text saída
11:47 eva-adm usada a partir de LAB-07, que não é a máquina dela
11:50 lia em SEC-02: entrada tipo 9, com credencial de outra pessoa. Quem é o alvo?
conta LOCAL saindo de SEC-02 para 3 estações: SEC-05, SEC-06, SEC-07
```

O **tipo 9** aparece quando alguém abre um programa “como outra pessoa, só na rede”. O suporte usa, às vezes. Pergunte.

A última regra é a de maior retorno: conta **local** entrando pela rede em outras estações não deveria acontecer nunca, depois da configuração 2.

- [ ] Conta local negada na rede e na área remota.
- [ ] Senha local única.
- [ ] Tabela de “máquina de casa” das contas poderosas.
- [ ] Plano de resposta com as três partes escritas.

Quem quiser ver o ataque por dentro encontra laboratórios no TryHackMe e no Hack The Box.

> [!nao] Nada foi copiado
>
> Os registros são inventados, e o alcance é uma simulação de senhas iguais. O artigo não mostra como extrair nem apresentar provas.

> [!atencao] Um teste honesto
>
> Pegue a senha de administrador local de uma estação e tente, com autorização, em outra. Se abrir, você sabe o que fazer esta semana.

## Fontes

- [ATT&CK: material de autenticação alternativo](https://attack.mitre.org/techniques/T1550/)
- [Microsoft: contas locais e uso pela rede](https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/local-accounts)
