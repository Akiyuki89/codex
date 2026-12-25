O sistema é o mesmo. O que muda é a forma de pensar: o servidor deixa de ser um bem cuidado por anos e passa a ser **substituível**.

> [!analogia]
>
> No modelo antigo, o servidor tem nome, e quando adoece você cuida dele. No novo, ele tem um número: se falhar, sai e entra outro igual.

## O que muda na prática

- **Usuário:** a imagem já vem com um, como `ubuntu` ou `ec2-user`, e só aceita chave.
- **Rede:** o IP público não aparece no `ip addr`. A nuvem faz o NAT até o IP privado.
- **Firewall:** o *security group* age antes do pacote chegar à máquina.
- **Disco:** é um volume de rede, com limite de IOPS. Pode crescer sem desligar.
- **Acesso perdido:** o plano B é o console serial ou o agente do provedor.

## Metadados — a máquina pergunta quem ela é

Um endereço especial, visível só de dentro, informa região, tipo e credenciais temporárias. Na AWS:

```bash
TOKEN=$(curl -sX PUT http://169.254.169.254/latest/api/token \
  -H "X-aws-ec2-metadata-token-ttl-seconds: 300")

curl -s -H "X-aws-ec2-metadata-token: $TOKEN" \
  http://169.254.169.254/latest/meta-data/instance-type
```

> [!sim] Identidade em vez de chave
>
> Associe um papel (*role*) à instância. A aplicação recebe credenciais que se renovam sozinhas, e nenhuma chave fica no disco.

> [!atencao] O alvo preferido de um SSRF
>
> Se a sua aplicação acessa uma URL enviada pelo usuário, alguém pode apontá-la para esse endereço e roubar as credenciais. Exija o IMDSv2, que pede o token, e valide as URLs.

## Configurar no boot ou usar uma imagem pronta?

### Configurar no boot

Imagem oficial mais cloud-init. É simples de mudar, mas cada máquina leva minutos para ficar pronta e depende da internet.

### Imagem pronta

Uma ferramenta como o **Packer** instala tudo e gera uma imagem. As máquinas sobem em segundos e iguais. Em troca, é preciso refazer a imagem a cada correção.

---

O caminho comum é o meio-termo: a imagem traz o que é pesado e estável, e o cloud-init cuida do que muda.

## Precisa mesmo de um servidor?

- **Banco:** o serviço gerenciado cuida de backup, atualização e troca automática.
- **Contêiner:** plataformas como ECS Fargate e Cloud Run dispensam o servidor.
- **Função:** para tarefas curtas e irregulares.

O servidor próprio faz sentido quando você precisa de controle, de um programa específico ou de um custo previsível com uso constante.
