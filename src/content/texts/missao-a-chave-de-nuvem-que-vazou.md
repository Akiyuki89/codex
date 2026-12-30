> [!definicao]
>
> Uma **chave de acesso** é um par de textos que deixa um programa agir na conta da nuvem como se fosse alguém. Nesta **missão**, uma delas foi parar em um repositório público, e você lê o **CloudTrail**, o diário em que a AWS anota quem fez o quê.

> [!analogia] A foto do cartão com a senha no verso
>
> Postada por engano, ficou no ar um minuto. Apagar a foto é bom, mas alguém já anotou. O que resolve é ligar para o banco. E, na segunda ligação, perguntar também: “pediram algum cartão adicional nesse minuto?”

```animacao
foto-do-cartao
```

## 16h02

Duda enviou o trabalho ao GitHub. No arquivo `.env` ia a chave do usuário `backup-escola`. Às 16h04 ela percebeu, apagou o arquivo e enviou de novo.

Não adiantou, por duas razões. O histórico guarda a versão anterior. E há programas lendo tudo o que é publicado, o tempo todo. Um estudo da Unit 42 mediu, em 2023, chaves sendo usadas em menos de cinco minutos. Testes mais recentes falam em segundos.

## O diário

Baixamos as ações daquela chave. Os nomes das ações são os reais da AWS; os dados são inventados:

```text trilha.jsonl
{"hora":"02:00:04","regiao":"sa-east-1","acao":"PutObject","ip":"10.20.9.4","agente":"aws-cli/2","alvo":"escola-copias/ontem.tgz","erro":null}
{"hora":"16:03:11","regiao":"us-east-1","acao":"GetCallerIdentity","ip":"203.0.113.9","agente":"python-requests","alvo":"","erro":null}
{"hora":"16:03:14","regiao":"us-east-1","acao":"ListUsers","ip":"203.0.113.9","agente":"python-requests","alvo":"","erro":"AccessDenied"}
{"hora":"16:03:20","regiao":"us-east-1","acao":"AttachUserPolicy","ip":"203.0.113.9","agente":"python-requests","alvo":"AdministratorAccess","erro":"AccessDenied"}
{"hora":"16:03:41","regiao":"sa-east-1","acao":"ListBuckets","ip":"203.0.113.9","agente":"python-requests","alvo":"","erro":null}
{"hora":"16:04:02","regiao":"sa-east-1","acao":"GetObject","ip":"203.0.113.9","agente":"python-requests","alvo":"escola-copias/ontem.tgz","erro":null}
{"hora":"16:05:37","regiao":"ap-south-1","acao":"RunInstances","ip":"203.0.113.9","agente":"python-requests","alvo":"8 x g5.12xlarge","erro":null}
{"hora":"16:06:10","regiao":"sa-east-1","acao":"CreateAccessKey","ip":"203.0.113.9","agente":"python-requests","alvo":"backup-escola","erro":null}
```

Mesmo caso, mesma pergunta de sempre: **o que é normal aqui?** Uma vez por dia, às duas da manhã, do endereço da escola, uma cópia enviada. Todo o resto é de outra pessoa.

```bash
jq -r 'select(.ip != "10.20.9.4")
  | [.hora, .regiao, .acao, .alvo, (if .erro then "NEGADO" else "ok" end)]
  | @tsv' trilha.jsonl
```

```text saída
16:03:11	us-east-1	GetCallerIdentity		ok
16:03:14	us-east-1	ListUsers		NEGADO
16:03:20	us-east-1	AttachUserPolicy	AdministratorAccess	NEGADO
16:03:41	sa-east-1	ListBuckets		ok
16:04:02	sa-east-1	GetObject	escola-copias/ontem.tgz	ok
16:05:37	ap-south-1	RunInstances	8 x g5.12xlarge	ok
16:06:10	sa-east-1	CreateAccessKey	backup-escola	ok
```

A leitura, linha a linha:

| Ação | Em português |
| --- | --- |
| GetCallerIdentity | “de quem é esta chave?”. Quase todo abuso começa assim |
| ListUsers, AttachUserPolicy | “posso virar administrador?”. **Não**, e foi isso que salvou a conta |
| ListBuckets, GetObject | achou e **baixou a cópia dos dados da escola** |
| RunInstances | ligou oito máquinas caras na Índia, provavelmente para minerar |
| CreateAccessKey | criou **uma segunda chave** para o mesmo usuário |

A última é a armadilha da missão. Quem só apaga a chave vazada deixa a outra funcionando.

## Qual é a ordem?

Pense antes de olhar. São 16h10.

1. **Desativar a chave vazada.** Desativar, e não apagar: para na hora e preserva a prova.
2. **Listar as chaves do usuário** e desativar a outra.
3. **Negar tudo a sessões já abertas** desse usuário. Se ele tivesse criado credenciais temporárias, elas sobreviveriam ao passo 1.
4. **Desligar o que foi criado**, em todas as regiões, guardando antes um retrato dos discos.
5. **Só agora** investigar com calma, limpar o repositório e trocar a chave da cópia.

Na linha de comando da AWS, com identificadores de exemplo:

```bash
aws iam update-access-key --user-name backup-escola --access-key-id CHAVE-VAZADA --status Inactive
aws iam list-access-keys --user-name backup-escola
aws iam update-access-key --user-name backup-escola --access-key-id CHAVE-NOVA --status Inactive
```

A própria AWS ajuda. Quando encontra uma chave em repositório público, ela costuma prender ao usuário uma política chamada `AWSCompromisedKeyQuarantine` (com um número de versão no fim). Ela **bloqueia algumas ações arriscadas, mas não desliga a chave**. Se esse nome aparecer no seu diário, é um alarme, e não a solução.

## O que ficou para trás?

A pergunta final de toda credencial vazada. Um filtro pelas ações que **criam ou mudam** e que deram certo:

```bash
jq -r 'select(.ip != "10.20.9.4" and .erro == null)
  | select(.acao | test("^(Create|Run|Put|Attach|Update|Delete)"))
  | "\(.regiao)\t\(.acao)\t\(.alvo)"' trilha.jsonl
```

```text saída
ap-south-1	RunInstances	8 x g5.12xlarge
sa-east-1	CreateAccessKey	backup-escola
```

Duas coisas para desfazer. A região `ap-south-1` a escola nunca usou, e quem olha só o painel de São Paulo não veria as oito máquinas. A conta chegaria no fim do mês.

E há o que não se desfaz: a cópia de ontem saiu às 16h04. Se tinha dados de alunos, isso vira [incidente com dados pessoais](/conceitos/comunicar-a-anpd), com prazo.

## O que era possível ter feito

- [ ] **Não ter a chave.** A cópia noturna pode usar uma função com credencial temporária, e a esteira pode usar [OIDC](/conceitos/trocar-chaves-fixas-por-oidc).
- [ ] **Barrar antes do envio**: o verificador de segredos na máquina da Duda e a proteção de envio do GitHub.
- [ ] **Permissão mínima.** A chave só precisava *gravar* cópias. Podia também *ler* e *ligar máquinas*. Sem isso, a chave vazada seria quase inútil.
- [ ] **Condição de origem**: aceitar essa conta só a partir do endereço da escola.
- [ ] **Bloquear regiões** que não se usa.
- [ ] **Alerta de gasto** e alerta para `GetCallerIdentity` vindo de endereço novo.
- [ ] **Cópia cifrada antes de subir**, com a chave guardada em outro lugar.

E a Duda? Ela avisou em dois minutos, por conta própria. Foi o melhor controle do dia.

> [!nao] Não testado em conta real
>
> Os comandos `aws` vêm da documentação e não foram executados, e o diário é um modelo com os campos resumidos. Os filtros rodaram sobre ele. O registro verdadeiro tem mais campos e pode levar alguns minutos para aparecer.

> [!atencao] Faça o ensaio hoje
>
> Escreva em um cartão: quem pode desativar chaves, em que tela, e quem atende depois das 18h. O vazamento nunca escolhe horário comercial.

## Fontes

- [Unit 42: uso de chaves expostas no GitHub](https://unit42.paloaltonetworks.com/malicious-operations-of-exposed-iam-keys-cryptojacking)
- [AWS: gerenciar chaves de acesso](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html)
- [Help Net Security: a velocidade do abuso de chaves](https://www.helpnetsecurity.com/2024/12/02/revoke-exposed-aws-keys/)
