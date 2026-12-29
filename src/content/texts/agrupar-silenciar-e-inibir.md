> [!definicao]
>
> Três formas de receber **menos** mensagens sem perder informação. **Agrupar** junta várias em uma. **Silenciar** cala por um período combinado. **Inibir** cala automaticamente o que é **consequência** de outro alerta.

> [!analogia] O condomínio sem água
>
> O cano da rua estourou. **Agrupar**: uma mensagem “sem água nos blocos A, B e C”, e não noventa. **Inibir**: já se sabe que falta água, então ninguém avisa que o chuveiro do 302 não sai. **Silenciar**: a obra é amanhã das 9h às 12h, não me ligue nesse horário.

```animacao
condominio-sem-agua
```

## Agrupar

```yaml
route:
  receiver: equipe
  group_by: [alertname]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
```

O **`group_by`** diz o que faz dois alertas serem “do mesmo assunto”. Com `[alertname]`, o alerta `LojaForaDoAr` de dez lojas vira **uma** mensagem com dez itens.

### Os três tempos

| Tempo | Pergunta |
| --- | --- |
| `group_wait` | quanto espero **antes da primeira** mensagem, para juntar os que vêm logo atrás? |
| `group_interval` | se **entrar um novo** no grupo, quanto espero para contar? |
| `repeat_interval` | se **nada mudou**, de quanto em quanto tempo lembro? |

Vamos ver com tempos curtos: 3, 6 e 15 segundos.

```yaml alertmanager.yml
route:
  receiver: equipe
  group_by: [alertname]
  group_wait: 3s
  group_interval: 6s
  repeat_interval: 15s

receivers:
  - name: equipe
    webhook_configs:
      - url: http://localhost:5001/equipe

inhibit_rules:
  - source_matchers: [alertname = "CidadeSemInternet"]
    target_matchers: [alertname = "LojaForaDoAr"]
    equal: [cidade]
```

Três lojas caem quase juntas. Cinco segundos depois, cai a quarta. O que chegou, com o relógio a partir do início:

```text saída
    4s  equipe    firing   3 alertas  LojaForaDoAr(loja-1), LojaForaDoAr(loja-2), LojaForaDoAr(loja-3)
   10s  equipe    firing   4 alertas  LojaForaDoAr(loja-1), LojaForaDoAr(loja-2), LojaForaDoAr(loja-3), LojaForaDoAr(loja-4)
   28s  equipe    firing   4 alertas  LojaForaDoAr(loja-1), LojaForaDoAr(loja-2), LojaForaDoAr(loja-3), LojaForaDoAr(loja-4)
```

- A **primeira** mensagem esperou o `group_wait` e já veio com três.
- A **segunda** esperou o `group_interval` e contou a novidade.
- Depois, sem mudanças, só a **repetição**. Ela sai no primeiro ciclo de `group_interval` depois de vencido o `repeat_interval`, por isso não cai em 15 segundos exatos.

Quatro lojas, três mensagens, em meio minuto de problema.

## Inibir

Se a internet da cidade caiu, saber que as lojas dela estão fora não ajuda. A regra `inhibit_rules` do arquivo diz: **enquanto** houver `CidadeSemInternet`, cale `LojaForaDoAr` **da mesma cidade**.

```text saída
    4s  equipe    firing   1 alerta   CidadeSemInternet
    5s  equipe    firing   1 alerta   LojaForaDoAr(loja-3)
```

As lojas 1 e 2, de Campinas, ficaram caladas. A loja 3, de Santos, avisou, porque o `equal: [cidade]` exige que a cidade seja a mesma. Esquecer o `equal` é perigoso: a internet de uma cidade calaria **todas** as lojas do país.

O uso mais comum: o alerta `critical` cala o `warning` do mesmo problema.

## Silenciar

Haverá uma manutenção na loja 3:

```bash
amtool silence add instance=loja-3 --duration=2h \
  --author=beto --comment="Troca do roteador, chamado 482"
```

Duas lojas caem. Só chega uma:

```text saída
    4s  equipe    firing   1 alerta   LojaForaDoAr(loja-4)
```

Os silêncios ativos:

```text saída
quem: beto   motivo: Troca do roteador, chamado 482   cala: instance=loja-3
```

Para encerrar antes, `amtool silence expire <id>`, ou um clique na tela.

## Qual usar

| Situação | Recurso |
| --- | --- |
| Muitos parecidos ao mesmo tempo | agrupar |
| Um explica o outro, sempre | inibir |
| Manutenção marcada | silenciar |
| Alerta que toca toda semana sem motivo | **consertar ou apagar a regra** |

A última linha é importante. O silêncio renovado todo mês é uma regra ruim pedindo para ser corrigida.

## Escolhendo o group_by

- `[alertname]`: bom começo.
- `[alertname, cluster]`: separa os ambientes.
- `[...]`, com três pontos: **não agrupa nada**. Uma mensagem por alerta.
- Lista vazia: **junta tudo** em uma só, de assuntos diferentes.

> [!nao] Silenciar com um filtro largo
>
> `amtool silence add severity=critical --duration=24h` cala **toda** a empresa por um dia. Antes de criar, a tela mostra quantos alertas o filtro atinge. Leia o número.

> [!atencao] repeat_interval curto cansa
>
> Repetir a cada 5 minutos não apressa ninguém. O plantão aprende a ignorar o som. Para críticos, 1 hora costuma bastar. Para avisos, um dia.
