> [!definicao]
>
> Um **laboratório de defesa** é um ambiente para **observar**. O **alvo** recebe acessos, o **sensor** olha a rede, e o **coletor** junta os registros. Quando esse coletor também cruza dados e cria alertas, chama-se **SIEM**, *Security Information and Event Management*.

> [!analogia] O teste do alarme da casa
>
> Você instalou um alarme. Como saber se funciona? Não espera o ladrão. Em uma tarde calma, avisa a família e **abre a janela de propósito**. A sirene tocou? A central recebeu? Mostrou a janela **certa** e a hora **certa**? Se a sirene toca e a central não registra, você achou um defeito sem ter perdido nada.

```animacao
teste-do-alarme-cy
```

## Quatro papéis

```yaml compose.yaml
name: defesa
services:
  alvo:
    image: nginx:alpine
    networks: [estudos]
    volumes: ["./nginx.conf:/etc/nginx/nginx.conf:ro"]
    depends_on: [coletor]
    mem_limit: 64m
  coletor:
    build: .
    image: defesa
    command: rsyslogd -n -f /etc/lab.conf
    networks: [estudos]
    volumes: ["./rsyslog.conf:/etc/lab.conf:ro", "registros:/registros"]
    mem_limit: 128m
  sensor:
    image: defesa
    command: suricata -c /etc/suricata/suricata.yaml -S /etc/lab.rules -i eth0 -l /registros
    network_mode: "service:alvo"
    cap_add: [NET_ADMIN, NET_RAW]
    volumes: ["./lab.rules:/etc/lab.rules:ro", "alertas:/registros"]
    mem_limit: 768m
  estacao:
    image: nginx:alpine
    networks: [estudos]
    mem_limit: 64m
networks:
  estudos:
    internal: true
    ipam:
      config:
        - subnet: 10.66.30.0/24
volumes:
  registros:
  alertas:
```

A imagem `defesa` é um Ubuntu com três programas a mais:

```dockerfile Dockerfile
FROM ubuntu:26.04
RUN apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends rsyslog suricata jq >/dev/null
```

O **Suricata** é um sensor: lê os pacotes e compara com regras. Ele divide a rede com o alvo (`network_mode`), e por isso vê o mesmo que ele vê. Só o sensor ganha poderes de rede.

## O registro sai de casa

O alvo não guarda o próprio log. Envia na hora ao coletor:

```text nginx.conf
events {}
http {
  log_format lab '$remote_addr "$request" $status "$http_user_agent"';
  access_log syslog:server=coletor:514,tag=alvo lab;
  server { listen 80; location / { return 200 "alvo de treino\n"; } location /teste-do-alarme { return 404; } }
}
```

O coletor escuta e grava tudo em um arquivo só:

```text rsyslog.conf
module(load="imudp")
input(type="imudp" port="514")
template(name="linha" type="string" string="%timegenerated:::date-rfc3339% %HOSTNAME% %syslogtag%%msg%\n")
*.* action(type="omfile" file="/registros/central.log" template="linha")
```

Quem invade uma máquina costuma apagar os registros **dela**. A cópia no coletor continua lá.

## A janela aberta de propósito

Criamos uma regra para um endereço que não existe em lugar nenhum. É um botão de teste, sem nada de malicioso:

```text lab.rules
alert http any any -> any any (msg:"LAB alarme de teste"; http.uri; content:"/teste-do-alarme"; sid:1000001; rev:1;)
```

Da estação, dois acessos: um comum e um que aperta o botão.

```bash
docker compose exec estacao curl -s http://alvo/
docker compose exec estacao curl -s http://alvo/teste-do-alarme
```

O **coletor** anotou os dois (tiramos da linha o nome interno do contêiner):

```text central.log
2026-12-29T01:08:58.889708+00:00 alvo: 10.66.30.2 "GET / HTTP/1.1" 200 "curl/8.22.0"
2026-12-29T01:08:59.055921+00:00 alvo: 10.66.30.2 "GET /teste-do-alarme HTTP/1.1" 404 "curl/8.22.0"
```

O **sensor** alertou só no segundo. Para ler o alerta:

```bash
docker compose exec sensor jq -c 'select(.event_type=="alert")' /registros/eve.json
```

O registro completo é longo. Estes são os campos que interessam agora:

```json eve.json (resumido com jq)
{"timestamp":"2026-12-29T01:08:59.055857+0000","src_ip":"10.66.30.2","dest_port":80,"alerta":"LAB alarme de teste","url":"/teste-do-alarme"}
```

Compare os horários: `59.055857` e `59.055921`. Menos de um décimo de milésimo de segundo entre os dois, com o mesmo endereço de origem. **Duas fontes independentes** contam a mesma história. Juntar isso à mão é cansativo, e é o trabalho que um SIEM faz sozinho.

## Quando crescer

O laboratório acima coube em menos de 100 MB de memória. Um SIEM de verdade é outra conversa. O [Wazuh 5](https://documentation.wazuh.com/current/quickstart.html), livre e com tudo em uma máquina, pede para até 25 agentes:

| Recurso | Recomendado |
| --- | --- |
| Processador | 4 vCPU |
| Memória | 8 GB |
| Disco | 120 GB, para 90 dias |

Não instalamos o Wazuh neste ambiente. Os números são da documentação.

## Perguntas para treinar o olhar

- [ ] Se o alvo cair agora, o que o coletor ainda sabe?
- [ ] E se o **coletor** cair, alguém percebe o silêncio?
- [ ] Os relógios das máquinas batem?
- [ ] Este alerta diz o que fazer, ou só assusta?
- [ ] Quantos acessos normais dispararam alerta à toa?

> [!nao] Ligar todas as regras no primeiro dia
>
> Milhares de avisos ensinam a **ignorar** avisos. Comece com uma regra que você entende, veja funcionar, e só então acrescente a próxima.

> [!atencao] O silêncio também é um dado
>
> Um sensor parado e uma rede tranquila mostram a mesma tela vazia. Aperte o botão de teste toda semana, com horário marcado. Se o alerta **não** chegar, o problema é a sua defesa, e você soube antes de precisar dela.
