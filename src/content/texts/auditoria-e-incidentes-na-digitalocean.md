> [!definicao]
>
> **Auditoria** é conseguir responder “quem fez isso, quando e de onde?”. **Incidente** é o dia em que essa pergunta fica urgente: uma chave vazou, um servidor faz coisas estranhas, um banco sumiu.

> [!analogia] A câmera e o extintor
>
> A **câmera** não impede o assalto, mas mostra quem entrou. O **extintor** não evita o fogo, mas decide se queima uma lixeira ou o prédio. Os dois só ajudam se estiverem **instalados antes** e se alguém souber usar.

```animacao
camera-e-extintor-digitalocean
```

## Onde está o rastro

| Lugar | Mostra |
| --- | --- |
| **Settings**, **Security**, *Security History* | O que foi criado, mudado e apagado no time |
| **My Account**, **Activity** | Os seus logins |
| Fatura e uso | Recursos que você não reconhece |
| `journalctl -u ssh` no Droplet | Quem entrou por SSH |
| [Logs guardados fora](/conceitos/logs-na-digitalocean) | O que o invasor não conseguiu apagar |

Precisa de algo mais antigo do que a tela mostra? Peça por chamado. E guarde você mesmo o que for importante, porque um histórico que só existe na conta invadida ajuda pouco.

## Um token vazou

O caso mais comum. Robôs acham tokens no GitHub em minutos e criam servidores para minerar moeda.

1. **Apague o token** no painel, em **API**. Não espere descobrir como vazou.
2. **Olhe o que existe agora**, em todas as regiões:

```bash
doctl compute droplet list --format ID,Name,Region,Created
doctl compute ssh-key list
doctl kubernetes cluster list
doctl databases list
doctl spaces keys list
```

3. **Apague o que não é seu**, depois de anotar nome, hora e IP.
4. **Troque os outros segredos** que esse token alcançava: senhas de banco, chaves do Spaces, segredos do cofre.
5. **Veja o histórico** desde a hora do vazamento.
6. **Abra um chamado.** Se houver cobrança indevida, conte o que houve e quando cortou.

## Um Droplet foi invadido

Sinais: CPU em 100% sem motivo, processo desconhecido, e-mail da DigitalOcean sobre ataque saindo do seu IP.

**Nesta ordem**

```fluxo
Isolar | firewall que só deixa você entrar, e nada sair
Copiar | snapshot, para investigar depois
Substituir | Droplet novo, pela receita, com chaves novas
Trazer os dados | do backup de antes da invasão, sem programas antigos
Fechar a porta | descobrir por onde entrou e corrigir
Destruir | o velho, quando a investigação acabar
```

```bash
doctl compute firewall create --name quarentena \
  --inbound-rules "protocol:tcp,ports:22,address:198.51.100.7/32"
doctl compute firewall add-droplets ID_DO_FIREWALL --droplet-ids ID_DO_DROPLET
doctl compute droplet-action snapshot ID_DO_DROPLET --snapshot-name evidencia
```

Tire o Droplet dos outros firewalls: as regras se **somam**, e uma aberta em outro vale. Conexões já abertas podem continuar vivas por um tempo.

Não tente “limpar”. Quem entrou como `root` pode ter trocado os próprios comandos que você usaria para procurar.

## Dados de pessoas

Se dados pessoais podem ter saído, fale com quem cuida da parte jurídica **no mesmo dia**. A LGPD manda avisar a ANPD e as pessoas afetadas em prazo curto quando há risco relevante.

## Depois

Escreva uma página, sem procurar culpado: o que houve, como foi percebido, quanto demorou, o que ajudou e o que muda. Cada mudança com dono e data.

> [!sim] Faça um ensaio
>
> Uma vez por semestre, escolha um token de teste e finja que vazou. Cronometre até ele parar de funcionar. O número costuma surpreender.

> [!atencao] Não apague a prova com o susto
>
> Destruir o Droplet no primeiro minuto acaba com o ataque e também com a chance de saber por onde ele entrou. Isole, copie, depois destrua.
