> [!definicao]
>
> O **NTP** é o protocolo que mantém os relógios de computadores **de acordo**. Para a segurança, isso permite montar uma **linha do tempo** com registros de lugares diferentes.

> [!analogia] Os três relógios da casa
>
> O relógio da **cozinha** está cinco minutos adiantado. O da **sala**, atrasado. O do **quarto** parou no horário de verão. Quem comeu o bolo? “Eu saí às três.” “O bolo sumiu às cinco para as três.” Então foi antes ou depois? **Depende do relógio.** Os irmãos passam a tarde discutindo, e ninguém mentiu. Bastava acertar os três pelo **rádio**.

```animacao
tres-relogios-cy
```

## A história fora de ordem

Três registros da mesma noite. O do firewall não traz fuso, e o relógio dele está **oito minutos atrasado**. Um programa ordenou de dois jeitos:

```text saída
como chegou, em ordem de texto:
   2026-12-28 22:01:15        firewall  conexão nova de 198.51.100.7
   2026-12-28T22:07:02-03:00  portal    ana entrou
   2026-12-29T01:09:30+00:00  arquivos  ana baixou 900 fichas

com fuso e relógio corrigidos:
   28/12 22:07:02 portal    ana entrou
   28/12 22:09:15 firewall  conexão nova de 198.51.100.7
   28/12 22:09:30 arquivos  ana baixou 900 fichas
```

Na primeira, a conexão veio **antes** do login e o download aconteceu no dia seguinte. Na segunda, tudo coube em dois minutos e meio, e a conexão nova é a do **download**. A conclusão muda.

## Escrever a hora sem dúvida

| Jeito | Problema |
| --- | --- |
| `28/12 22:07` | Sem ano, sem fuso |
| `03/04/2026` | 3 de abril ou 4 de março? |
| `2026-12-28 22:07:02` | De qual fuso? |
| `2026-12-28T22:07:02-03:00` | **Nenhum** |
| `2026-12-29T01:07:02Z` | **Nenhum**. O Z é o horário universal |

Grave em UTC e **mostre** no fuso da pessoa. O Brasil tem quatro fusos, já teve horário de verão, e servidores na nuvem costumam vir em UTC.

## De onde pegar a hora

No Brasil, o [NTP.br](https://ntp.br/) distribui gratuitamente a Hora Legal Brasileira. Com o Chrony:

```text /etc/chrony/sources.d/ntpbr.sources
server a.st1.ntp.br iburst nts
server b.st1.ntp.br iburst nts
server c.st1.ntp.br iburst nts
```

O `nts` autentica a resposta: ninguém no caminho troca a hora. O [guia do NTP.br](https://ntp.br/guia/linux/) mantém os endereços em dia.

Para só **conferir**, sem mexer no relógio, o Chrony tem um modo de consulta. Rodamos contra um servidor público:

```text saída
$ chronyd -Q 'server time.cloudflare.com iburst maxsamples 4'
System clock wrong by 1.008751 seconds (ignored)
```

Nossa máquina de teste estava **um segundo** errada. Para ler um log, tudo bem. Para ligar eventos na mesma requisição, já confunde.

## O que mais quebra

| Com o relógio errado | Acontece |
| --- | --- |
| [Certificado](/conceitos/certificados-tls) | “Ainda não é válido”, ou vencido aceito |
| Código de seis números | Não confere: a janela é de 30 segundos |
| Kerberos, no domínio Windows | Recusa acima de cinco minutos de diferença |
| Backup e tarefas | Rodam duas vezes, ou nenhuma |

## Em um incidente

**Antes de tocar em qualquer coisa**

```fluxo
Olhe a hora da máquina
Olhe a hora certa, no mesmo instante
Anote as duas e a diferença
Só depois colete
Corrija na análise, e nunca no arquivo original
```

- [ ] Servidores, firewall, câmeras e catracas seguem a mesma fonte
- [ ] Alerta para diferença acima de um segundo
- [ ] Todo log tem fuso
- [ ] Mudança de hora do sistema gera evento
- [ ] Sei quais equipamentos **não** sincronizam

> [!nao] Acertar o relógio com um salto, em produção
>
> Voltar a hora de uma vez pode repetir tarefas e embaralhar o banco. O Chrony corrige **aos poucos**. Saltos só na inicialização.

> [!atencao] Mudar a hora esconde rastros
>
> Alterar o relógio, ou a data de arquivos, é uma forma conhecida de confundir a investigação. A hora em que a **central** recebeu o registro é uma segunda testemunha. Guarde as duas.
