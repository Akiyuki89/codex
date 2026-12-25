Chamado de incidente, versão clássica e extremamente científica: **"a API tá lenta e ninguém sabe por quê"**. O método serve para sair daí.

```fluxo
Sintoma: o que exatamente está errado?
Impacto: quem é afetado, e desde quando?
Mudança: o que mudou perto dessa hora?
Sinais: logs, métricas e comandos
Hipótese: uma causa que explique tudo
Teste: um experimento que possa provar o contrário
Mitigação: devolver o serviço
Validação: o sintoma sumiu mesmo?
Prevenção: o que evita a próxima
```

## Defina o sintoma

"Está fora do ar" não ajuda. "Desde 14h05, `POST /pedidos` devolve 503 em 40% das vezes, só na zona B" ajuda muito.

## O que mudou?

A maioria dos incidentes vem depois de uma mudança. Procure deploy, atualização de pacote, configuração, DNS, certificado e firewall.

```bash
journalctl --since "14:00" --until "14:10" -p warning
tail -n 20 /var/log/apt/history.log           # pacotes alterados
sudo find /etc -type f -mmin -120             # configuração mexida em 2 horas
systemctl show minha-api -p ActiveEnterTimestamp   # quando iniciou
```

## Mitigar primeiro, entender depois

Com o usuário parado, a prioridade é voltar. Desfazer o último deploy costuma ser o caminho mais curto. Só **guarde as evidências** antes:

```bash
mkdir -p ~/incidente && cd ~/incidente
date -Is > quando.txt
ps auxf > processos.txt
sudo ss -tanp > conexoes.txt
journalctl -u minha-api --since "1 hour ago" > api.log
```

> [!nao] Reiniciar como primeiro passo
>
> Às vezes funciona, e apaga a pista. A falha volta na semana seguinte, e você não sabe mais do que hoje.

> [!nao] Apagar logs para "limpar"
>
> Eles são a prova. Se o disco encheu, mova ou comprima.

## Uma mudança por vez

Mudou, mediu, anotou. Se não ajudou, desfaça antes de tentar a próxima. Do contrário, você termina com quatro mudanças e nenhuma explicação.

## Escreva o runbook

No fim, registre o caminho para a próxima pessoa: sintoma, verificações, comandos, mitigação, como voltar atrás e como confirmar.

> [!sim] Sem procurar culpados
>
> A pergunta útil não é "quem fez?", e sim "por que o sistema deixou isso acontecer?". Gente com medo esconde informação.
