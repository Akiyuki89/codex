> [!definicao]
>
> **Centralizar logs** é copiar os registros de cada máquina para um lugar **separado**, assim que são escritos. Serve para procurar em um lugar só e para que a história **sobreviva** a quem quiser apagá-la.

> [!analogia] As fotos mandadas para a tia
>
> Na viagem, a Lia tira fotos e **manda na hora** para a tia. No terceiro dia, a câmera cai no mar. As fotos? Estão com a **tia**. Se o celular fica sem sinal, elas esperam na **fila** e vão quando o sinal volta. E se a tia passa um dia inteiro sem receber **nada**, ela liga: “está tudo bem por aí?”

```animacao
fotos-para-a-tia-cy
```

## Nós apagamos o registro, e ele continuou lá

Em um contêiner, montamos dois rsyslog: o do portal e o central. O do portal escreve no disco **e** envia:

```text portal.conf
global(workDirectory="/tmp/w")
module(load="imuxsock" SysSock.Use="off")
input(type="imuxsock" Socket="/tmp/portal.sock")

action(type="omfile" file="/tmp/portal.log")
action(type="omfwd" target="127.0.0.1" port="5514" protocol="tcp"
       queue.type="LinkedList" queue.filename="envio" queue.saveOnShutdown="on"
       action.resumeRetryCount="-1")
```

Registramos dois eventos e **esvaziamos** o arquivo local, como faria alguém querendo sumir:

```text saída
  0 /tmp/portal.log
  2 /tmp/central/lab.log

2026-12-29T03:46:58+00:00 lab sshd: Accepted password for deploy from 198.51.100.7
2026-12-29T03:46:58+00:00 lab useradd: new user: name=suporte2, UID=1004
```

Zero linhas na máquina, duas na central.

## E quando a central cai?

Desligamos a central, geramos dois eventos e a ligamos de novo, meio minuto depois:

| Momento | Linhas na central |
| --- | --- |
| Antes de cair | 2 |
| Fora do ar, dois eventos novos | 2 |
| Voltou | **4** |

Foi a **fila**. As linhas que fazem isso são `queue.type`, `queue.filename` e `action.resumeRetryCount="-1"`, que significa “tente para sempre”. Sem uma pasta de trabalho válida, o rsyslog avisou que a fila ficaria **só na memória**, e aí um reinício perderia tudo. Leia as mensagens dele ao ligar.

## Como desenhar

**O caminho do registro**

```fluxo
Máquina escreve
Agente envia, com TLS
Central recebe e separa por origem
Guarda onde ninguém apaga
Busca e alertas
```

- **Cifrado:** o teste usou texto puro porque ficou em `127.0.0.1`. Na rede, use TLS, com certificado dos dois lados.
- **Só de ida:** a conta que envia não lê nem apaga.
- **Relógio certo:** hora com fuso, e todas as máquinas sincronizadas.
- **Guarda travada:** armazenamento que não aceita apagar antes do prazo.

## Quais primeiro?

| Origem | Por quê |
| --- | --- |
| Identidade: login, MFA, conta nova | É por onde mais se entra |
| Servidores expostos: web, VPN, proxy | A porta da rua |
| Comandos de administrador | Mostra quem mudou o quê |
| Backup | A primeira coisa que somem |
| Firewall e DNS | Com quem as máquinas falam |

## Cuidados

- [ ] Alerta quando uma máquina **para** de enviar por uma hora
- [ ] Nenhuma [senha ou token](/conceitos/segredos-fora-dos-logs) vai junto
- [ ] Prazo definido: por exemplo, 90 dias à mão e 1 ano guardado
- [ ] Logs têm dados pessoais: poucas pessoas leem, e a leitura fica registrada
- [ ] Testei achar um evento de três meses atrás

> [!nao] Guardar tudo para sempre
>
> Custa caro, atrapalha a busca e acumula dados pessoais sem finalidade. Escolha **o que** e **por quanto tempo**, e escreva o motivo.

> [!atencao] A central é um alvo
>
> Quem controla a central vê tudo e pode apagar a história. Poucas contas, MFA, rede separada e administradores **diferentes** dos que cuidam dos servidores.
