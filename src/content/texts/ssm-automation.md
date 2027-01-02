> [!definicao]
>
> Um **runbook** é o roteiro de uma tarefa: "para trocar o disco, faça isto, confira aquilo". No papel, cada pessoa segue de um jeito. O **Automation** transforma o roteiro em um documento que a AWS **executa**, passo a passo, com registro e com um papel próprio.

> [!analogia] A receita que cozinha sozinha
>
> A receita da avó está no caderno, e cada neto pula um passo diferente. Agora ela está em uma **máquina**: põe-se o nome do bolo, ela pesa, mistura, e **para** antes do forno para perguntar "a forma está untada?". O neto de doze anos consegue, sem saber a receita e sem acesso ao gás.

```animacao
receita-na-maquina-aws
```

## Automation, Run Command e Step Functions

| | Roda onde | Bom para |
|---|---|---|
| Run Command | **dentro** das máquinas | um comando em muitas |
| Automation | na **API da AWS** | tarefas de operação, com aprovação |
| Step Functions | na API da AWS | fluxos do **produto**, com muito volume |

## Um runbook inteiro

Tarefa: aumentar o disco de uma máquina. Primeiro uma cópia, depois uma pessoa aprova, e só então muda.

```yaml aumentar-disco.yaml
schemaVersion: "0.3"
description: Aumenta um volume do EBS, com cópia antes e aprovação.
assumeRole: "{{ PapelDaAutomacao }}"
parameters:
  PapelDaAutomacao: { type: String }
  VolumeId: { type: String, allowedPattern: "^vol-[0-9a-f]{8,17}$" }
  NovoTamanho: { type: Integer }
  Aprovadores: { type: StringList }
mainSteps:
  - name: conferir
    action: aws:executeScript
    inputs:
      Runtime: python3.11
      Handler: conferir
      InputPayload: { volume: "{{ VolumeId }}", tamanho: "{{ NovoTamanho }}" }
      Script: |
        import boto3
        def conferir(evento, contexto):
            v = boto3.client("ec2").describe_volumes(VolumeIds=[evento["volume"]])["Volumes"][0]
            atual, novo = v["Size"], int(evento["tamanho"])
            if novo <= atual:
                raise ValueError(f"o disco já tem {atual} GB; não dá para diminuir")
            if novo > atual * 3:
                raise ValueError(f"de {atual} para {novo} GB é muito; confira o número")
            return {"atual": atual}
    outputs:
      - { Name: atual, Selector: $.Payload.atual, Type: Integer }
  - name: copiar
    action: aws:executeAwsApi
    inputs: { Service: ec2, Api: CreateSnapshot, VolumeId: "{{ VolumeId }}", Description: antes de aumentar }
  - name: aprovar
    action: aws:approve
    timeoutSeconds: 3600
    inputs:
      Approvers: "{{ Aprovadores }}"
      Message: "Aumentar {{ VolumeId }} de {{ conferir.atual }} para {{ NovoTamanho }} GB?"
  - name: aumentar
    action: aws:executeAwsApi
    inputs: { Service: ec2, Api: ModifyVolume, VolumeId: "{{ VolumeId }}", Size: "{{ NovoTamanho }}" }
```

O passo `conferir` é Python comum, e dá para testar antes de publicar. Aqui, ele foi tirado do próprio arquivo e rodado contra um emulador, com um disco de 50 GB:

```text saída
pedir  80 GB: segue, {'atual': 50}
pedir  40 GB: para, o disco já tem 50 GB; não dá para diminuir
pedir 800 GB: para, de 50 para 800 GB é muito; confira o número
```

O limite de três vezes segura o erro de digitação mais comum: 800 no lugar de 80.

Depois de aumentar o volume, o sistema de arquivos **dentro** da máquina também precisa crescer. Seria um passo `aws:runCommand`, e está em [aumentar um volume](/conceitos/aumentar-um-volume-do-ebs-sem-parar).

## A permissão fica no papel do roteiro

A pessoa de plantão pode **iniciar este runbook**, e mais nada. Quem altera o disco é o papel da automação. É a forma de dar poder para uma tarefa sem dar poder sobre tudo.

Cuide de quem pode **editar** o runbook: quem edita manda no papel dele.

## De onde ele pode partir

```ramos
O que dispara o roteiro?
Uma pessoa, no console ou na CLI -> o começo de todo runbook
Um alarme do CloudWatch -> quando o roteiro já rodou muitas vezes sem susto
Uma regra do Config -> para desfazer uma configuração proibida
Um horário -> tarefas de limpeza
```

A AWS publica centenas de runbooks prontos, com nome começando por `AWS-` e `AWSSupport-`. Um deles investiga por que você não consegue entrar em uma máquina. Procure antes de escrever.

## Muitos alvos

Como no Run Command, dá para aplicar a muitos recursos, com ritmo e limite de erros, e em várias contas da organização. Use os mesmos cuidados: um, depois dez por cento.

O **Change Manager**, que cuidava de pedidos de mudança com aprovação em volta disso, não aceita clientes novos desde novembro de 2025.

> [!atencao] Automatizar um roteiro que ninguém entende
>
> Se o passo 4 é "reiniciar, que às vezes resolve", a automação vai reiniciar para sempre, e esconder o defeito. Conte quantas vezes cada runbook roda. Um que roda todo dia pede conserto na causa.
