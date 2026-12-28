> [!definicao]
>
> O **Mautic** é um programa **livre** de automação de marketing. Você o instala no seu servidor, guarda contatos, monta **sequências de mensagens** e vê quem se interessou.

> [!analogia] O clube do livro
>
> Quem se inscreve recebe uma carta por mês, com uma indicação. Todos **pediram** e gostam. Um dia, o organizador compra a lista telefônica e manda a carta para a cidade inteira. Metade joga fora, dez reclamam no correio, e o carteiro passa a **jogar tudo dele no lixo**. Inclusive as cartas de quem esperava por elas.

```animacao
clube-do-livro-trafego
```

## Por que ele aparece no tráfego pago

O clique pago traz a pessoa **uma vez**. O e-mail deixa você voltar a falar sem pagar outro clique. E a lista é **sua**: não some quando uma conta de anúncio é suspensa.

**Do anúncio ao segundo pedido**

```fluxo
A pessoa clica no anúncio e baixa o guia do coador.
Marca que aceita receber mensagens.
Recebe o guia na hora.
Três dias depois, uma dica curta.
Uma semana depois, o kit, com um motivo para comprar.
Quem comprou sai desta sequência e entra na de clientes.
```

Mostre a última linha a quem monta a sua automação. Oferecer desconto a quem **acabou de pagar o preço cheio** é o jeito mais rápido de irritar um cliente.

## Mautic ou serviço pronto?

| | Mautic | Serviço pago por contato |
| --- | --- | --- |
| Custo | Servidor, envio e **manutenção** | Mensalidade que cresce com a lista |
| Dados | No seu servidor | No do fornecedor |
| Atualizações e segurança | Sua responsabilidade | Dele |
| Bom para | Quem tem equipe técnica | Quem quer começar hoje |

Em dezembro de 2026, a linha atual é a **7**, que pede PHP 8.2 ou mais novo. Em 2026 houve atualização de segurança para uma falha séria. Se ninguém na equipe vai **atualizar**, escolha o serviço pronto.

## Provar que o e-mail é seu

Três registros no DNS do domínio:

| Registro | Diz ao destinatário |
| --- | --- |
| **SPF** | Estes servidores podem enviar em meu nome |
| **DKIM** | Esta assinatura prova que ninguém mexeu |
| **DMARC** | Se falhar, faça isto, e me avise |

```text dns.txt
graocedo.example.                 TXT "v=spf1 include:envio.example -all"
s1._domainkey.graocedo.example.   TXT "v=DKIM1; k=rsa; p=CHAVE_PUBLICA"
_dmarc.graocedo.example.          TXT "v=DMARC1; p=none; rua=mailto:dmarc@graocedo.example"
```

Comece o DMARC com `p=none`, leia os relatórios e só depois endureça. Um `reject` precipitado barra a sua própria nota fiscal.

O **Gmail** exige os três de quem manda mais de 5.000 mensagens por dia para contas pessoais, além de **descadastro com um clique** nas promocionais. Ele pede que as marcações de spam fiquem abaixo de 0,1% e trata 0,3% como limite.

## Quem pode receber

```js elegiveis.mjs
const contatos = [
  { email: 'ana@mail.example', aceitou: '2026-11-02', saiu: null, erros: 0, comprouHa: null },
  { email: 'rui@mail.example', aceitou: '2026-10-10', saiu: '2026-12-01', erros: 0, comprouHa: null },
  { email: 'lia@mail.example', aceitou: null, saiu: null, erros: 0, comprouHa: null },
  { email: 'edu@mail.example', aceitou: '2026-09-01', saiu: null, erros: 3, comprouHa: null },
  { email: 'bia@mail.example', aceitou: '2026-08-15', saiu: null, erros: 0, comprouHa: 2 },
]
const barrar = (c) =>
  !c.aceitou ? 'nunca aceitou' : c.saiu ? 'pediu para sair' : c.erros >= 3 ? 'endereço com erro'
    : c.comprouHa !== null && c.comprouHa < 30 ? 'acabou de comprar' : null

for (const c of contatos) console.log(c.email.padEnd(17), barrar(c) ?? 'envia')
```

```bash
node elegiveis.mjs
```

```text
ana@mail.example  envia
rui@mail.example  pediu para sair
lia@mail.example  nunca aceitou
edu@mail.example  endereço com erro
bia@mail.example  acabou de comprar
```

A ordem das regras importa: a **vontade da pessoa** vem primeiro.

## Quando usar

> [!sim] Decisão demorada ou compra que se repete
>
> Curso, serviço, café, ração.

> [!nao] Lista comprada, “emprestada” ou raspada de sites
>
> É contra a [LGPD](/conceitos/lgpd-no-trafego-pago), irrita e derruba a reputação do domínio.

## O erro mais comum

Mandar promoção pelo **mesmo domínio e servidor** das mensagens essenciais. Uma campanha ruim, e o “recupere sua senha” passa a cair no spam. Use um subdomínio para o marketing.

> [!atencao] Meça o que não mente
>
> A taxa de abertura ficou inflada, porque alguns aplicativos abrem as imagens sozinhos. Olhe cliques, respostas, compras e **saídas da lista**. Se muita gente sai, a frequência ou o assunto está errado.
