> [!definicao]
>
> A nuvem é ótima para o que **varia**. Para o que é igual todo dia, ou pequeno demais, ou pesado em tráfego, às vezes há caminho melhor. Um bom profissional de AWS sabe dizer "aqui não".

> [!analogia] Táxi todo dia
>
> Táxi é excelente para ir ao aeroporto. A Jandira entregava cesta de táxi, **oito horas por dia, seis dias por semana**. No fim do mês, a soma pagava a prestação de uma van. O táxi não ficou ruim: o uso é que mudou.

```animacao
taxi-todo-dia-aws
```

## Quatro casos

**1. Sempre ligado, sempre igual.** Um servidor que trabalha no mesmo ritmo há três anos não usa a principal vantagem da nuvem, que é esticar. Com [desconto por compromisso](/conceitos/savings-plans-e-instancias-reservadas-na-aws) a diferença cai, mas pode não sumir.

**2. Muita saída de dados.** Quem distribui vídeo ou arquivos grandes paga pelo gigabyte que sai:

```text Os primeiros 10 TB do mês, saindo direto de São Paulo
Saída para a internet  10.000 GB  US$  1.500,00
-----------------------------------------------
Total do mês                      US$  1.500,00
```

Os seguintes custam um pouco menos por GB. Há provedores que incluem dezenas de terabytes em um preço fixo. Dentro da AWS, os [planos fixos do CloudFront](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront) mudaram bastante essa conta.

**3. Pequeno e sem planos de crescer.** O site da paróquia não precisa de VPC, balanceador e três zonas. Uma hospedagem comum, a [Netlify](/conceitos/deploy-do-front-na-netlify) ou o [Lightsail](/conceitos/amazon-lightsail) resolvem com preço fixo.

**4. Ninguém para cuidar.** A nuvem dá mil botões. Sem alguém que entenda de permissão e de custo, ela vira risco. Uma plataforma mais fechada protege melhor uma equipe de duas pessoas.

## A conta honesta

Comparar preço de máquina com preço de máquina engana. Ponha tudo:

| Item | Servidor próprio | AWS |
|---|---|---|
| Máquina | compra, e troca a cada 4 anos | mensal |
| Energia, internet, espaço | você paga | incluído |
| Disco que queima no domingo | você troca | a AWS troca |
| Segunda máquina, para não parar | você compra | um parâmetro |
| Horas de quem cuida | muitas | menos, mas não zero |
| Tráfego de saída | quase sempre fixo | por GB |

O salário costuma ser a maior linha, e a mais esquecida, **dos dois lados**.

## Quem voltou

Algumas empresas famosas saíram da nuvem e publicaram a economia. Elas tinham três coisas em comum: uso grande e constante, equipe que já sabia cuidar de datacenter e dinheiro para comprar tudo de uma vez. Se faltar uma, o exemplo não serve para você.

```ramos
A nuvem compensa aqui?
O uso sobe e desce muito -> Sim
Preciso começar este mês e não sei se dá certo -> Sim
É pequeno e estável -> Hospedagem de preço fixo
É enorme, estável, e tenho equipe de datacenter -> Faça a conta: talvez não
```

> [!atencao] Migrar igual e esperar economia
>
> Pegar 10 servidores ligados dia e noite e recriar 10 servidores ligados dia e noite na AWS quase sempre sai **mais caro**. A economia vem de mudar o jeito: desligar à noite, diminuir o tamanho, trocar o banco por um gerenciado. Veja [os 7 Rs da migração](/conceitos/os-7-rs-da-migracao-na-aws).
