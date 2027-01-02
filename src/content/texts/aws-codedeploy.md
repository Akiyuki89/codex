> [!definicao]
>
> **Publicar** é trocar a versão antiga pela nova com gente usando. O **CodeDeploy** faz essa troca: escolhe quantas máquinas por vez, roda os seus scripts nos momentos certos, confere a saúde e **desfaz** se algo der errado.

> [!analogia] A troca dos pneus com o carro andando
>
> Num caminhão de dez rodas, dá para trocar **uma por vez** e seguir viagem. O mecânico levanta uma roda, troca, aperta, **testa**, e só então vai para a próxima. Se o pneu novo estiver murcho, ele devolve o velho, que ainda está no chão ao lado.

```animacao
caminhao-de-dez-rodas-aws
```

## Três destinos, três jeitos

| Onde | Como troca |
|---|---|
| EC2 e servidores próprios | copia arquivos e roda scripts, máquina por máquina |
| Lambda | move o tráfego entre versões: 10% por cinco minutos, depois tudo |
| ECS | sobe o grupo novo e vira o balanceador |

Para o ECS, o próprio serviço já tem publicação azul e verde, sem o CodeDeploy. Em projeto novo, comece [por ela](/conceitos/publicacao-blue-green-e-canario-no-ecs).

## O arquivo, no EC2

```yaml appspec.yml
version: 0.0
os: linux
files:
  - source: /
    destination: /opt/loja/nova
hooks:
  ApplicationStop:
    - { location: scripts/parar.sh, timeout: 60 }
  AfterInstall:
    - { location: scripts/instalar.sh, timeout: 180 }
  ApplicationStart:
    - { location: scripts/iniciar.sh, timeout: 60 }
  ValidateService:
    - { location: scripts/conferir.sh, timeout: 90 }
```

**A ordem em cada máquina**

```fluxo
Sai do balanceador | espera quem está sendo atendido
ApplicationStop | para a versão antiga
Install | copia os arquivos
AfterInstall | dependências e permissões
ApplicationStart | liga a nova
ValidateService | o seu teste diz se está boa
Volta ao balanceador | e vai para a próxima máquina
```

## O script que mais importa

`ValidateService` decide se a publicação continua. Um script que só confere se o processo existe aprova um programa que responde erro em tudo:

```bash conferir.sh
#!/usr/bin/env bash
set -euo pipefail
for tentativa in $(seq 1 10); do
  if corpo=$(curl -fsS --max-time 2 "$1/saude") && [[ "$corpo" == *"\"versao\":\"$2\""* ]]; then
    echo "versão $2 no ar, na tentativa $tentativa"; exit 0
  fi
  sleep "${ESPERA:-3}"
done
echo "a versão $2 não respondeu" >&2; exit 1
```

Ele confere a **versão**. Sem isso, o teste pode passar porque a antiga continuou no ar. Rodando contra um servidor local que leva um instante para ligar:

```bash
export ESPERA=0.3
bash conferir.sh http://127.0.0.1:8917 2.4.0 2>/dev/null
bash conferir.sh http://127.0.0.1:8917 2.5.0 2>&1 || echo "código de saída: $?"
```

```text saída
versão 2.4.0 no ar, na tentativa 2
a versão 2.5.0 não respondeu
código de saída: 1
```

## Na Lambda

No modelo do SAM, estas linhas fazem a troca aos poucos, com um teste antes e um alarme:

```yaml trecho do template.yaml
AutoPublishAlias: producao
DeploymentPreference:
  Type: Canary10Percent5Minutes
  Alarms: [!Ref ErrosNaNova]
  Hooks: { PreTraffic: !Ref TesteAntes }
```

## Voltar sozinho

```ramos
O que faz voltar?
Um script devolveu erro -> a publicação para naquela máquina
Falharam mais máquinas que o permitido -> para tudo; com a volta automática ligada, publica de novo a versão anterior
Um alarme do CloudWatch tocou -> idem, mesmo com todos os scripts verdes
O banco foi alterado -> nada volta sozinho; a mudança precisa servir às duas versões
```

A volta é uma **publicação nova** com o pacote antigo. Leva o mesmo tempo, e passa pelos mesmos scripts.

No EC2, o CodeDeploy não cobra. Em servidores fora da AWS, cobra por máquina atualizada.

> [!atencao] O script que roda é o da versão antiga
>
> `ApplicationStop` é executado a partir do pacote **anterior**, porque o novo ainda não foi copiado. Se aquele script tinha um defeito, a publicação nova trava antes de começar, e mudar o arquivo novo não resolve. Há uma opção para ignorar a falha dessa fase; use-a uma vez, para sair do nó.
