> [!definicao]
>
> **Engenharia social** é enganar uma **pessoa** para conseguir o que a tecnologia não deu. **Conscientização** é ensinar a reconhecer a situação e deixar claro **o que fazer**. Funciona quando vem junto de sistemas que aguentam um erro humano.

> [!analogia] Atravessar a rua
>
> Ensinamos as crianças a **olhar para os dois lados**. Ninguém para por aí. A cidade também põe **faixa**, **semáforo** e **lombada** na frente da escola, porque um dia a criança vai estar distraída. Se ela tropeça, a gente **ajuda**, e pergunta por que faltava uma faixa ali. Quem só leva bronca aprende a esconder o joelho ralado.

```animacao
atravessar-a-rua-cy
```

## Por que funciona com gente inteligente

Ninguém cai por ser bobo. O golpe chega em um momento ruim e empurra a pessoa a **agir antes de pensar**:

| Empurrão | O que faz com a gente | A defesa |
| --- | --- | --- |
| **Pressa** | Tira o tempo de conferir | Regra: urgência **aumenta** a conferência |
| **Autoridade** | “É da direção, não vou questionar” | A direção segue a mesma regra, e diz isso em público |
| **Medo** | “A conta será cortada” | Abrir o site pelo endereço de sempre |
| **Vontade de ajudar** | A melhor qualidade da secretaria | Um roteiro que ajuda **e** confere |
| **Hábito** | Aprovar o décimo aviso do dia | Menos avisos, e mais claros |

## Sinais que ainda valem

Mensagens falsas hoje são bem escritas, e vozes podem ser imitadas. Erro de português já não é um bom teste. Olhe para o **pedido**:

- Quer que eu **fuja do caminho normal**? “Desta vez, faça por aqui.”
- Pede segredo, código, senha ou pagamento?
- Pede para **não contar** a alguém?
- O endereço em que vou digitar é o de sempre?
- Eu estava esperando isto?

Um “sim” no primeiro, no segundo ou no terceiro já basta para parar.

## Confirmar por outro caminho

**Verificação fora de banda** é confirmar por um canal **diferente**, que você **já conhecia**. Responder à mesma mensagem não conta. Ligar para o número que veio nela, também não.

**Pediram algo fora do comum**

```fluxo
Pare. Não responda ali
Pegue o contato no cadastro, e não na mensagem
Ligue ou vá até a pessoa
Confirmou: siga o processo normal
Não confirmou: avise a segurança
```

## As barreiras que não dependem de atenção

| Se alguém for enganado e… | O que segura |
| --- | --- |
| digitar a senha em um site falso | [Passkey](/conceitos/mfa-e-passkeys), que não funciona em outro endereço |
| abrir um anexo ruim | Conta sem poder de administrador, sistema atualizado |
| tentar mudar os dados bancários de um fornecedor | [Duas pessoas](/conceitos/menor-privilegio), com ligação ao número cadastrado |
| exportar os cadastros | Aprovação e limite por dia |
| receber mensagem “da escola” vinda de fora | SPF, DKIM e DMARC, e um aviso de remetente externo |

É a parte mais importante do artigo. Se **um clique** derruba a escola, o defeito está na escola.

## Um programa que respeita as pessoas

| Em vez de | Faça |
| --- | --- |
| Uma palestra de duas horas por ano | Cinco minutos por mês, sobre algo que aconteceu |
| O mesmo conteúdo para todos | Financeiro vê pagamento; secretaria vê cadastro |
| Lista de quem errou | Agradecimento público a quem **avisou** |
| “Tome cuidado” | “Se acontecer isto, aperte este botão” |

E meça o que importa:

| Medida | Por quê |
| --- | --- |
| **Quantos avisaram** | É o seu alarme mais rápido |
| Tempo até o **primeiro** aviso | Decide o tamanho do estrago |
| Quantos avisos tiveram resposta | Quem não recebe resposta para de avisar |

Se fizer simulações, combine antes com a direção e o RH, não use temas cruéis, como demissão ou bônus, e nunca exponha nomes.

## Cliquei. E agora?

```text cole-perto-do-monitor.txt
1. Avise agora: ramal 100. Ninguém leva bronca por avisar.
2. Não apague a mensagem.
3. Digitou a senha? Troque por outro aparelho.
4. Aprovou um acesso? Diga isso ao avisar.
5. Computador estranho? Tire da rede. Não desligue.
```

- [ ] Todos sabem **como** avisar, em menos de um minuto
- [ ] A direção segue as mesmas regras
- [ ] Todo aviso recebe um “obrigado”

> [!nao] Punir quem clicou
>
> Na próxima vez, a pessoa vai esconder, e você descobre em três semanas. O clique é um acidente. O silêncio é que transforma o acidente em desastre.

> [!atencao] Conscientização não substitui projeto
>
> Dizer que “o usuário é o elo mais fraco” costuma esconder um sistema mal desenhado. Antes de pedir mais atenção, pergunte se dá para **tirar a decisão** das costas da pessoa.
