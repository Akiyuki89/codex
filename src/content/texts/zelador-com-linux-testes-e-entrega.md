> [!definicao]
>
> Testar infraestrutura é **quebrar de propósito** uma máquina descartável. A pergunta não é “instalou?”, e sim “o que acontece às três da manhã, quando isto falhar?”.

> [!analogia] O boneco do teste de colisão
>
> A montadora não pergunta ao engenheiro se o carro é seguro. Ela põe um **boneco** no banco e joga o carro na parede, dezenas de vezes, num galpão. O servidor de treino é o carro. A parede é `testes/servidor.sh`.

```animacao
boneco-de-colisao-linux
```

## As ferramentas do teste

```bash testes/confere.sh
# shellcheck shell=bash
falhas=0
confere() { # NOME VEIO ESPERADO
  if [[ $2 == "$3" ]]; then echo "ok    $1"
  else echo "ERRO  $1: esperava [$3], veio [$2]"; falhas=$((falhas + 1)); fi
}
# Repete um comando até dar certo ou acabar o tempo.  ate SEGUNDOS COMANDO...
ate() {
  local fim=$((SECONDS + $1)); shift
  until "$@" &>/dev/null; do ((SECONDS < fim)) || return 1; sleep 0.2; done
}
```

Bastam duas funções. `ate` merece uso fora daqui: em vez de “dormir cinco segundos e torcer”, ela tenta várias vezes por segundo e segue assim que dá certo.

## As decisões, em qualquer computador

```bash testes/regras.sh
#!/usr/bin/env bash
# Roda em qualquer computador, sem root e sem servidor.
set -euo pipefail
cd "$(dirname "$0")/.."
source lib/regras.sh
source testes/confere.sh

confere "79% é normal" "$(nivel_do_disco 79 80 90)" normal
confere "80% pede atenção" "$(nivel_do_disco 80 80 90)" atencao
confere "90% é crítico" "$(nivel_do_disco 90 80 90)" critico

confere "10 GB livres, 1 GB por hora" "$(horas_ate_encher 10000000 1000000 2000000 3600)" 10
confere "disco que não cresce nunca enche" "$(horas_ate_encher 100 500 500 3600)" nunca
confere "disco que diminuiu também não" "$(horas_ate_encher 100 500 400 3600)" nunca

um_ano() { for d in {0..364}; do date -d "2026-12-28 -$d days" +%F; done; }
confere "um ano vira poucas cópias" "$(($(um_ano | wc -l) - $(um_ano | copias_a_apagar 7 4 6 | wc -l)))" 14
confere "a de hoje sempre fica" "$(um_ano | copias_a_apagar 7 4 6 | grep -c 2026-12-28 || true)" 0
confere "a última de cada mês fica" "$(um_ano | copias_a_apagar 7 4 6 | grep -c 2026-10-31 || true)" 0
confere "cópia única nunca é apagada" "$(echo 2020-01-01 | copias_a_apagar 7 4 6)" ""

confere "falta memória vem antes" "$(quem_investigar 90 20 50 | cut -d: -f1)" memória
confere "nada em falta aponta para o programa" "$(quem_investigar 3 0 1 | cut -d: -f1)" "nenhum recurso em falta"

exit $((falhas > 0))
```

## A parede

```bash testes/servidor.sh
#!/usr/bin/env bash
# Só no servidor de treino: derruba, enche, trava e corrompe de propósito.
set -euo pipefail
cd "$(dirname "$0")/.."
source testes/confere.sh
no_ar() { curl -fs -m 1 http://127.0.0.1:8080/saude; }
total() { no_ar | tr -dc 0-9; }
avisos() { journalctl -q -t zelador -o cat | grep -c "$1" || true; }
pid() { systemctl show -p MainPID --value recados; }
export LC_ALL=C.UTF-8

./instalar.sh >/dev/null
ate 5 no_ar
confere "instalar de novo não muda nada" "$(./instalar.sh | tail -1)" "Pronto: nada mudou."
systemctl stop zelador-vigiar.timer

echo "— serviço"
kill -9 "$(pid)"; sleep 0.3
confere "derrubado, volta sozinho" "$(ate 5 no_ar && echo sim)" sim
kill -STOP "$(pid)"; sleep 1
confere "travado, não responde" "$(no_ar || echo mudo)" mudo
confere "travado, é reiniciado pelo ponto" "$(ate 20 no_ar && echo sim)" sim
antes=$(total)
head -c 200M /dev/zero | curl -s -m 10 --data-binary @- -H 'expect:' http://127.0.0.1:8080/recados >/dev/null || true
confere "recado de 200 MB mata só o mural" "$(journalctl -q -u recados -o cat | grep -c 'killed by the OOM killer')" 1
confere "e o mural volta com os dados" "$(ate 5 no_ar && total)" "$antes"
confere "o mural não grava fora da pasta dele" \
  "$(awk '$5 == "/" { print substr($6, 1, 2) }' "/proc/$(pid)/mountinfo")" ro

echo "— cópia e volta"
systemctl reset-failed recados
curl -s -d 'chave encontrada na praça' http://127.0.0.1:8080/recados >/dev/null
mkdir -p /var/lib/recados/anexos; for i in {1..50}; do head -c 9000 /dev/urandom >"/var/lib/recados/anexos/$i.jpg"; done
esperado=$(total)
for d in {40..0}; do HOJE=$(date -d "-$d days" +%F) zelador-copiar >/dev/null; done
guardadas=$(find /var/backups/recados -mindepth 1 -maxdepth 1 -type d | wc -l)
confere "41 dias viram entre 9 e 12 cópias" "$((guardadas >= 9 && guardadas <= 12))" 1
confere "anexo igual ocupa um lugar só" "$(stat -c %h /var/backups/recados/ultima/anexos/1.jpg)" "$guardadas"
confere "o ensaio lê os recados da cópia" "$(zelador-restaurar ensaio | grep -o '{.*}')" "{\"recados\": $esperado}"
sqlite3 /var/lib/recados/recados.db 'DELETE FROM recados'
zelador-restaurar valer "$(date +%F)" >/dev/null
confere "depois do desastre, os recados voltam" "$(ate 5 no_ar && total)" "$esperado"
printf 'x' | dd of=/var/backups/recados/ultima/recados.db bs=1 seek=5000 conv=notrunc status=none
confere "cópia estragada é recusada" "$(zelador-restaurar ensaio 2>/dev/null | tail -1)" "A cópia foi alterada depois de pronta."
zelador-copiar >/dev/null

echo "— disco"
rm -rf /var/lib/recados/antes-*; zelador-vigiar >/dev/null; antes=$(avisos 'disco:')
fallocate -l 60M /var/lib/recados/entulho
zelador-vigiar >/dev/null; zelador-vigiar >/dev/null; zelador-vigiar >/dev/null
confere "disco cheio, três rondas, um aviso" "$(($(avisos 'disco:') - antes))" 1
rm /var/lib/recados/entulho; zelador-vigiar >/dev/null

echo "— SSH"
echo 'ana:senha-de-teste' | chpasswd
com_chave() { ssh -i chaves/ana -o BatchMode=yes -o StrictHostKeyChecking=accept-new "$1@127.0.0.1" id -un 2>/dev/null || echo negado; }
chmod 600 chaves/ana
confere "ana entra com a chave" "$(com_chave ana)" ana
confere "root não entra" "$(com_chave root)" negado
confere "senha certa não basta" "$(sshpass -p senha-de-teste ssh -o PubkeyAuthentication=no ana@127.0.0.1 true 2>/dev/null && echo entrou || echo negado)" negado
cp ssh/10-zelador.conf /tmp/regras.bom; echo 'PermitRootLogin talvez' >>ssh/10-zelador.conf
confere "regra com erro é desfeita" "$(./instalar.sh 2>/dev/null | tail -1)" "O sshd recusou as regras novas. Voltamos às antigas."
confere "e a porta continua aberta para ana" "$(com_chave ana)" ana
cp /tmp/regras.bom ssh/10-zelador.conf
ESPERA_SSH=2s ./instalar.sh >/dev/null
confere "regras novas valem na hora" "$(sshd -T | grep ^passwordauth)" "passwordauthentication no"
sleep 4
confere "sem confirmação, a porta volta a ser como era" "$(sshd -T | grep ^passwordauth)" "passwordauthentication yes"
ESPERA_SSH=5min ./instalar.sh >/dev/null; systemctl stop zelador-ssh-volta.timer

echo "— desistir"
systemctl reset-failed recados; antes=$(avisos 'desistiu')
for _ in {1..6}; do kill -9 "$(pid)" 2>/dev/null || true; sleep 1.5; done
confere "seis quedas seguidas chamam alguém" "$(($(avisos 'desistiu') - antes))" 1
systemctl reset-failed recados; systemctl start recados

exit $((falhas > 0))
```

```bash
testes/regras.sh                 # no seu computador
docker exec servidor-de-treino /zelador/testes/servidor.sh
```

São 12 verificações das regras e 21 do servidor, todas passando. As últimas levam pouco mais de 40 segundos, porque algumas precisam esperar a corda do SSH e o ponto do serviço vencerem.

```text
— serviço
ok    derrubado, volta sozinho
ok    travado, não responde
ok    travado, é reiniciado pelo ponto
ok    recado de 200 MB mata só o mural
ok    e o mural volta com os dados
ok    o mural não grava fora da pasta dele
```

## O que os testes nos ensinaram

| Achado | Correção |
| --- | --- |
| Um aviso a cada queda, no lugar de um só na desistência | `RestartMode=direct` |
| Uma gravação que falhasse passaria despercebida dentro do `if` | `colocar` trata o próprio erro |

## Levar ao servidor de verdade

**Do servidor velho ao novo**

```fluxo
Criar um Debian vazio, com a sua chave de acesso
Copiar o projeto para /root/zelador
Trocar os valores de servidor.conf e a chave em chaves/
Rodar instalar.sh, abrir outro terminal e confirmar o SSH
Trazer a cópia mais nova do servidor velho
zelador-restaurar valer com a data dela
Conferir, trocar o DNS e só depois desligar o velho
```

Repare: a mudança de servidor usa o **mesmo** caminho da volta depois de um desastre. Quem muda de máquina uma vez por ano já treinou o pior dia.

## Antes de dormir tranquilo

- [ ] `AVISO_URL` preenchida, e um aviso de teste chegou ao telefone
- [ ] `REMOTO` em outra máquina, com permissão que não deixe apagar o que já está lá
- [ ] Um `zelador-restaurar ensaio` feito com a cópia **remota**
- [ ] Firewall ligado e Nginx com HTTPS na frente do mural
- [ ] Duas pessoas com chave no grupo `administradores`
- [ ] Um vigia de fora, que perceba se o servidor inteiro sumir
- [ ] Os scripts no Git, sem chave privada nem senha

## Para ir além

1. **Conserte o defeito.** Recuse, com status 413, recados maiores que 10 KB. Depois ajuste o teste: agora o mural não pode morrer.
2. **Cópia sem permissão de apagar.** Faça a outra máquina **buscar** as cópias, em vez de recebê-las. Quem invadir o mural não terá a chave do cofre.
3. **Outro morador.** Acrescente um segundo programa. Se precisar mexer em `lib/`, algo do mural vazou para o lugar errado.

> [!atencao] O que ficou de fora
>
> Há um servidor só: se a máquina parar, o mural para até alguém restaurar a cópia em outra. O envio de cópias foi testado com uma pasta local, e não por rede. O laboratório é um contêiner, então kernel, firewall e carregador de inicialização não foram exercitados. Teste-os numa [máquina virtual](/conceitos/maquinas-virtuais-no-linux).
