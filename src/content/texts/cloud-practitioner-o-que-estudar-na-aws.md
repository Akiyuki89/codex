> [!definicao]
>
> A **Cloud Practitioner** é a prova de entrada. São 65 questões em 90 minutos, e dá para fazer em português. Ela pergunta **para que serve** e **quando usar**. Ninguém pede comando nem tela. Serve para quem vende, compra, gerencia ou está entrando na área.

> [!analogia] O cardápio do restaurante
>
> Esta prova é a do **garçom**: ele precisa saber o que é cada prato, o que combina, o que custa mais e quem não pode comer camarão. Não precisa saber cozinhar. Quem tenta decorar a receita de cada prato estuda o dobro e erra as perguntas de garçom.

```animacao
garcom-e-cardapio-aws
```

## Os quatro assuntos

| Assunto | Peso |
|---|---|
| Conceitos da nuvem | 24% |
| Segurança e conformidade | 30% |
| Tecnologia e serviços | 34% |
| Cobrança, preços e suporte | 12% |

## Conceitos da nuvem

Estude: [o que é nuvem](/conceitos/o-que-e-nuvem-na-aws), [IaaS, PaaS e SaaS](/conceitos/iaas-paas-e-saas-na-aws), [os seis pilares](/conceitos/os-seis-pilares-na-aws) e [os 7 Rs da migração](/conceitos/os-7-rs-da-migracao-na-aws).

As perguntas descrevem um ganho e pedem o nome. Treine a ligação:

| A frase diz | Ela fala de |
|---|---|
| "não comprar servidor para o pico" | elasticidade |
| "pagar só enquanto usa" | custo variável no lugar do fixo |
| "abrir em outro país em minutos" | alcance global |
| "continua no ar se um prédio cair" | alta disponibilidade |

## Segurança

O assunto que mais aparece é [o que a AWS cuida e o que você cuida](/conceitos/o-que-a-aws-cuida-e-o-que-voce-cuida). Saiba responder para cada serviço: quem aplica correção no sistema operacional?

```ramos
Quem corrige o sistema operacional?
EC2 -> você
RDS -> a AWS
Lambda -> a AWS
O seu código, em qualquer um deles -> você
Quem pode acessar os dados -> você, sempre
```

Depois, o nome de cada serviço de segurança em uma frase: GuardDuty **percebe** comportamento estranho; Inspector **procura** falhas conhecidas; Macie **acha** dados pessoais no S3; WAF **filtra** pedidos da web; Shield **segura** ataques de volume; Artifact **entrega** relatórios de auditoria; CloudTrail **anota** quem fez o quê.

## Tecnologia e serviços

Use a lista dos [30 serviços mais usados](/conceitos/os-30-servicos-da-aws-mais-usados). Para cada um, complete: "serve para ___, e não para ___". Entenda bem [regiões](/conceitos/regioes-da-aws) e [zonas](/conceitos/zonas-de-disponibilidade-na-aws).

## Cobrança e suporte

É a parte menor, e a mais rápida de ganhar: [os modelos de compra](/conceitos/savings-plans-e-instancias-reservadas-na-aws), [Budgets](/conceitos/alertas-de-custo-com-aws-budgets) e os [planos de suporte](/conceitos/planos-de-suporte-na-aws). Os nomes dos planos mudaram; estude pela página atual.

## Três questões de treino

**1.** Uma loja usa o EC2 e o RDS. Saiu uma correção para o sistema operacional. O que a loja precisa fazer?

- **A.** Nada: a AWS aplica nos dois.
- **B.** Aplicar nas instâncias do EC2.
- **C.** Aplicar nos dois.
- **D.** Abrir um chamado para a AWS aplicar no EC2.

> [!resposta] Resposta: B
> No EC2, o sistema é seu. No RDS, a AWS cuida dele, e você escolhe a janela de manutenção. A letra A esquece a sua parte, e a C assume a parte da AWS. A D não existe como serviço comum.

**2.** O gestor quer receber um aviso quando o gasto do mês **passar** de mil dólares. O que usar?

- **A.** Cost Explorer
- **B.** Trusted Advisor
- **C.** AWS Budgets
- **D.** Pricing Calculator

> [!resposta] Resposta: C
> Budgets compara com um limite e avisa. O Cost Explorer mostra gráficos do que já foi. O Trusted Advisor dá recomendações. A calculadora estima antes de criar.

**3.** Um sistema precisa continuar no ar se um prédio inteiro da AWS ficar sem energia. Qual é a solução de **menor** esforço?

- **A.** Duas instâncias na mesma zona
- **B.** Instâncias em duas zonas da mesma região
- **C.** Instâncias em duas regiões
- **D.** Uma instância maior

> [!resposta] Resposta: B
> Cada zona tem um ou mais prédios próprios. A letra A cai junto com o prédio. A C também resolve, com muito mais trabalho, e a pergunta pede o menor. A D continua em um prédio só.

## Quando você está pronto

Explique vinte serviços para alguém de fora da área, uma frase cada, sem olhar. Se conseguir, marque a prova.

> [!atencao] Estudar fundo demais
>
> Quem é técnico costuma gastar semanas aprendendo a configurar rede para esta prova, e ela não pergunta isso. Se você já programa ou administra servidores, considere pular para a [Solutions Architect Associate](/conceitos/solutions-architect-associate-o-que-estudar-na-aws).
