> [!definicao]
>
> **User data** é um texto que você entrega junto com o pedido da instância. No Linux, um programa chamado **cloud-init** lê esse texto no **primeiro boot** e o executa como administrador. É assim que uma máquina recém-nascida se arruma sozinha.

> [!analogia] O bilhete na geladeira
>
> O ajudante novo chega às cinco da manhã, e ninguém está lá. Na geladeira, um bilhete: "ligue a câmara fria, lave os caixotes, ponha a placa na porta". Ele cumpre e **joga fora o bilhete**. Amanhã, não faz tudo de novo. E se o bilhete dizia "compre gelo" e a loja estava fechada, ninguém fica sabendo até alguém ir ver.

```animacao
bilhete-na-geladeira-aws
```

## Um bilhete completo

```bash preparar.sh
#!/bin/bash
set -euxo pipefail

dnf install -y nginx
echo "<h1>Quitanda da Jandira</h1>" > /usr/share/nginx/html/index.html
systemctl enable --now nginx
```

A segunda linha é a mais valiosa. `-e` para no primeiro erro, `-u` recusa variável vazia, `-x` escreve cada comando no registro e `pipefail` percebe erro no meio de uma corrente de comandos. Sem ela, a instalação falha, o script continua, e você recebe uma máquina "pronta" sem servidor.

A primeira linha também é obrigatória. Sem `#!/bin/bash` o cloud-init não sabe que aquilo é um script, e ignora.

## Entregar e conferir

```bash entregar.sh
ID=$(aws ec2 run-instances --image-id ami-0cc5bea3879210a2b --instance-type t4g.small \
  --user-data file://preparar.sh --query 'Instances[0].InstanceId' --output text)

aws ec2 describe-instance-attribute --instance-id $ID --attribute userData \
  --query UserData.Value --output text | base64 -d | head -4
```

```text saída
#!/bin/bash
set -euxo pipefail

dnf install -y nginx
```

O comando de baixo leu de volta o que foi entregue. O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) guarda o texto, e não liga máquina nenhuma. Repare no que isso mostra: o user data **não é segredo**. Quem tem permissão de ver a instância, ou está dentro dela, lê tudo.

## A ordem das coisas

**O primeiro boot**

```fluxo
Kernel | o Linux acorda
Rede | a placa virtual recebe o endereço
cloud-init | busca o user data nos metadados da instância
Script | roda uma vez, como root
Marca | grava que aquela instância já foi preparada
running | o estado já estava assim bem antes do fim do script
```

O último passo pega muita gente. A AWS diz `running` enquanto o `dnf` ainda baixa pacotes. Um balanceador com [verificação de saúde](/conceitos/target-groups-e-health-checks-na-aws) resolve: só manda clientes quando a página responde.

## "Meu script não rodou"

Entre com o [Session Manager](/conceitos/conectar-com-session-manager-no-ec2) e leia o registro:

```bash
sudo tail -n 40 /var/log/cloud-init-output.log
cloud-init status --long
```

| O que aconteceu | Causa |
| --- | --- |
| Nem sinal do script no registro | Falta o `#!/bin/bash`, ou há uma linha em branco antes dele |
| `bad interpreter: /bin/bash^M` | O arquivo foi salvo no formato do Windows |
| `Could not resolve host` | Sub-rede privada sem [NAT](/conceitos/nat-gateway-na-aws): não há de onde baixar |
| Funciona à mão e não no boot | O script contava com uma pasta ou variável do seu usuário |
| Mudei o texto e nada mudou | Ele só roda na primeira vez |

O erro do Windows pode ser visto em qualquer Linux:

```text saída
bash: ./do-windows.sh: /bin/bash^M: bad interpreter: No such file or directory
#!/bin/bash^M$
echo oi^M$
```

O `^M` é um caractere invisível no fim da linha. O Linux procura um programa chamado "bash com um caractere a mais" e não acha.

## Senha não entra aqui

A máquina tem um [papel](/conceitos/papeis-para-ec2-ecs-e-lambda). Com ele, busca a senha no momento do uso:

```bash
SENHA=$(aws secretsmanager get-secret-value --secret-id quitanda/banco \
  --query SecretString --output text)
```

Com `set -x` ligado, essa linha escreveria a senha no registro. Desligue antes dela com `set +x`.

## Até onde vai

- **16 KB** de texto. Passou disso, o bilhete vira "baixe o script do S3 e rode".
- Cada minuto de instalação é um minuto a mais quando o [Auto Scaling](/conceitos/launch-template-no-auto-scaling) precisa de máquina com pressa. Aí vale deixar quase tudo pronto em uma [AMI](/conceitos/amis-da-aws).
- Baixar "a última versão" de tudo faz duas máquinas nascerem diferentes. Fixe as versões.

> [!nao] Para trocar o bilhete
>
> É preciso parar a instância para editar o user data. E mesmo assim ele não roda de novo. Na prática, crie outra máquina com o texto novo e apague a antiga.

> [!atencao] Teste em uma máquina descartável
>
> Suba uma instância pequena, leia o registro até a última linha e só então ponha o script no modelo de produção. Custa centavos e evita uma sexta-feira com máquinas vazias no balanceador.
