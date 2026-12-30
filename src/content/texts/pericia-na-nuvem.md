> [!definicao]
>
> **Perícia na nuvem** é investigar em computadores que são de outra empresa. Você não toca no disco. Trabalha com o que o provedor oferece: **registros** do que cada conta fez, **cópias instantâneas** dos discos (*snapshots*) e configurações.

> [!analogia] A câmera do shopping
>
> O carro foi riscado no estacionamento. A câmera é do shopping, a fita também. Eles entregam a cópia, com pedido por escrito, **se** ela ainda existir: a cada poucos dias, grava-se por cima. Quem deixa para ir na semana que vem encontra só carros dos outros.

```animacao
camera-do-shopping
```

## De quem é cada pedaço

| Serviço | Você consegue | Só o provedor |
| --- | --- | --- |
| máquina virtual | disco, memória (às vezes), rede | o servidor físico |
| contêiner, função | registros, código, imagem | o disco, que some ao acabar |
| e-mail, arquivos on-line | auditoria, exportação | todo o resto |

Quanto menos você administra, menos rastros são seus. Leia no contrato o que o provedor entrega em um incidente.

## Quanto tempo dura?

Conferido na documentação de cada um, em dezembro de 2026:

| Registro | Guarda por padrão |
| --- | --- |
| AWS CloudTrail, histórico de eventos | 90 dias, só ações de administração |
| Microsoft Purview Audit (Standard) | 180 dias |
| Google Workspace, maioria dos registros | 6 meses |
| Google Workspace, busca de e-mails | 30 dias |

Prazo e plano mudam. Confira os **seus** e, no primeiro dia do caso, exporte tudo para um lugar próprio, com hash.

E o mais importante: leituras de arquivos em um *bucket*, em geral, **não** são gravadas, a menos que você ligue antes e pague por isso.

## Congelar uma máquina

A ordem, na AWS, com os nomes que você encontrará na tela:

**Máquina suspeita na nuvem**

```fluxo
Etiquete: caso, data, não apagar
Isole: troque o grupo de segurança por um sem saída
Copie: snapshot de todos os discos
Tire do ar: fora do balanceador e do ajuste automático
Examine: monte a cópia em outra conta, só leitura
```

O quarto passo é o que se esquece. O **ajuste automático** vê uma máquina “doente” e a **destrói**, com a prova dentro.

Faça a cópia ir para uma **conta separada**, só de investigação. Se a conta principal está nas mãos do invasor, ele também pode apagar snapshots.

## Seguir a chave

Na nuvem, criar uma máquina, ler um arquivo ou mudar uma senha é uma **chamada de API**, e deixa uma linha. O CloudTrail grava em JSON. Este é um modelo reduzido, com os mesmos nomes de campo:

De onde cada chave foi usada?

```bash
jq -r '.Records[] | [.userIdentity.userName, .userIdentity.accessKeyId, .sourceIPAddress] | @tsv' \
  cloudtrail.json | sort | uniq -c
```

```text saída
      1 eva	CHAVE-EXEMPLO-9	10.0.4.9
      1 sv-backup	CHAVE-EXEMPLO-1	10.0.8.4
      4 sv-backup	CHAVE-EXEMPLO-1	203.0.113.50
      1 sv-backup	CHAVE-EXEMPLO-2	203.0.113.50
```

A conta `sv-backup` é de uma **máquina**, que sempre fala de `10.0.8.4`. Apareceu de fora, e com uma **segunda** chave. O que ela fez?

```bash
jq -r '.Records | sort_by(.eventTime)[] | select(.sourceIPAddress == "203.0.113.50")
  | "\(.eventTime[11:19]) UTC  \(.eventName)  \(.errorCode // "ok")"' cloudtrail.json
```

```text saída
06:02:10 UTC  GetCallerIdentity  ok
06:02:31 UTC  ListUsers  AccessDenied
06:02:40 UTC  ListBuckets  ok
06:09:12 UTC  CreateAccessKey  ok
06:20:45 UTC  StopLogging  AccessDenied
```

Lendo em voz alta:

1. Perguntou **quem sou eu**. É o primeiro gesto de quem achou uma chave.
2. Tentou listar usuários, e não pôde. O [menor privilégio](/conceitos/menor-privilegio) funcionou.
3. Listou os depósitos de arquivos.
4. Criou **outra chave**. Desativar só a primeira não resolveria.
5. Tentou desligar os registros, e não pôde.

O horário está em **UTC**. Aqui, 6h02 são 3h02 em Brasília.

## Ligue antes

- [ ] Trilha gravando em outra conta, com bloqueio de exclusão
- [ ] Leituras de arquivos registradas nos depósitos sensíveis
- [ ] Fluxos de rede guardados
- [ ] Papel de investigação já criado, com leitura e cópia
- [ ] Ensaio do congelamento feito uma vez

## O que pedir ao provedor

Abra o chamado cedo, pelo canal de segurança. Conteúdo de **outros** clientes, ou identidade de quem usou um IP, só com ordem judicial. O [Marco Civil](/conceitos/etica-e-lei-carolina-dieckmann) trata disso no Brasil.

> [!nao] Apagar a máquina invadida
>
> “É só subir outra” é um ótimo jeito de voltar ao ar e um péssimo jeito de entender. Copie os discos **antes**. Custa centavos por mês.

> [!atencao] Contêineres somem
>
> O disco de um contêiner acaba com ele. Mande os registros para fora na hora em que nascem e guarde a imagem exata, pelo hash, de cada versão publicada.
