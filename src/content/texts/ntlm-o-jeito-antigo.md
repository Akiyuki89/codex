> [!definicao]
>
> **NTLM** é o método antigo do Windows para confirmar identidade. O servidor manda um número sorteado, o computador devolve uma conta feita com o **resumo da senha** e aquele número. Está obsoleto, e continua em muitas redes por compatibilidade.

> [!analogia] A senha do forte apache
>
> De cima do forte, um grita: *trovão!* Quem sabe responde: *relâmpago!* Funciona bem, até um menino de fora descobrir o truque. Ele corre até o **outro** forte, ouve *trovão!*, grita isso para os seus amigos, escuta *relâmpago!* e volta com a resposta. Ninguém nos fortes percebe que havia alguém no meio.

```animacao
forte-trovao
```

## Como funciona

```py desafio.py
import hashlib
import hmac
import secrets

resumo = hashlib.sha256(b"senha da ana").digest()      # o NTLM real usa outro resumo, sem sal

def resposta(resumo, desafio):
    return hmac.new(resumo, desafio, hashlib.sha256).hexdigest()[:16]

guardado = resumo                                      # o servidor também só tem o resumo
for i in (1, 2):
    d = secrets.token_bytes(8)
    r = resposta(resumo, d)
    print(f"entrada {i}: desafio {d.hex()}  resposta {r}  confere: {r == resposta(guardado, d)}")
print("quem respondeu precisou da senha? Não. Só do resumo.")
```

O resultado:

```text saída
entrada 1: desafio 7cbe3acf2f5d8711  resposta 1e7211f24d1e116c  confere: True
entrada 2: desafio cb98ed238656cd4b  resposta 07ec1c74571f17de  confere: True
quem respondeu precisou da senha? Não. Só do resumo.
```

A senha nunca passa pela rede. Bom. Mas olhe a última linha: quem tem o **resumo** não precisa da senha. Isso é [pass-the-hash](/conceitos/pass-the-hash-e-pass-the-ticket).

## Os três defeitos

1. **Resumo que vale como senha.** E sem [sal](/conceitos/hash-sal-e-senhas): duas pessoas com a mesma senha têm o mesmo resumo.
2. **Não confere com quem fala.** O menino no meio leva o desafio de um lado e a resposta do outro. É o repasse, ou *relay*.
3. **Resposta testável longe dali.** Quem grava desafio e resposta pode experimentar palpites no próprio computador.

Contra o segundo existem remendos bons: **assinatura** no SMB e no LDAP, e a proteção estendida (EPA) nas páginas internas. Eles amarram a resposta à conversa certa.

## O estado em 2026

- A Microsoft declarou o NTLM **obsoleto** em 2024. Isso quer dizer: sem melhorias, com saída prevista.
- O **NTLMv1** já saiu do Windows 11 24H2 e do Windows Server 2025.
- O plano público da empresa é vir **desligado por padrão** em versões futuras. Confira a situação na sua versão antes de contar com isso.

Não espere. O trabalho de achar quem usa é seu de qualquer jeito.

## Achar quem usa

A política *Restringir NTLM: auditar* registra sem bloquear. Um resumo de uma semana, inventado:

```py ntlm.py
import csv
from collections import Counter

c = Counter(tuple(l.values()) for l in csv.DictReader(open("ntlm.csv"), delimiter=";"))
for (conta, de, para, versao, alvo), n in c.most_common():
    if conta.endswith("-adm"):
        nota = "URGENTE: conta poderosa no jeito antigo"
    elif versao == "NTLMv1":
        nota = "URGENTE: versão 1"
    elif alvo == "IP":
        nota = "chamar pelo nome já resolve?"
    else:
        nota = "servidor sem Kerberos: ver SPN"
    print(f"{n:>4}  {conta:<10}{de:<11}-> {para:<7}{nota}")
```

O resultado:

```text saída
 412  svc-scan  IMP-02     -> ARQ-01 chamar pelo nome já resolve?
 250  beto      CANTINA-01 -> PDV-01 servidor sem Kerberos: ver SPN
  96  lia       SEC-02     -> ARQ-01 chamar pelo nome já resolve?
  31  svc-ponto PONTO-01   -> BD-01  URGENTE: versão 1
   8  eva-adm   SEC-02     -> DC-01  URGENTE: conta poderosa no jeito antigo
```

Mais da metade é endereço digitado como número. Trocar por nome, no atalho e na impressora, elimina sem comprar nada. O caso do ponto eletrônico pede conversa com o fornecedor.

## Tirar por etapas

**Do barulho ao silêncio**

```fluxo
Auditar um mês, com o fim de mês dentro
Trocar IP por nome e registrar o SPN que falta
Recusar NTLMv1 em todo lugar
Protected Users para as contas poderosas: elas não usam NTLM
Bloquear em um servidor por vez, com lista de exceções
Bloquear no domínio
```

Enquanto não termina: assinatura obrigatória no SMB, assinatura e *channel binding* no LDAP, EPA nas páginas internas e [LLMNR desligado](/conceitos/ataques-na-rede-local-e-como-trava-los).

## Perceber

- **4776** no controlador: alguém foi conferido por NTLM;
- **4624** com pacote `NTLM` em vez de `Kerberos`, vindo de máquina nova;
- NTLM saindo **para a internet** (porta 445). Bloqueie na borda. Um documento malicioso pode fazer o Windows se apresentar a um servidor de fora.

- [ ] Auditoria ligada, com responsável por ler.
- [ ] Porta 445 de saída bloqueada.
- [ ] NTLMv1 recusado.
- [ ] Lista de exceções com data.

> [!nao] Conta de brinquedo
>
> O exemplo usa HMAC com SHA-256 para mostrar a ideia. O NTLM usa outros algoritmos. Os registros são inventados, e nenhum repasse foi feito.

> [!atencao] Comece pela borda
>
> Barrar a 445 para fora é uma regra, sem efeito colateral na maioria das redes. Faça antes de tudo.

## Fontes

- [Microsoft: visão geral do NTLM](https://learn.microsoft.com/en-us/windows-server/security/kerberos/ntlm-overview)
- [Microsoft: recursos obsoletos do Windows](https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features)
