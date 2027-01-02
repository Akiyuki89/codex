> [!definicao]
>
> O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) responde com o **formato** certo. Ele não tem datacenter, cabo nem multidão. Esta página lista o que ele esconde, para você não confiar demais.

> [!analogia] O simulador de direção
>
> No simulador da autoescola, a Jandira aprendeu a trocar marcha. Ele não tem **chuva, buraco nem caminhão** na contramão. Passar no simulador prova que ela conhece os pedais. Quem prova que ela dirige é a rua.

```animacao
simulador-de-direcao-aws
```

## Uma prova

No emulador, esta pessoa não tem permissão nenhuma e mesmo assim cria um bucket:

```text Padrão do emulador: ninguém confere
/quitanda-segredos
```

Com a checagem de permissões **ligada** (o Moto permite), a mesma chamada conta a verdade:

```text Com a checagem ligada
aws: [ERROR]: An error occurred (AccessDenied) when calling the CreateBucket operation: Access Denied
```

O programa "funcionava" até ir para a AWS. Aí viria o [AccessDenied](/conceitos/accessdenied-achar-a-permissao-que-falta-na-aws), no dia da estreia.

## As cinco diferenças

| O que falta | Como engana | Onde descobrir |
|---|---|---|
| **Permissões** | tudo é permitido | conta de testes, ou checagem ligada |
| **Rede** | security group e rota são só cadastro | conta de testes |
| **Tempo** | resposta em 2 ms, sem distância | teste de carga na região certa |
| **Limites** | nunca vem [throttling](/conceitos/throttling-e-limite-estourado-na-aws) | documentação de cotas e carga |
| **Demora para valer** | tudo vale no mesmo instante | repetição com espera no código |

A última pega muita gente. Na AWS, um papel novo leva segundos para valer, um endereço de DNS leva minutos, e uma distribuição do CloudFront também.

## Recurso de papel

O emulador aceita criar um banco RDS e responde `available`. Não há banco nenhum lá: é uma ficha em um cadastro. Ele serve para conferir se o **seu pedido** está bem escrito, e não para guardar dados.

## Testar em três camadas

**Cada camada pega um tipo de erro**

```fluxo
Regra de negócio | sem AWS nenhuma, roda em milésimos
Conversa com a API | emulador, no computador e no CI
Permissão, rede e limite | uma conta de testes na AWS, antes de publicar
```

A maioria dos testes fica na primeira camada, poucos na última. A conta de testes é [separada da produção](/conceitos/varias-contas-por-que-separar-na-aws) e é limpa toda noite.

> [!atencao] "Na minha máquina passou"
>
> Um teste verde no emulador diz que o código **chama a AWS direito**. Ele não diz que a AWS vai **deixar**, nem que vai aguentar. Antes do primeiro cliente, rode o sistema inteiro uma vez em uma conta de verdade.
