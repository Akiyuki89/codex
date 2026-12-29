> [!definicao]
>
> **Alvos de treino** são sistemas construídos com falhas **de propósito**, para estudo legal. Os mais conhecidos são o **OWASP Juice Shop** e o **DVWA**, que são aplicações web, e o **Metasploitable 2**, uma máquina virtual inteira.

> [!analogia] O incêndio do treino dos bombeiros
>
> Bombeiros treinam com **fogo de verdade**. Mas ele é aceso em um **contêiner de aço**, no meio de um pátio, longe das casas, com a mangueira **testada antes**. Ninguém treina acendendo o sofá da sala. O fogo é o mesmo. O que transforma o perigo em aula é tudo o que está **em volta** dele.

```animacao
treino-dos-bombeiros-cy
```

## Quem são

| Alvo | O que é | Onde sobe |
| --- | --- | --- |
| [Juice Shop](https://github.com/juice-shop/juice-shop) | Loja web moderna, em Node.js | Contêiner |
| [DVWA](https://github.com/digininja/DVWA) | Aplicação PHP clássica, com níveis | Contêiner ou VM |
| [Metasploitable 2](https://docs.rapid7.com/metasploit/metasploitable-2/) | Um Linux antigo, com serviços velhos | VM |

Os próprios autores avisam. O DVWA pede que ninguém o coloque em um servidor voltado para a internet, porque ele **será** invadido. A Rapid7 diz que o Metasploitable não deve ser exposto a uma rede hostil.

## O pátio de aço, em um arquivo

O alvo fica em uma rede **sem saída**. Uma segunda peça, a `porta`, é a única que fala com os dois lados, e só abre no `127.0.0.1`:

```yaml compose.yaml
name: treino
services:
  alvo:
    image: bkimminich/juice-shop
    labels: { lab: alvo }
    networks: [estudos]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    mem_limit: 512m
    cpus: 1
    pids_limit: 200
  porta:
    image: nginx:alpine
    labels: { lab: porta }
    networks: [estudos, saida]
    ports: ["127.0.0.1:${PORTA:-3080}:80"]
    volumes: ["./porta.conf:/etc/nginx/conf.d/default.conf:ro"]
    depends_on: [alvo]
    mem_limit: 64m
networks:
  estudos:
    internal: true
    ipam: { config: [{ subnet: 10.66.50.0/24 }] }
  saida:
    ipam: { config: [{ subnet: 10.66.51.0/24 }] }
```

```text porta.conf
server {
  listen 80;
  location / {
    proxy_pass http://alvo:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
```

Por que não publicar a porta direto no alvo? Em uma rede `internal`, o Docker **não publica**: tentamos, e `docker port` voltou vazio. Se você tirar o `internal`, o alvo ganha a internet.

## A prova, dos quatro lados

Subimos com o Juice Shop 20.5.0 e testamos cada direção:

| Teste | Resultado real |
| --- | --- |
| Do meu computador, em `127.0.0.1` | `200` |
| Pelo endereço da minha rede | `Could not connect to server` |
| Do alvo para a internet | `ENETUNREACH` |
| De um contêiner de outra rede para um alvo assim | `Connection timed out` |

Quem está escutando, segundo o próprio sistema (a porta foi sorteada no teste):

```text ss -tln
LISTEN 0      4096        127.0.0.1:42755      0.0.0.0:*
```

Se aparecesse `0.0.0.0:42755`, qualquer aparelho do Wi-Fi abriria a página.

## Um fiscal para antes de cada treino

```bash confere-lab.sh
#!/bin/bash
# confere-lab.sh: os alvos do laboratório estão contidos?
set -u; falhas=0
diz(){ if [ "$1" = 0 ]; then echo "ok     $2"; else echo "RISCO  $2"; falhas=$((falhas+1)); fi; }

for c in $(docker ps -q --filter label=lab); do
  nome=$(docker inspect -f '{{.Name}}' "$c"); nome=${nome#/}
  papel=$(docker inspect -f '{{index .Config.Labels "lab"}}' "$c")
  fora=$(docker inspect -f '{{range $p, $b := .NetworkSettings.Ports}}{{range $b}}{{println .HostIp}}{{end}}{{end}}' "$c" | grep -vcE '^(127\.0\.0\.1|::1)?$')
  diz "$fora" "$nome: nenhuma porta fora do loopback"
  [ "$(docker inspect -f '{{.HostConfig.Privileged}}' "$c")" = false ]; diz $? "$nome: sem --privileged"
  ! docker inspect -f '{{range .Mounts}}{{println .Source}}{{end}}' "$c" | grep -q 'docker.sock'; diz $? "$nome: sem o docker.sock"
  [ "$papel" = alvo ] || continue
  abertas=0
  for r in $(docker inspect -f '{{range $n, $x := .NetworkSettings.Networks}}{{println $n}}{{end}}' "$c"); do
    [ "$(docker network inspect -f '{{.Internal}}' "$r")" = true ] || abertas=$((abertas+1))
  done
  diz "$abertas" "$nome: só em redes internas"
done
exit $((falhas>0))
```

```text
ok     treino-porta-1: nenhuma porta fora do loopback
ok     treino-porta-1: sem --privileged
ok     treino-porta-1: sem o docker.sock
ok     treino-alvo-1: nenhuma porta fora do loopback
ok     treino-alvo-1: sem --privileged
ok     treino-alvo-1: sem o docker.sock
ok     treino-alvo-1: só em redes internas
```

Um fiscal que nunca reclama não prova nada. Ligamos o alvo, de propósito, à rede com saída, e ele acusou:

```text
RISCO  treino-alvo-1: só em redes internas
```

## Terminou? Apague

```bash
docker compose down -v
```

- [ ] O fiscal passou **antes** de abrir o alvo
- [ ] Nenhuma senha sua foi digitada no alvo
- [ ] O alvo não ficou ligado durante a noite

> [!nao] Abrir uma porta no roteador para estudar de fora
>
> Robôs varrem a internet o tempo todo. Um alvo exposto vira ponto de apoio para atacar outras pessoas, a partir do **seu** endereço.

> [!atencao] Quando preferir a nuvem dos outros
>
> Computador do trabalho, rede da escola, pouca memória, ou dúvida se o isolamento está certo: nesses casos, [TryHackMe, Hack The Box e a PortSwigger Academy](/conceitos/tryhackme-hack-the-box-e-ctfs) já entregam o alvo contido, do lado deles. Não é atalho de iniciante. É redução de risco.
