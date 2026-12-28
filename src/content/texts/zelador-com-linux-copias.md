> [!definicao]
>
> Uma **cópia de segurança** só existe depois que alguém a trouxe de volta. Antes disso, é um arquivo com um nome bonito. Por isso o projeto tem dois programas do mesmo tamanho: um que copia e outro que **volta**.

> [!analogia] O paraquedas reserva
>
> O paraquedista não descobre no ar se a dobra ficou boa. Em terra, de tempos em tempos, ele **abre o reserva**, confere cada linha e dobra de novo. Dá trabalho num dia calmo. É o único dia em que dá para fazer isso.

```animacao
paraquedas-reserva-linux
```

## Copiar

```bash bin/copiar.sh
#!/usr/bin/env bash
set -euo pipefail
umask 077
source /etc/zelador/servidor.conf
source /usr/local/lib/zelador/regras.sh

exec 9>/run/zelador-copia.trava
flock -n 9 || { echo "Já há uma cópia em andamento."; exit 0; }

hoje=${HOJE:-$(date +%F)}
parcial=$COPIAS/.parcial
rm -rf "$parcial" && mkdir -p "$parcial/anexos"

# O SQLite copia a si mesmo, como estava neste instante, com o programa gravando.
sqlite3 -cmd '.timeout 10000' "$DADOS/recados.db" "VACUUM INTO '$parcial/recados.db'"

# Anexo que não mudou desde a última cópia vira um segundo nome para o mesmo arquivo.
ligar=()
if [[ -d $COPIAS/ultima/anexos ]]; then ligar=(--link-dest="$COPIAS/ultima/anexos"); fi
if [[ -d $DADOS/anexos ]]; then rsync -a "${ligar[@]}" "$DADOS/anexos/" "$parcial/anexos/"; fi

# shellcheck disable=SC2094
(cd "$parcial" && find . -type f ! -name SOMAS -print0 | sort -z | xargs -0 sha256sum >SOMAS)
sync -f "$parcial"

# Só agora a cópia ganha o nome de cópia.
rm -rf "${COPIAS:?}/$hoje"
mv "$parcial" "$COPIAS/$hoje"
ln -sfn "$hoje" "$COPIAS/ultima"

find "$COPIAS" -mindepth 1 -maxdepth 1 -type d -name '20??-??-??' -printf '%f\n' |
  copias_a_apagar "$MANTER_DIAS" "$MANTER_SEMANAS" "$MANTER_MESES" |
  while read -r velha; do rm -rf "${COPIAS:?}/$velha"; done

if [[ -n $REMOTO ]]; then rsync -aH --delete "$COPIAS/" "$REMOTO/"; fi
echo "Cópia de $hoje pronta."
```

Acompanhe os cinco cuidados:

1. **Uma por vez.** `flock` impede que duas cópias se atropelem.
2. **O banco se fotografa.** `VACUUM INTO` escreve o banco como ele estava num instante, mesmo com gente gravando. O `cp` lê o começo do arquivo agora e o fim daqui a pouco.
3. **Foto repetida não ocupa espaço.** Com `--link-dest`, o anexo igual ao de ontem vira um *hard link*: outro nome para o mesmo conteúdo.
4. **O nome vem no fim.** Enquanto trabalha, a pasta se chama `.parcial`. Se a luz cair no meio, ninguém a confunde com uma cópia pronta.
5. **As somas.** `SOMAS` guarda uma impressão digital de cada arquivo.

O SQLite também tem um comando `.backup`. Ele copia aos pedaços e **recomeça** quando outro processo grava no meio. Num banco que nunca descansa, pode demorar demais. Por isso ficamos com o `VACUUM INTO`.

## Quais ficam

Com um ano de cópias diárias, a regra de `MANTER_…` deixa 14:

| Coleção | Guarda | Para quando |
| --- | --- | --- |
| Dias | Os 7 mais novos | “Apaguei agora há pouco” |
| Semanas | A última de cada uma das 4 | “Semana passada estava certo” |
| Meses | A última de cada um dos 6 | “Quando foi que isso sumiu?” |

A mesma cópia pode valer nas três coleções. Por isso são 14, e não 17.

## Voltar

```bash bin/restaurar.sh
#!/usr/bin/env bash
# zelador-restaurar ensaio [DATA]   prova que a cópia volta, sem tocar no que está no ar
# zelador-restaurar valer DATA      troca os dados de verdade
set -euo pipefail
source /etc/zelador/servidor.conf

modo=${1:-ensaio}
if [[ $modo == valer && -z ${2:-} ]]; then echo "Diga a data: zelador-restaurar valer AAAA-MM-DD"; exit 1; fi
copia=$COPIAS/${2:-ultima}
[[ -f $copia/SOMAS ]] || { echo "Não há cópia completa em $copia."; exit 1; }

sala=$(mktemp -d /var/tmp/ensaio.XXXXXX)
programa=
trap '[[ -z $programa ]] || kill "$programa" 2>/dev/null; rm -rf "$sala"' EXIT

cp -a "$copia/." "$sala/"
(cd "$sala" && sha256sum --quiet -c SOMAS) || { echo "A cópia foi alterada depois de pronta."; exit 1; }
[[ $(sqlite3 "$sala/recados.db" 'PRAGMA integrity_check') == ok ]] || { echo "O banco da cópia está quebrado."; exit 1; }

# O programa de verdade precisa conseguir abrir a cópia.
chown -R recados: "$sala"
DADOS=$sala PORTA=18080 setpriv --reuid recados --regid recados --clear-groups python3 /opt/recados/recados.py &
programa=$!
resposta=$(curl -fs --retry 20 --retry-delay 1 --retry-connrefused http://127.0.0.1:18080/saude 2>/dev/null) ||
  { echo "O programa não conseguiu abrir a cópia."; exit 1; }
kill "$programa"; wait "$programa" 2>/dev/null || true
programa=
echo "Ensaio de $(basename "$(readlink -f "$copia")"): $resposta"
date +%s >"$COPIAS/.ensaiada"
[[ $modo == valer ]] || exit 0

systemctl stop recados
velho=$DADOS/antes-$(date +%Y%m%d%H%M%S) # nada é apagado: dá para desistir
mkdir "$velho"
find "$DADOS" -mindepth 1 -maxdepth 1 ! -name 'antes-*' -exec mv -t "$velho" {} +
rm -f "$sala/SOMAS" "$sala"/recados.db-*
cp -a "$sala/." "$DADOS/" && chmod 750 "$DADOS"
systemctl start recados
echo "No ar com a cópia. O que havia antes está em $velho"
```

O modo `ensaio` faz o caminho inteiro da volta numa sala à parte: confere as somas, pergunta ao SQLite se o banco está íntegro e **liga o programa de verdade** sobre a cópia, em outra porta. Se a tela de saúde responder, a cópia presta.

O modo `valer` começa pelo ensaio. Se ele falhar, os dados no ar nem são tocados. E os dados antigos vão para uma pasta ao lado, porque quem está restaurando às pressas também erra a data.

```bash
zelador-restaurar ensaio
```

```text
Ensaio de 2026-12-28: {"recados": 2}
```

## Os horários

```text systemd/zelador-copiar.service
[Unit]
Description=Cópia de segurança do mural
OnFailure=zelador-aviso@%n.service

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/zelador-copiar
# Trabalho de fundo: usa o que sobrar da máquina.
CPUWeight=idle
IOSchedulingClass=idle
MemoryHigh=256M
```

```text systemd/zelador-copiar.timer
[Timer]
OnCalendar=*-*-* 03:00:00
RandomizedDelaySec=15min
# Se o servidor estava desligado às três, copie quando ligar.
Persistent=true

[Install]
WantedBy=timers.target
```

```text systemd/zelador-ensaiar.service
[Unit]
Description=Ensaio da volta da cópia mais nova
OnFailure=zelador-aviso@%n.service

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/zelador-restaurar ensaio
CPUWeight=idle
IOSchedulingClass=idle
```

```text systemd/zelador-ensaiar.timer
[Timer]
OnCalendar=Mon *-*-* 05:00:00
Persistent=true

[Install]
WantedBy=timers.target
```

`Persistent=true` recupera a cópia perdida se o servidor estava desligado às três da manhã. O [cron](/conceitos/cron) comum pularia aquele dia em silêncio.

> [!nao] Cópia no mesmo disco e mais nada
>
> Se o disco morrer, morre tudo junto. Preencha `REMOTO` com uma pasta de outra máquina, como `copias@cofre:/recados`. E proteja a outra ponta: quem invadir este servidor não pode conseguir apagar as cópias de lá.

> [!atencao] O lado ruim do hard link
>
> Sete dias com o mesmo anexo são **um** arquivo com sete nomes. Se esse pedaço do disco estragar, estraga nos sete. As somas descobrem o estrago, e só a cópia na outra máquina o conserta.
