> [!definicao]
>
> O **Lightsail** é a parte da AWS que vende um servidor do jeito que uma hospedagem comum vende: você escolhe um **plano** e paga um **valor fixo por mês**. O plano já traz o computador, o disco, o endereço na internet e uma cota de tráfego.

> [!analogia] O prato feito
>
> No restaurante por quilo, cada item pesa na conta, e só no caixa você descobre o total. No prato feito, arroz, feijão, carne e salada saem por **um preço só**, escrito na porta. Não dá para trocar a carne por camarão. Quem quer almoçar sem fazer conta pede o prato feito.

```animacao
prato-feito-aws
```

## O problema que ele resolve

A Jandira quer pôr no ar uma página com as frutas da semana. Ela abre a calculadora da AWS e encontra máquina por hora, disco por GB, endereço por hora, tráfego por GB. Cada linha é justa. O que assusta é não saber **quanto vai dar**.

No Lightsail, a pergunta "quanto vai dar?" tem resposta antes de criar qualquer coisa.

## O que vem no plano

Planos de Linux com endereço IPv4, pela documentação de janeiro de 2027. A última coluna já traz o valor de São Paulo, onde a cota é **metade** da tabela geral:

| Por mês | Memória | Disco | CPU garantida por vCPU | Tráfego em São Paulo |
| --- | --- | --- | --- | --- |
| US$ 5 | 0,5 GB | 20 GB | 5% | 0,5 TB |
| US$ 7 | 1 GB | 40 GB | 10% | 1 TB |
| US$ 12 | 2 GB | 60 GB | 20% | 1,5 TB |
| US$ 24 | 4 GB | 80 GB | 20% | 2 TB |
| US$ 44 | 8 GB | 160 GB | 30% | 2,5 TB |

Todos esses têm 2 vCPUs, que são os "cérebros" da máquina. Há planos maiores, planos só com IPv6 (de US$ 1,50 a US$ 4 mais baratos nessa faixa) e planos de Windows.

## A conta contra o EC2

A mesma máquina montada peça por peça no [EC2](/conceitos/criar-a-primeira-instancia-no-ec2), com 1 GB de memória, 40 GB de disco e 500 GB de tráfego. Os primeiros 100 GB de saída por mês são grátis na AWS, então sobram 400:

```text Peça por peça, no EC2
EC2 t3.micro           730 horas  US$     12,26
Disco EBS gp3              40 GB  US$      6,08
Endereço IPv4 público  730 horas  US$      3,65
Saída para a internet     400 GB  US$     60,00
-----------------------------------------------
Total do mês                      US$     81,99
```

No Lightsail, o plano de US$ 7 cobre isso tudo. São preços de 1º de janeiro de 2027, e eles mudam. Quem derruba a comparação é o **tráfego**: se a página quase não tem visitas, a diferença encolhe.

## Como criar

O console do Lightsail é separado do resto da AWS e pede quatro escolhas: região, imagem, plano e nome. Imagem é o que já vem instalado: um Linux puro, WordPress, Nginx, Node.js. Pela linha de comando:

```bash
aws lightsail create-instances \
  --instance-names quitanda-site \
  --availability-zone sa-east-1a \
  --blueprint-id amazon_linux_2023 \
  --bundle-id micro_3_0

aws lightsail allocate-static-ip --static-ip-name quitanda-ip
aws lightsail attach-static-ip --static-ip-name quitanda-ip --instance-name quitanda-site
```

`blueprint` é a imagem, e `bundle` é o plano. As listas atuais saem de `aws lightsail get-blueprints` e `aws lightsail get-bundles`. Estes comandos são para rodar na sua conta: o emulador desta trilha não cobre o Lightsail.

O **IP estático** evita uma surpresa: sem ele, o endereço muda quando a máquina é parada e ligada de novo, e o seu domínio passa a apontar para o lugar errado. Ele é grátis enquanto estiver preso a uma instância.

## A parte que o preço não conta

O plano de US$ 7 tem 2 vCPUs e garante **10%** de cada uma. O resto é fôlego guardado: a máquina acumula enquanto descansa e gasta quando aperta. Acabou o fôlego, ela volta aos 10%.

Uma página visitada de vez em quando vive bem assim. Um programa que calcula sem parar, não. O mecanismo é o mesmo das [instâncias com crédito de CPU](/conceitos/instancias-com-credito-de-cpu-t3-e-t4g-no-ec2).

```ramos
O plano pequeno aguenta?
Página, blog, ferramenta interna com poucas pessoas -> Sim, comece por ele
WordPress com loja -> Comece em 2 GB de memória
Processador alto o dia todo no gráfico -> Plano maior ou outro serviço
Precisa crescer sozinho na sexta-feira -> Não é caso de Lightsail
```

## Os erros comuns

- **Parar para economizar.** No Lightsail, máquina parada **paga o plano inteiro**. Para de cobrar quando é **apagada**.
- **Esquecer o instantâneo.** O *snapshot* é uma cópia do disco, cobrada à parte, por GB. Ele sobrevive à máquina apagada, e continua na conta.
- **Passar da cota sem ver.** O excedente de saída em São Paulo custa US$ 0,15 por GB. Passar 1 TB da cota são cerca de US$ 150, vinte vezes o plano.

> [!nao] O que mais existe lá dentro
>
> Banco gerenciado a partir de US$ 15, balanceador por US$ 18 e serviço de contêiner a partir de US$ 7, todos com preço fixo por mês. Servem ao mesmo público: quem quer previsibilidade.

> [!atencao] Uma máquina é uma máquina
>
> O Lightsail não refaz a sua instância em outro prédio se aquela falhar. Ligue os instantâneos automáticos e teste uma restauração antes de precisar dela.
