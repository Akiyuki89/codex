> [!definicao]
>
> **Invadir uma conta de nuvem** é conseguir agir nela com uma identidade que não é sua. Como tudo na nuvem se faz por chamadas de **API**, quem tem a credencial não precisa entrar em servidor algum: pede, e a nuvem obedece.

> [!analogia] O controle do portão e a caixa de ferramentas
>
> Ninguém pulou o muro. O controle remoto estava no carro, e o carro foi para o lava-rápido. Com o portão aberto, a garagem tinha a escada; a escada chegava à janela; atrás da janela, o cofre. Quatro dias depois, a família percebeu pela **conta de luz**: tinham ligado um ar-condicionado no porão.

```animacao
controle-do-portao
```

## As cinco etapas

| Etapa | O que acontece | O corte | O sinal |
| --- | --- | --- | --- |
| **entrar** | chave em repositório, golpe, [metadados](/conceitos/o-servico-de-metadados-e-o-ssrf) | sem chave fixa, MFA | entrada de lugar ou programa novo |
| **olhar** | “quem sou eu?”, listar tudo | permissão menor | muitas recusas em sequência |
| **subir** | usar uma permissão larga para ganhar outra | [IAM](/conceitos/permissoes-demais-no-iam) enxuto | papel ou política alterados |
| **ficar** | usuário novo, chave extra, função agendada | trava na organização | identidade criada |
| **lucrar** | minerar, copiar dados, apagar e cobrar | cota, cópia em outra conta | gasto, tráfego, exclusões |

Na matriz de **nuvem** do ATT&CK, as etapas têm nomes parecidos: acesso inicial, descoberta, escalada, persistência e impacto.

## Portas mais comuns

1. **Chave fixa** em código, imagem de contêiner, computador infectado ou captura de tela.
2. **Pessoa** enganada, em conta sem MFA ou com MFA por código.
3. **Programa exposto** que fala com a nuvem: uma falha nele entrega o papel dele.
4. **Terceiro** com acesso permanente.
5. **Armazenamento** [aberto por engano](/conceitos/armazenamento-aberto-por-engano). Nem precisa invadir.

Falha no próprio provedor existe, é rara e não depende de você. As cinco acima dependem.

## Ler a história

Um diário inventado, com chamadas de uma única chave. O programa separa por etapa:

```py etapas.py
import json

ETAPA = {"GetCallerIdentity": "olhar", "CreatePolicyVersion": "SUBIR", "AttachUserPolicy": "SUBIR", "PassRole": "SUBIR", "CreateUser": "FICAR", "CreateAccessKey": "FICAR",
         "RunInstances": "LUCRAR", "RequestServiceQuotaIncrease": "LUCRAR", "GetObject": "LUCRAR", "StopLogging": "ESCONDER"}
atual = None
for l in open("diario.jsonl"):
    e = json.loads(l)
    et = ETAPA.get(e["acao"], "olhar")
    if et != atual:
        print(f"\n{e['hora']}  {et}: ", end="")
        atual = et
    print(e["acao"] + ("(recusado)" if e["erro"] else ""), end="  ")
print()
```

O resultado:

```text saída

02:11  olhar: GetCallerIdentity  ListBuckets  DescribeInstances  ListUsers(recusado)  ListSecrets(recusado)  GetAccountSummary(recusado)  
02:19  SUBIR: CreatePolicyVersion  
02:20  olhar: ListSecrets  
02:24  FICAR: CreateUser  CreateAccessKey  
02:31  LUCRAR: GetObject  RequestServiceQuotaIncrease  RunInstances  
03:03  ESCONDER: StopLogging  
```

Oito minutos entre a primeira pergunta e a subida. Nesse tempo houve **três recusas** em dois minutos, de uma chave que nunca recebe recusa. Era a hora do alerta.

Repare também no par 02:12 e 02:20: a mesma chamada, recusada e depois aceita. Entre as duas, alguém mudou a própria permissão.

## Os dois finais

**Mineração** é barulhenta. Máquinas enormes, em regiões que a escola não usa. O alerta de gasto pega, com atraso de horas.

**Cópia de dados** é silenciosa. Baixar o arquivo dos alunos custa centavos e não muda gráfico nenhum. Só aparece se o registro de **leitura de objetos** estiver ligado, e ele não vem ligado.

Monte as defesas pensando no segundo.

## O mínimo que muda o jogo

- [ ] Pessoas entram por acesso único, com passkey. Sem usuário de IAM com senha.
- [ ] Programas usam **papéis**, sem chave fixa.
- [ ] Regiões sem uso bloqueadas na organização.
- [ ] Alerta para: recusa em série, identidade criada, política mudada, registro parado.
- [ ] Alerta de gasto diário.
- [ ] Cópia dos dados em **outra** conta.
- [ ] Um [plano para chave vazada](/conceitos/chave-vazada-os-primeiros-minutos), impresso.

Laboratórios feitos para treinar, sem encostar em conta alheia: os do TryHackMe e do Hack The Box para nuvem, e ambientes abertos como o *flaws.cloud*.

> [!nao] Um diário escrito à mão
>
> As chamadas são inventadas. Nenhuma conta de nuvem foi usada, e o texto não traz comandos de ataque.

> [!atencao] Pergunte pela chave mais velha
>
> “Qual é a nossa chave fixa mais antiga, e quem a usa?” A resposta costuma apontar a porta número um.

## Fontes

- [ATT&CK: matriz de nuvem](https://attack.mitre.org/matrices/enterprise/cloud/)
- [AWS: práticas recomendadas do IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
