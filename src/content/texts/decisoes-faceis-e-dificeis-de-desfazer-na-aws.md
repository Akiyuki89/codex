> [!definicao]
>
> Dentro da Amazon, as decisões são chamadas de **portas**. Algumas são de **ida e volta**: abriu, não gostou, voltou. Outras são de **ida**: atrás de você, ela tranca. O erro mais comum é tratar todas com a mesma cerimônia.

> [!analogia] Pintar a parede e derrubar a parede
>
> A cor da sala você escolhe no sábado, e no outro sábado pinta de novo. Ninguém faz três reuniões. **Derrubar** a parede pede um engenheiro, porque ela pode segurar o andar de cima. Tratar a tinta como parede atrasa a mudança por meses. Tratar a parede como tinta derruba a casa.

```animacao
tinta-ou-parede-aws
```

## De ida e volta

| Decisão | Desfazer custa |
|---|---|
| Tamanho da máquina ou do contêiner | minutos |
| Memória da Lambda | uma linha |
| Número de cópias, regra de escala | uma linha |
| Cache ligado ou desligado | uma linha |
| Modo de cobrança do DynamoDB | uma linha, com limite de trocas por dia |
| Ferramenta de painel | dias |

Decida com o que você sabe hoje, e mude na semana que vem. Uma reunião de duas horas com seis pessoas custa mais que um mês da máquina errada.

## De ida, ou quase

| Decisão | Por que dói | O que fazer antes |
|---|---|---|
| Faixa de endereços da VPC | as redes não podem se sobrepor, e tudo mora nela | [planejar](/conceitos/planejar-os-enderecos-na-aws) com folga |
| Chave da tabela no DynamoDB | não muda: é criar outra e copiar tudo | listar as perguntas que a tabela vai responder |
| Nome do balde no S3 | é único e não muda | pôr a conta e a região no nome |
| Criptografia de um banco já criado | exige cópia e troca | criar com ela ligada |
| Uma conta só para tudo | separar depois é mudança de casa | [contas separadas](/conceitos/varias-contas-por-que-separar-na-aws) desde cedo |
| Formato do número do pedido | está em e-mails, notas e parceiros | escolher um que não conte quantos você vende |
| Object Lock no modo que ninguém desliga | foi feito para não voltar | testar com prazo de um dia |
| Apagar uma chave do KMS | o que ela protegia vira ruído | prazo máximo de espera, e alarme |
| API usada por terceiros | o celular dos outros não é seu | versão no caminho, e domínio próprio |

As três últimas são irreversíveis **de verdade**. As outras têm volta, com um fim de semana de trabalho e algum risco.

## Transformar ida em ida e volta

**Quatro truques**

```fluxo
Camada no meio | o código chama "guardar pedido", e só um arquivo conhece o DynamoDB
Nome seu | o domínio é seu, e aponta para o serviço da vez
Rodar os dois | grava no velho e no novo por uma semana, e compara
Passo pequeno | 1% das pessoas primeiro, com um botão de voltar
```

O terceiro é o que salva trocas de banco. O custo de manter dois por uma semana é pequeno perto do de descobrir, no dia seguinte, que faltava um campo.

## E o medo de ficar preso?

Usar um serviço próprio da AWS cria uma ligação. Fugir de todos cria outra conta: a de cuidar por conta própria do que a AWS cuidaria. Pergunte por serviço:

```ramos
Que serviço é esse?
Fala um idioma comum: PostgreSQL, Redis, contêiner, S3 -> a saída é conhecida; use sem medo
Só existe ali: DynamoDB, Step Functions -> use se resolver bem; deixe a regra do negócio fora dele
Guarda muitos dados -> calcule quanto custa tirá-los de lá
```

A maior corrente costuma ser o **volume de dados** e o costume do time, e não o nome do serviço. Veja [como não ficar preso](/conceitos/sair-da-aws-como-nao-ficar-preso).

## Como usar isto amanhã

Antes de discutir, faça duas perguntas: "quanto custa desfazer?" e "quando vamos saber se erramos?". Se a resposta for "uma tarde" e "em uma semana", alguém decide **agora**, e o assunto acabou. Guarde a cerimônia, com documento e revisão, para as que trancam.

> [!atencao] A porta que emperra com o tempo
>
> No primeiro mês, trocar de banco levava um dia. Com dois anos de dados e cinco sistemas ligados, leva um trimestre. Muitas decisões nascem de ida e volta e viram de ida sem ninguém notar. Reveja as importantes uma vez por ano.
