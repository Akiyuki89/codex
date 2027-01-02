> [!definicao]
>
> Uma **conta da AWS** é um espaço fechado. Tudo o que você criar (servidores, arquivos, bancos) mora dentro dela, e a fatura sai por ela. Toda conta tem um número de **12 dígitos**, como `123456789012`, que aparece no endereço de cada recurso.

> [!analogia] O ponto na feira
>
> Antes de vender a primeira banana, a Jandira alugou **um ponto numerado** na feira. O número vai no contrato, na conta de luz e na entrega das caixas. Se um dia ela abrir outro ponto, ele terá outro número, outra chave e outra conta. O que acontece em um não bagunça o outro.

```animacao
ponto-na-feira-aws
```

## Antes de clicar

Separe três coisas:

| O que | Por quê |
|---|---|
| Um e-mail de grupo, como `nuvem@quitanda.example` | se a pessoa sair da empresa, a conta não vai junto |
| Um celular com aplicativo de autenticação ou uma passkey | é a segunda etapa do login |
| Um nome para a conta, como `quitanda-estudos` | daqui a um ano você terá mais de uma |

## O cadastro

**Da página inicial ao console**

```fluxo
Abrir a página do nível gratuito | aws.amazon.com/free
Informar e-mail e nome da conta | o e-mail vira o dono de tudo
Confirmar o código recebido | prova que o e-mail é seu
Escolher o plano | gratuito ou pago
Entrar no console | a tela que controla a conta
```

Dependendo do país e da forma de entrar, a AWS ainda pede telefone, documento ou cartão. Essa parte muda com frequência: siga o que a tela pedir e confira se o endereço do site é mesmo `aws.amazon.com`.

## Plano gratuito ou plano pago

| | Gratuito | Pago |
|---|---|---|
| Cobrança | nenhuma, enquanto durar | o que passar do crédito |
| Crédito ao entrar | US$ 100, e até mais US$ 100 cumprindo tarefas | o mesmo crédito |
| Quanto dura | 6 meses, ou até o crédito acabar | sem prazo |
| Serviços | uma parte; os que gastariam o crédito de uma vez ficam de fora | todos |
| No fim | a conta **fecha sozinha** | continua |

Para estudar, comece no gratuito. Para um sistema que tem cliente usando, vá para o pago: ninguém quer a loja fechando sozinha em seis meses. Dá para passar do gratuito para o pago a qualquer momento, sem perder nada.

```ramos
Qual plano escolher?
Vou seguir esta trilha e aprender -> Gratuito
Vou pôr um sistema no ar para outras pessoas -> Pago, com alerta de custo no primeiro dia
Não quero nem criar conta agora -> Emulador no seu computador
```

A última opção existe: quase todos os exemplos desta trilha rodam em um [emulador da AWS](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), sem conta e sem cartão.

## Os primeiros quinze minutos

Faça nesta ordem, antes de qualquer experiência:

1. Ligue a [segunda etapa no usuário root](/conceitos/usuario-root-e-mfa-na-aws).
2. Crie [o seu acesso de administrador](/conceitos/primeiro-acesso-de-administrador-na-aws) e guarde o root.
3. Ponha [um alerta de custo](/conceitos/alertas-de-custo-com-aws-budgets) de US$ 5.
4. Escolha a região **São Paulo** no canto superior direito.

> [!atencao] Uma conta para tudo
>
> Muita empresa começa com testes, sistema de verdade e experiências de estagiário na mesma conta. Um comando errado no teste apaga a loja. Quando o sistema for para valer, abra [uma conta separada](/conceitos/varias-contas-por-que-separar-na-aws): não custa nada a mais.
