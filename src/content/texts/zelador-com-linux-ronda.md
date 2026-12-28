> [!definicao]
>
> A **ronda** é um programa curto, chamado de tempos em tempos, que compara o servidor com o que ele deveria ser. O trabalho dela é transformar uma surpresa de sábado à noite em um aviso de quinta à tarde.

> [!analogia] O vigia e o apito
>
> O vigia novo apitava em toda volta: “portão fechado, portão fechado”. Em uma semana, **ninguém mais ouvia o apito**. O vigia antigo dava a mesma volta calado. Quando ele apitava, a rua inteira acendia a luz.

```animacao
vigia-e-apito-linux
```

## A volta

```bash bin/vigiar.sh
#!/usr/bin/env bash
# A ronda. Cada verificação chama "situacao NOME NIVEL TEXTO".
set -euo pipefail
source /etc/zelador/servidor.conf
source /usr/local/lib/zelador/regras.sh
memoria=/var/lib/zelador; mkdir -p "$memoria"

# Só avisa quando a situação muda. Quem repete o aviso ensina a ignorá-lo.
situacao() {
  local antes; antes=$(cat "$memoria/$1.nivel" 2>/dev/null || echo normal)
  echo "$1: $2 ($3)"
  if [[ $2 != "$antes" ]]; then
    zelador-avisar "$1: $antes → $2" "$3"
    echo "$2" >"$memoria/$1.nivel"
  fi
}

vigiar_disco() {
  local usado livre porcento agora antes quando nivel
  read -r usado livre porcento < <(df -kP "$DADOS" | awk 'NR == 2 { print $3, $4, int($5) }')
  agora=$(date +%s)
  read -r quando antes < <(cat "$memoria/disco.medida" 2>/dev/null || echo "$agora $usado")
  nivel=$(nivel_do_disco "$porcento" "$DISCO_ATENCAO" "$DISCO_CRITICO")
  if [[ $nivel == critico ]]; then
    # Só joga fora o que pode ser refeito. Dado de cliente, nunca.
    journalctl -q --vacuum-size=50M 2>/dev/null; apt-get clean
  fi
  situacao disco "$nivel" "$porcento% usado; no ritmo atual, horas até encher: $(horas_ate_encher "$livre" "$antes" "$usado" $((agora - quando)))"
  # A medida de comparação tem uma hora: menos que isso, qualquer arquivo assusta.
  if ((quando == agora || agora - quando >= 3600)); then echo "$agora $usado" >"$memoria/disco.medida"; fi
}

vigiar_memoria() {
  local espera; espera=$(awk '/^full/ { sub("avg60=", "", $3); print int($3) }' /sys/fs/cgroup/memory.pressure)
  if ((espera >= 10)); then situacao memoria critico "programas parados $espera% do tempo à espera de memória"
  else situacao memoria normal "espera de $espera%"; fi
}

vigiar_servico() {
  local estado voltas; estado=$(systemctl is-active recados || true)
  voltas=$(systemctl show -p NRestarts --value recados)
  if [[ $estado != active ]]; then situacao servico critico "recados está $estado"
  elif ((voltas > 0)); then situacao servico atencao "caiu e voltou sozinho: $voltas"
  else situacao servico normal "no ar"; fi
}

vigiar_copia() {
  local idade=999 ensaio=999 agora; agora=$(date +%s)
  if [[ -f $COPIAS/ultima/SOMAS ]]; then idade=$(((agora - $(stat -c %Y "$COPIAS/ultima/SOMAS")) / 3600)); fi
  if [[ -f $COPIAS/.ensaiada ]]; then ensaio=$(((agora - $(<"$COPIAS/.ensaiada")) / 86400)); fi
  if ((idade > 26)); then situacao copia critico "a última cópia tem mais de um dia"
  elif ((ensaio > 8)); then situacao copia atencao "faz mais de uma semana que ninguém ensaia a volta"
  else situacao copia normal "cópia de $idade h, ensaio de $ensaio dias"; fi
}

vigiar_disco; vigiar_memoria; vigiar_servico; vigiar_copia
```

Leia primeiro `situacao`. Todas as verificações passam por ela, e é ela que decide falar. O nível anterior fica num arquivo pequeno. Se era “crítico” e continua “crítico”, silêncio. Quando volta ao normal, sai mais um aviso, para quem estava preocupado poder dormir.

No servidor de treino, enchemos o disco de 64 MB e demos três voltas. Saiu um aviso:

```text
disco: normal → critico. 94% usado; no ritmo atual, horas até encher: 0
```

## Quatro perguntas

| Pergunta | Por que não basta o óbvio |
| --- | --- |
| Quando o disco enche? | 85% parado há um ano é tranquilo. 60% subindo 5% por hora acaba hoje |
| Alguém espera por memória? | “Memória livre” é sempre baixa: o Linux usa a sobra como cache |
| O serviço caiu e voltou? | Está no ar agora, e mesmo assim há um defeito para investigar |
| A cópia é de hoje? | Uma cópia que falha não faz barulho nenhum |

A segunda usa o *Pressure Stall Information*, ou **PSI**: o kernel conta quanto tempo os programas passaram **parados à espera** de um recurso. É a medida do incômodo, e não da ocupação. A linha `full` diz quando **todos** estavam parados.

## O que a limpeza pode apagar

Com o disco crítico, a ronda encolhe o diário do sistema e joga fora pacotes já instalados. Os dois podem ser refeitos ou são registros antigos. Ela **não** toca em fotos, cópias nem banco.

Automação que apaga dados de gente para liberar espaço troca um problema de sábado por um de advogado.

## O apito

```bash bin/avisar.sh
#!/usr/bin/env bash
# zelador-avisar ASSUNTO TEXTO
set -euo pipefail
source /etc/zelador/servidor.conf

logger -t zelador -p daemon.warning -- "$1. $2"
if [[ -n $AVISO_URL ]]; then
  curl -fsS -m 5 --retry 2 --data-urlencode "assunto=[$(hostname)] $1" --data-urlencode "texto=$2" "$AVISO_URL" >/dev/null
fi
```

O aviso vai sempre para o diário do servidor. Se `AVISO_URL` estiver preenchida, vai também para fora, por HTTP. Qualquer serviço que aceite um formulário serve: um robô de mensagens, um celular com aplicativo de notificação.

## Os horários

```text systemd/zelador-vigiar.service
[Unit]
Description=Ronda do zelador

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/zelador-vigiar
```

```text systemd/zelador-vigiar.timer
[Timer]
OnBootSec=2min
OnUnitActiveSec=5min

[Install]
WantedBy=timers.target
```

```bash passos/40-rotinas.sh
# shellcheck shell=bash
reler=nao
for rotina in copiar ensaiar vigiar; do
  colocar 644 "systemd/zelador-$rotina.service" "/etc/systemd/system/zelador-$rotina.service" && reler=sim
  colocar 644 "systemd/zelador-$rotina.timer" "/etc/systemd/system/zelador-$rotina.timer" && reler=sim
done
if [[ $reler == sim ]]; then systemctl daemon-reload; fi
for rotina in copiar ensaiar vigiar; do ligar "zelador-$rotina.timer"; done
```

A volta inteira leva cerca de 0,03 segundo. Dá para fazê-la a cada cinco minutos sem ninguém notar.

> [!nao] Aviso sem destino
>
> Um alerta que só fica no diário não acorda ninguém. Depois de preencher `AVISO_URL`, encha o disco de treino e confirme que **o seu telefone tocou**. Um alarme nunca testado é só enfeite na parede.

> [!atencao] Quem vigia o vigia?
>
> Se o servidor inteiro cair, a ronda cai junto e o silêncio parece boa notícia. Alguém de fora precisa sentir falta dela: um serviço externo que espere um sinal a cada cinco minutos, ou o [Prometheus](/tecnologias/prometheus-grafana) em outra máquina.
