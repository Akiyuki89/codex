> [!definicao]
>
> O **AD CS** é o serviço do Windows que emite certificados para o domínio: computadores, Wi-Fi, assinatura, entrada de pessoas. As regras de cada tipo ficam em um **modelo**. Um modelo mal configurado deixa uma pessoa comum pedir um certificado **em nome de outra**.

> [!analogia] A máquina de crachás do evento
>
> Na entrada há um quiosque: digite seu nome, ele imprime. Rápido, sem fila. Só que o quiosque imprime **o que você digitar**. O estagiário escreveu *Presidente*, por brincadeira. O crachá saiu com holograma, foto e tudo. E abriu a sala da diretoria.

```animacao
quiosque-de-crachas
```

## As três caixinhas

O caso clássico, chamado **ESC1**, precisa de três opções marcadas no mesmo modelo:

1. **quem pede informa o nome** (o campo *Subject* vem no pedido);
2. o certificado serve para **entrar** no domínio (autenticação de cliente);
3. **pessoas comuns** podem se inscrever, sem aprovação.

Cada uma é legítima sozinha. Um servidor de site precisa informar o próprio nome. As três juntas formam o quiosque.

## Ler os seus modelos

```py modelos.py
import json

COMUM = {"Domain Users", "Authenticated Users", "Domain Computers", "Everyone"}
for m in json.load(open("modelos.json")):
    entra = "Autenticação de cliente" in m["uso"] or not m["uso"]
    todos = bool(COMUM & set(m["inscreve"]))
    n = []
    if m["nome_no_pedido"] and entra and todos and not m["aprovacao"]:
        n.append("CRÍTICO: qualquer um pede em nome de outro")
    if COMUM & set(m["edita"]):
        n.append("CRÍTICO: qualquer um EDITA o modelo")
    if not m["uso"]:
        n.append("sem uso definido: serve para tudo")
    if "Agente de solicitação" in m["uso"]:
        n.append("pede por outras pessoas: exigir aprovação")
    print(f"{m['nome']:<14}{'; '.join(n) or 'ok'}")
```

O resultado:

```text saída
Usuario       ok
ServidorWeb   ok
WiFi-2019     CRÍTICO: qualquer um pede em nome de outro
Scanner       CRÍTICO: qualquer um EDITA o modelo; sem uso definido: serve para tudo
AgenteCartao  pede por outras pessoas: exigir aprovação
```

O `WiFi-2019` foi criado às pressas para os tablets. O `ServidorWeb` tem a mesma caixinha perigosa e está certo, porque só servidores se inscrevem, e o certificado não serve para entrar.

Existem mais de uma dúzia de variações catalogadas, com nomes de ESC1 em diante. A maioria cai em quatro famílias:

| Família | Conserto |
| --- | --- |
| modelo permissivo | tirar uma das três caixinhas |
| permissão de edição ampla | só administradores de PKI |
| opção global da autoridade que aceita nome no pedido | desligar |
| página de inscrição que aceita [repasse de NTLM](/conceitos/ntlm-o-jeito-antigo) | HTTPS com EPA, sem NTLM, ou remover a página |

A última merece pressa. A inscrição pela web (`/certsrv`) costuma estar ligada sem que ninguém use. Remova o recurso.

## O vínculo forte

Antes, o controlador ligava o certificado à conta pelo **nome**, e nomes se falsificam. As atualizações desde maio de 2022 incluem no certificado o identificador único da conta. A exigência virou padrão em fevereiro de 2025. Em setembro de 2025, a opção de voltar atrás deixou de existir.

Isso fecha várias variações, e **não** conserta o modelo com as três caixinhas.

## Por que é pior que senha

- dura um ano ou mais;
- continua válido depois da troca de senha;
- quase ninguém olha a lista de emitidos.

Portanto, na resposta a incidente, **revogar certificados** da conta é um passo obrigatório. E quem copia a **chave privada da autoridade** faz certificados para qualquer pessoa, por anos. É o Golden Ticket dos certificados.

- [ ] Autoridade tratada como controlador: mesma camada, mesmos cuidados.
- [ ] Chave em módulo de segurança, se houver orçamento.
- [ ] Raiz desligada, guardada. Só a intermediária trabalha.
- [ ] Cópias da autoridade cifradas.

## Perceber

A auditoria da autoridade vem **desligada**. Ligue nela e nos modelos:

| Evento | Mostra |
| --- | --- |
| 4886 | pedido recebido |
| 4887 | certificado emitido, com quem pediu e **para quem** |
| 4899 e 4900 | modelo alterado |
| 4768 com dados de certificado | entrada por certificado no domínio |

A regra de ouro cabe em uma frase: no 4887, **quem pediu é diferente do nome no certificado?** Um filtro sobre a lista de emitidos responde também sobre o passado:

```bash
awk -F';' 'NR>1 && $4!="ServidorWeb" { split($2,q,"\\"); split($3,n,"@"); if (q[2]!=n[1]) print $1": "q[2]" pediu em nome de "n[1]" ("$4")" }' emitidos.csv
```

```text saída
2026-12-10: duda pediu em nome de eva-adm (WiFi-2019)
```

Isto não é um achado de auditoria. É um [incidente](/conceitos/resposta-a-incidentes) de vinte dias atrás.

Para a parte prática, procure as trilhas de Active Directory do Hack The Box e do TryHackMe.

> [!nao] Modelos inventados
>
> Não havia autoridade Windows no laboratório. As datas do vínculo forte vêm da página da Microsoft, e nenhum certificado foi pedido.

> [!atencao] Conte os modelos
>
> Uma instalação padrão publica uns dez, e a escola usa dois. Retire os outros da lista publicada. O pedido por um modelo não publicado é recusado.

## Fontes

- [Microsoft: KB5014754, mapeamento forte](https://support.microsoft.com/en-us/help/5014754)
- [Microsoft: avaliação de segurança de certificados](https://learn.microsoft.com/en-us/defender-for-identity/security-posture-assessments/certificates)
- [ATT&CK: roubo ou forja de certificados](https://attack.mitre.org/techniques/T1649/)
