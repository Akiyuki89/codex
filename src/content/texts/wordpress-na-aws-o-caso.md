> [!definicao]
>
> O **WordPress** foi feito para viver em uma máquina só: programa, fotos e banco no mesmo lugar. Para aguentar tráfego, este projeto separa os três. Aí dá para ter duas, quatro ou seis máquinas iguais.

> [!analogia] A banca de jornal no dia da final
>
> Todo dia, a banca vende cem jornais, e um vendedor basta. No dia da final, mil pessoas pedem **a mesma capa**. Não faz sentido escrever o jornal de novo para cada uma. Deixe uma pilha impressa no balcão, e ponha mais vendedores só para quem quer algo diferente.

```animacao
banca-no-dia-da-final-aws
```

## O caso

O blog de receitas da quitanda virou portal: 15 redatores, 40 mil páginas vistas por dia. Duas vezes por mês uma receita aparece na TV, e chegam **30 mil pessoas em dez minutos**. O site cai, e a oportunidade vai embora.

## O desenho

**Uma visita**

```fluxo
CloudFront | imagens, estilos e páginas iguais para todos
Balanceador | divide entre as máquinas
nginx na máquina | tem a página pronta há menos de um minuto? entrega
PHP e WordPress | montam a página, só quando preciso
RDS MySQL | textos, usuários, configurações
EFS | fotos enviadas pelo painel, iguais em todas as máquinas
```

## As decisões

| Decisão | Por quê | O que perdemos |
|---|---|---|
| EC2, e não contêiner | a equipe já conhece; a imagem da máquina resolve | trocar a versão leva minutos, e não segundos |
| Programa **dentro** da imagem | máquina nova nasce pronta e igual às outras | ninguém instala plugin pelo painel |
| Só `uploads` no EFS | o PHP lê centenas de arquivos por página, e disco de rede é lento para isso | dois lugares para copiar |
| Página pronta por 60 segundos | um pico vira uma montagem por minuto | a correção de uma vírgula demora até um minuto |
| MySQL com cópia em outra zona | a troca é automática | paga-se pelas duas |

Se você **já** usa contêineres, o desenho do [primeiro projeto](/conceitos/web-no-ecs-o-caso) serve igual: troque as máquinas por tarefas do ECS e mantenha o EFS.

## Antes de construir, pergunte

Um blog com mil visitas por dia não precisa de nada disto. Em ordem de trabalho crescente:

```ramos
Quanto o site recebe e quem cuida?
Pouco, e ninguém é técnico -> hospedagem especializada em WordPress
Pouco, e você gosta de aprender -> um Lightsail com cópia automática
Médio, com picos previsíveis -> um servidor bem feito com CloudFront na frente
Muito, e cair custa caro -> este projeto
```

O terceiro caso é maior do que parece. O CloudFront na frente de **uma** máquina com página guardada aguenta muito mais do que as pessoas imaginam. Meça antes de multiplicar.

## O que foi testado

A regra do nginx foi medida com nginx e PHP de verdade, com uma página que leva 80 milissegundos. O Terraform passa em `validate` e planeja 25 recursos. O WordPress em si não foi instalado aqui, e EFS, RDS e Auto Scaling seguem a documentação.

A seguir, [EC2, RDS e EFS juntos](/conceitos/wordpress-na-aws-ec2-rds-e-efs).

> [!atencao] Multiplicar antes de guardar
>
> O site está lento, e alguém sobe seis máquinas. Todas montam a mesma página do zero, e todas perguntam ao **mesmo banco**, que agora recebe seis vezes mais perguntas. Primeiro guarde a página. Depois, se ainda faltar, multiplique.
