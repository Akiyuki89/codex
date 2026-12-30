> [!definicao]
>
> O Grafana não guarda métricas. Guarda **dashboards, usuários, sessões, alertas e senhas de fontes**, em um banco. **Alta disponibilidade** é ter duas ou mais cópias do programa usando o **mesmo banco**, atrás de um balanceador. Cai uma, e a outra atende.

> [!analogia] Os dois balcões do cartório
>
> Você começa no balcão 1. A atendente sai para almoçar, e você continua no 2, sem recomeçar. Dá certo porque as pastas não ficam **na gaveta de cada uma**. Ficam no arquivo, atrás das duas.

```animacao
dois-balcoes
```

## O problema do SQLite

De fábrica, o banco é um arquivo chamado `grafana.db`, dentro da pasta do programa. Duas cópias teriam **dois** arquivos: o dashboard salvo em uma não existe na outra. E dividir o arquivo por uma pasta de rede corrompe os dados.

## Trocar o banco

```sql
CREATE ROLE grafana LOGIN PASSWORD '...';
CREATE DATABASE grafana OWNER grafana;
```

A mesma configuração nas duas cópias:

```ini
[database]
type = postgres
host = banco:5432
name = grafana
user = grafana
password = $__file{/run/secrets/senha_banco}
ssl_mode = require

[security]
secret_key = $__file{/run/secrets/secret_key}
```

Na primeira vez que sobe, o Grafana cria as próprias tabelas. A `secret_key` cifra as senhas das fontes. Se for diferente, uma cópia não lê o que a outra gravou.

## O balanceador

```nginx nginx.conf
upstream grafana {
    server localhost:3000;
    server localhost:3001;
}

server {
    listen 8081;

    location / {
        proxy_pass http://grafana;
        proxy_set_header Host $host;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

As duas linhas do `Upgrade` deixam passar o WebSocket, que alguns painéis usam ao vivo.

Não é preciso prender cada pessoa a uma cópia: as **sessões** também ficam no banco.

## Prova

Salvei um dashboard pela cópia **1** e li nas duas:

```text saída
cópia 1: Fornos
cópia 2: Fornos
```

Entrei **uma** vez, pelo balanceador, e fiz quatro pedidos, que se alternam entre as cópias:

```text saída
200 200 200 200
```

Desliguei a cópia 1, por onde talvez eu tenha entrado, e repeti, com o mesmo cookie:

```text saída
200 200 200 200
```

Ninguém precisou entrar de novo. Na página de saúde da cópia 2, `/api/health`, o balanceador pode conferir quem está vivo.

## Os alertas

Se você usa os [alertas do Grafana](/conceitos/alertas-do-grafana), **cada cópia avalia todas as regras**. Sem combinar, chegariam avisos em dobro. Elas precisam se conhecer:

```ini
[unified_alerting]
ha_listen_address = 0.0.0.0:9094
ha_peers = grafana-1:9094,grafana-2:9094
```

Quantos membros a cópia 2 enxerga:

```text saída
2
```

A porta 9094 precisa estar aberta entre elas, em TCP **e** UDP. Se a rede entre as duas cai, os avisos se repetem, e nenhum se perde.

## O novo ponto único

Agora tudo depende do **banco**. Se ele cai, caem as duas. Use um banco gerenciado com réplica, ou o que a empresa já cuida bem. Sem isso, você trocou um ponto frágil por outro.

- [ ] Banco com cópia e backup testado
- [ ] Mesma `secret_key`, mesma versão e mesmos plugins nas duas
- [ ] Atualização **uma por vez**, com backup antes
- [ ] Imagens de painéis e plugins fora do disco local

## Você precisa disso?

O Grafana parado **não** interrompe a coleta nem os alertas do Prometheus. Você só fica sem ver. Para muita gente, uma cópia que o Kubernetes ou o systemd religa em um minuto basta, com os dashboards no [Git](/conceitos/dashboards-como-codigo-no-grafana). Duas cópias valem a pena quando **centenas** de pessoas usam, ou quando os alertas saem dele.

> [!nao] Migrar do SQLite
>
> Não há botão oficial para passar os dados de um banco ao outro. O caminho limpo é exportar dashboards e recriar pelo provisionamento. Quanto antes se muda, menos há para levar.

> [!atencao] Três é melhor que duas?
>
> Só pela carga. O Grafana gasta pouco por pessoa, e quem sofre com muitos painéis abertos é o Prometheus.
