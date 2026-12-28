> [!definicao]
>
> Um **clone** é uma **cópia do seu site ou anúncio** feita para enganar os seus clientes. A vítima paga ao golpista e reclama **com você**. Proteger-se é detectar cedo, provar e pedir a remoção.

> [!analogia] A nota falsa
>
> O caixa treinado passa o dedo, olha contra a luz e separa a nota ruim em dois segundos. Ele não estudou falsificação: conhece muito bem **a verdadeira**. E a loja que avisa “hoje apareceu nota falsa no bairro” não perde a confiança de ninguém. Perde quem descobre e **fica quieto**.

```animacao
nota-falsa-trafego
```

## Antes: dificulte e registre

- [ ] **Marca registrada no INPI.** Ela abre as portas certas nas plataformas.
- [ ] Domínios parecidos comprados: `.com`, `.com.br`, com e sem hífen.
- [ ] Perfis oficiais ligados ao site, e o site ligado a eles.
- [ ] Página “canais oficiais”, com domínio, contas e formas de pagamento.
- [ ] Uma frase fixa: “nunca pedimos Pix para pessoa física”.

O registro da marca demora meses. Comece por ele.

## Durante: procure

Uma vez por semana, à mão:

- pesquise o nome da loja no Google e veja os **anúncios**;
- abra a **Biblioteca de Anúncios** da Meta e a Central de Transparência de Anúncios do Google, com o seu nome;
- leia mensagens do tipo “comprei e não chegou” de quem **não está** no seu banco.

E um programa pode comparar domínios novos com o seu. A **distância de edição** conta quantas letras mudam de um nome para o outro:

```js parecidos.mjs
function distancia(a, b) {
  let linha = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const nova = [i]
    for (let j = 1; j <= b.length; j++) {
      nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    linha = nova
  }
  return linha[b.length]
}

const meu = 'graocedo'
const oficiais = new Set(['graocedo.example'])
const novos = ['graocedo.example', 'gra0cedo.example', 'graocedo-promo.example', 'graoecedo.example', 'moinho.example']

for (const dominio of novos) {
  if (oficiais.has(dominio)) continue
  const nome = dominio.split('.')[0]
  const suspeito = nome.includes(meu) || distancia(nome, meu) <= 2
  console.log(dominio.padEnd(23), suspeito ? 'olhar' : 'ignorar')
}
```

```bash
node parecidos.mjs
```

```text
gra0cedo.example        olhar
graocedo-promo.example  olhar
graoecedo.example       olhar
moinho.example          ignorar
```

`gra0cedo`, com zero no lugar do “o”, engana o olho e não engana a conta. O programa só aponta. Uma **pessoa** confere, porque `graoecedo` pode ser uma loja honesta.

## Achou: as provas primeiro

O clone some em horas. Antes de denunciar, guarde:

- endereço completo, data e hora;
- capturas da página inteira e do anúncio;
- dados do pagamento pedido: nome, banco, chave;
- relatos de clientes.

## Depois: peça a remoção

| Onde | O que pedir |
| --- | --- |
| **Plataforma do anúncio** | Denúncia do anúncio e formulário de **marca registrada** |
| **Meta**, com marca registrada | *Brand Rights Protection*, que acha e denuncia cópias |
| **Google** | Formulários de marca e de falsificação, e denúncia de *phishing* |
| **Hospedagem e registro do domínio** | Contato de abuso, com as provas |
| **Domínio `.br`** | Registro.br e, para disputar o nome, o **SACI-Adm** |
| **Banco ou meio de pagamento** | Aviso de fraude na conta que recebe |
| **Polícia** | Boletim de ocorrência, on-line em muitos estados |

O SACI-Adm resolve, fora da Justiça, disputas sobre nomes `.br`. Vale quando o nome **confunde com marca registrada**.

## Avise os clientes

> “Apareceu uma página falsa com o nosso nome. O nosso único endereço é graocedo.example. Se você comprou em outro, fale com o seu banco agora e com a gente em seguida. Já pedimos a remoção.”

Curto, com o que fazer e sem culpar a pessoa. Oriente quem pagou a acionar o banco **depressa**: no Pix, existe um mecanismo de devolução para casos de fraude.

## O efeito na sua conta

Clones também atrapalham os seus anúncios. O nome aparece em denúncias, e a revisão pode **confundir os dois**. Com provas guardadas, o [recurso](/conceitos/recorrer-de-bloqueio) fica simples. E vendas do golpista não entram no seu relatório: se o painel mostra compras que o banco não tem, [investigue](/conceitos/reconciliacao-de-conversoes).

## Quando chamar ajuda

> [!sim] Volume alto ou reincidência
>
> Existem serviços que vigiam e derrubam cópias. Um advogado de propriedade intelectual cuida do resto.

> [!nao] Resolver com as próprias mãos
>
> Atacar o site falso ou enchê-lo de dados é ilegal e destrói provas.

## O erro mais comum

Derrubar **um** endereço e relaxar. O golpista tem outros cinco, com o mesmo visual e a mesma conta de recebimento. Procure por essa conta e pelo texto copiado, e denuncie o conjunto.

> [!atencao] Conheça bem a verdadeira
>
> Treine o atendimento com um cartão de meia página: endereços oficiais, formas de pagamento, como são os nossos e-mails. Quem atende é o primeiro a perceber. Canais conferidos em 27/12/2026.
