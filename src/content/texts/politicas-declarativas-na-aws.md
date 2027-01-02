> [!definicao]
>
> Uma **política declarativa** diz **como um serviço deve ficar** em todas as contas: "IMDSv2 obrigatório", "console serial desligado". Quem garante é o **próprio serviço**, e não a checagem de permissões. Ninguém na conta consegue mudar a configuração, nem com uma ação que a AWS lance amanhã.

> [!analogia] O termostato trancado
>
> Proibir de mexer no ar-condicionado exige prever tudo: o controle remoto, o botão da parede, o aplicativo, a tomada. Dá para fazer de outro jeito: o prédio fixa **22 graus** na central. Aparelho novo, botão novo, aplicativo novo, a sala continua em 22.

```animacao
termostato-trancado-aws
```

## A diferença em uma tabela

| | [SCP](/conceitos/o-que-e-uma-scp) | Política declarativa |
| --- | --- | --- |
| Você escreve | As **ações** proibidas | O **estado** desejado |
| A AWS lança uma API nova | Talvez escape | Coberta |
| Quem aplica | A checagem de permissões | O serviço |
| Vale na conta de gestão | Não | **Sim** |
| Vale para service-linked roles | Não | **Sim** |
| Mensagem de erro | Padrão | Você escreve |
| Cobre | Qualquer serviço | Poucas configurações |

## O que dá para declarar no EC2, VPC e EBS

| Configuração | Efeito |
| --- | --- |
| VPC Block Public Access | Nenhuma VPC fala com a internet, ou só recebe respostas |
| Instance Metadata Defaults | [IMDSv2](/conceitos/metadados-da-instancia-imdsv2-no-ec2) obrigatório em instância nova |
| Image Block Public Access | Ninguém publica uma imagem AMI para o mundo |
| Snapshot Block Public Access | O mesmo, para cópias de disco |
| Allowed Images Settings | Só imagens de donos aprovados |
| Serial Console Access | Console serial ligado ou desligado |
| VPC Encryption Controls | Vigiar ou exigir criptografia dentro da VPC |

A família cresceu: existem políticas do mesmo estilo para ligar Security Hub, Inspector, GuardDuty, [backup](/conceitos/aws-backup) e etiquetas em toda a organização.

## Como se escreve

```json ec2-da-casa.json
{
  "ec2_attributes": {
    "instance_metadata_defaults": {
      "http_tokens": { "@@assign": "required" },
      "http_put_response_hop_limit": { "@@assign": "2" }
    },
    "image_block_public_access": {
      "state": { "@@assign": "block_new_sharing" }
    },
    "snapshot_block_public_access": {
      "state": { "@@assign": "block_all_sharing" }
    },
    "serial_console_access": {
      "status": { "@@assign": "disabled" }
    },
    "exception_message": {
      "@@assign": "Bloqueado pela base de seguranca. Peca excecao em seguranca@quitanda.com.br"
    }
  }
}
```

Não há `Effect` nem `Action`. O `@@assign` é um operador de **herança**: diz que este nível define o valor. Uma OU abaixo pode definir outro, a menos que o nível de cima proíba com `@@operators_allowed_for_child_policies`.

O `exception_message` vale mais do que parece. Em vez de um `AccessDenied` mudo, a pessoa lê a quem pedir ajuda.

```bash trecho: rode na conta de gestão
aws organizations enable-policy-type --root-id r-exemplo --policy-type DECLARATIVE_POLICY_EC2
aws organizations create-policy --type DECLARATIVE_POLICY_EC2 --name ec2-da-casa \
  --description "Base de EC2" --content file://ec2-da-casa.json
aws organizations attach-policy --policy-id p-exemplo --target-id ou-exemplo
```

O emulador desta trilha não aceita esse tipo de política, por isso o bloco vai sem saída.

## Primeiro, o relatório

Antes de ligar, a AWS gera um retrato de como cada conta está hoje:

```bash trecho
aws ec2 start-declarative-policies-report --s3-bucket quitanda-auditoria --target-id ou-exemplo
```

Sai um arquivo com uma linha por conta e região. Se três contas usam o console serial, você descobre **antes** de desligá-lo.

Duas configurações têm modo de ensaio. *Allowed Images* aceita `audit_mode`: mostra quais imagens seriam barradas, sem barrar. Comece por ele.

## O que acontece com o que já existe

Depende da configuração, e é aqui que se erra:

- **IMDSv2 padrão** vale para instância **nova**. As antigas continuam como estão.
- **`block_new_sharing`** impede publicar novas; as já públicas seguem públicas. **`block_all_sharing`** esconde também as antigas.
- **VPC Block Public Access** corta o tráfego **na hora**, das que já existem. É a mais poderosa e a mais perigosa. Um site público por trás de um balanceador cai. Ela aceita exceções por VPC ou sub-rede: cadastre-as antes.

## Quando usar cada ferramenta

```ramos
O que você quer garantir?
Uma configuração que está na tabela acima -> Política declarativa
Proibir uma ação ou região -> SCP
Impedir gente de fora de ler seus dados -> RCP
Uma regra que nenhuma das três cobre -> Config para detectar, hook para barrar
```

## Custo

Nenhum. As três famílias são gratuitas, como o Organizations.

> [!nao] Tirar a política
>
> Ao desanexar, a configuração **volta** ao que era antes na conta. Isso surpreende quem achava que ela tinha mudado a conta de vez.

> [!atencao] O limite de saltos é texto
>
> No exemplo, `"2"` vai entre aspas, e é o mínimo que a AWS recomenda junto com o IMDSv2. Com `"1"`, um programa dentro de um contêiner no EC2 não alcança os metadados e fica sem credencial.
