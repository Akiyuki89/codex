> [!definicao]
>
> Os três módulos de **projetos reais** mostram sistemas inteiros: o problema, o desenho, o código, a publicação, a conta do mês e o que quebra. Esta página explica o roteiro, para você saber onde procurar cada coisa.

> [!analogia] A receita com foto do erro
>
> Receita comum diz "asse até dourar". A da Jandira tem os **ingredientes com preço**, o motivo de cada passo, a foto do bolo **solado** com o porquê, e como lavar a forma depois. É a diferença entre ler sobre bolo e servir um.

```animacao
receita-com-foto-do-erro-aws
```

## O roteiro

**Em todo projeto**

```fluxo
O caso | quem usa, quantos são, o que não pode acontecer
O desenho | as peças e as setas entre elas
As decisões | escolhi isto, e não aquilo, porque
A construção | código e infraestrutura
A publicação | como sai do computador e chega ao cliente
A conta do mês | em dois tamanhos
O que quebra | sintoma, causa e saída
```

## O que é verdade aqui

Para você confiar na medida certa:

| Parte | Como foi conferida |
|---|---|
| Programas (API, página, workers) | rodaram de verdade, com banco de verdade |
| Terraform | passou no `validate` e no `plan`, contra um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) |
| Funções Lambda e fluxos | rodaram no emulador, em contêiner |
| Custos | preços oficiais de São Paulo em 1º de janeiro de 2027 |
| Comportamento em produção | documentação da AWS e experiência comum da área |

O que o emulador não prova (rede, tempo, limites) está na página [o que o emulador não mostra](/conceitos/o-que-o-emulador-nao-mostra-na-aws). Antes de receber clientes, suba o projeto em uma conta de testes.

## Como ler

- **Primeira vez**: leia só "o caso, o desenho e as decisões" de cada projeto. São os textos que mais ensinam.
- **Vai construir algo parecido**: siga o projeto inteiro, na ordem.
- **Prepara entrevista**: cubra a coluna "porque" da tabela de decisões e tente responder.

## As mesmas convenções

- Conta `123456789012`, região `sa-east-1`, domínio `quitanda.example`.
- Tudo que é criado leva a etiqueta `sistema`.
- Nenhuma senha em arquivo: ou a AWS cria e guarda, ou não existe senha.
- Cada programa tem o **próprio papel** do IAM.
- Banco sempre em sub-rede sem rota para a internet.

> [!atencao] Copiar o projeto inteiro
>
> O projeto de uma loja com 40 mil visitas por dia, colado em um site de 40 visitas, custa US$ 300 por mês à toa. Copie **as decisões que servem para o seu número**. O caminho de crescimento está em [do primeiro cliente ao milhão](/conceitos/do-primeiro-cliente-ao-milhao-na-aws).
