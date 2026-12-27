> [!definicao]
>
> A **LGPD** (Lei nº 13.709/2018) é a lei brasileira de **proteção de dados pessoais**. No tráfego pago, ela decide **o que você pode coletar, para quê e com que aviso**. Quem fiscaliza é a **ANPD**, hoje uma agência.

> [!analogia] A chave do vizinho
>
> O vizinho viajou e deixou a chave para você **regar as plantas**. Você entra, rega e sai. Não abre as gavetas, não empresta a chave e não faz cópia. Quando ele volta, você devolve. Ninguém escreveu um contrato de vinte páginas, e todo mundo sabe o que seria abuso.

```animacao
chave-do-vizinho-trafego
```

## O que é dado pessoal aqui

É a informação ligada a uma pessoa **identificada ou identificável**. Em anúncios, isso inclui:

- nome, e-mail, telefone, CPF, endereço;
- *cookie* ou código que reconhece o mesmo visitante;
- endereço IP e click ID, quando ligados a alguém;
- o histórico de páginas e compras dessa pessoa.

Saúde, religião, opinião política e vida sexual são **dados sensíveis**, com regra mais dura. A lista de quem visitou a página de um remédio pode revelar mais do que parece.

## O motivo precisa existir

Todo uso precisa de uma **base legal**, um dos motivos que a lei aceita. Os três mais comuns numa loja:

| Uso | Base que costuma caber |
| --- | --- |
| Entregar o pedido | Contrato |
| Guardar nota fiscal | Obrigação legal |
| *Cookies* de publicidade | **Consentimento** |

Existe também o **legítimo interesse**. O guia de *cookies* da ANPD diz que ele **dificilmente** será a base mais apropriada quando os dados servem à **publicidade**, ainda mais com *cookies* de terceiros. Para medição agregada, sem perfil, ele é menos difícil de sustentar.

## Um banner que respeita

O mesmo guia recomenda:

- botão para **rejeitar tudo o que não é necessário**, fácil de ver, já no primeiro aviso;
- *cookies* que dependem de permissão **desligados por padrão**;
- escolha separada por finalidade, num segundo nível;
- um caminho simples para **mudar de ideia** depois.

E desaconselha botão único de “aceitar”, recusa escondida e caixinhas já marcadas.

**A ordem certa**

```fluxo
A página abre sem nenhuma tag de publicidade.
O aviso mostra: aceitar, rejeitar, escolher.
A escolha é gravada, com data e versão do texto.
Só então as ferramentas permitidas são ligadas.
A pessoa pode voltar e mudar a qualquer hora.
```

Como levar a escolha até o Google está em [Consent Mode](/conceitos/consent-mode).

## Hash não é anônimo

O hash troca `ana@loja.example` por uma sequência que parece aleatória. Só que ela é **sempre a mesma**, e quem tem uma lista de e-mails pode calcular todas e comparar:

```js hash.mjs
import { createHash } from 'node:crypto'
const hash = (t) => createHash('sha256').update(t).digest('hex')

const recebido = hash('ana@loja.example')
const listaDeOutro = ['rui@loja.example', 'ana@loja.example', 'lia@loja.example']

console.log(recebido.slice(0, 16) + '...')
console.log('era:', listaDeOutro.find((email) => hash(email) === recebido))
```

```bash
node hash.mjs
```

```text
0ab091d0ee7394b1...
era: ana@loja.example
```

É assim que as plataformas **encontram a pessoa**. Se fosse anônimo, não serviria. Trate como dado pessoal: precisa de base legal, aviso e prazo.

## Lista de clientes também

Subir a lista de compradores numa plataforma é **compartilhar dado pessoal**. Confira se o aviso de privacidade fala disso, tire quem pediu para sair e registre quando e para quem foi enviado.

## Crianças e adolescentes

Desde março de 2026, com a Lei nº 15.211/2025, conhecida como **ECA Digital**, é proibido usar **perfilamento** para direcionar publicidade comercial a crianças e adolescentes.

## O que acontece com quem descumpre

As sanções da LGPD vão de advertência a multa de **até 2% do faturamento no Brasil, com teto de R$ 50 milhões por infração**, além de bloqueio e eliminação dos dados. Antes da multa costuma vir outro custo: a confiança de quem compra.

## Antes de ligar uma ferramenta nova

- [ ] Sei quais dados ela coleta e para onde vão.
- [ ] O aviso de privacidade fala dela em português claro.
- [ ] Ela só liga depois da escolha da pessoa.
- [ ] Existe prazo para apagar.
- [ ] Alguém sabe responder um pedido de acesso ou exclusão.

## O erro mais comum

Pôr o banner na tela e deixar as *tags* rodando por trás desde o primeiro segundo. Abra a aba de rede do navegador, recuse tudo e recarregue. Se ainda há chamadas de publicidade, o banner é **decoração**.

> [!atencao] Isto é uma explicação técnica
>
> Ela ajuda a conversar com quem cuida do jurídico e não o substitui. Situação da lei e do guia conferida em 27/12/2026.
