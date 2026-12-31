> [!definicao]
>
> O **Cloud Backup** do Atlas tira [fotos do disco](/conceitos/snapshot-de-disco-do-mongodb) sozinho, em uma agenda, e as guarda pelo prazo que você escolher.

> [!analogia] Fotos de família
>
> Uma por hora, no dia da festa. Uma por dia, na semana. Uma por mês, no álbum. Ninguém guarda **todas**, e nunca falta uma do mês certo. O modo contínuo é a **filmagem**: pare em qualquer segundo.

```animacao
album-de-familia-mongodb
```

## A agenda

Cinco ritmos, cada um com o seu prazo: por hora, por dia, por semana, por mês e por ano. Um exemplo:

| Ritmo | Guardar por | Serve para |
| --- | --- | --- |
| A cada 6 horas | 7 dias | O erro de hoje |
| Diário | 30 dias | O que só notaram na semana seguinte |
| Mensal | 12 meses | Auditoria |

As fotos são **incrementais**: cada uma guarda só o que mudou. Mesmo assim, prazo longo aparece na fatura.

## Voltar ao minuto

Com o **Continuous Cloud Backup**, o Atlas guarda também o oplog. Dá para pedir "14h31 de hoje". É a mesma ideia de [voltar a um ponto no tempo](/conceitos/voltar-a-um-ponto-no-tempo-no-mongodb), sem você montar nada.

## Restaurar

**Com calma**

```fluxo
Crie um cluster novo -> Restaure nele -> Confira os dados -> Copie de volta só o que faltava -> Apague o cluster novo
```

```bash trecho
atlas backups restores start automated \
  --clusterName principal --snapshotId ID_DA_FOTO \
  --targetClusterName conferencia
```

```ramos
O que aconteceu?
Apagaram uma coleção -> Restaure à parte e traga só ela, com mongodump
Um script estragou um campo -> À parte, e corrija comparando
Perdi o cluster inteiro -> Aí sim, restaure como principal
Um ataque apagou tudo -> Fale com o suporte, e troque todas as senhas antes
```

## A trava

O **Backup Compliance Policy** impede que **qualquer pessoa**, inclusive o dono da conta, apague fotos ou diminua o prazo. É a proteção contra um invasor com a senha do administrador. Ligue sabendo que desligar exige o suporte.

> [!nao] Restaurar por cima da produção
>
> O cluster fica fora do ar durante a restauração e volta ao passado **inteiro**, perdendo o que entrou depois da foto. Quase nunca é o que você quer.

> [!atencao] Apagou o cluster?
>
> Os backups podem ir junto. Ao encerrar, o Atlas pergunta se deve guardá-los. E ligue a **proteção contra encerramento** nos clusters de produção.
