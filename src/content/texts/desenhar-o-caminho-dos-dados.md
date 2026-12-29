> [!definicao]
>
> Um **diagrama de fluxo de dados**, ou **DFD**, mostra por onde a informação passa: **quem** envia, **quem** processa, **onde** fica guardada. A linha que separa partes com níveis diferentes de confiança se chama **fronteira de confiança**.

> [!analogia] A viagem da pizza
>
> A pizza sai do **forno**, passa pelo **balcão**, vai na **moto** e chega à sua **mesa**. Dentro da cozinha, todo mundo se conhece. Quando ela muda **de mãos**, alguém confere: é o pedido certo? A caixa está fechada? Se um dia ela chega sem azeitona, você só descobre onde sumiu se souber **por onde ela passou**. E ninguém lembra do vizinho que recebeu por engano.

```animacao
viagem-da-pizza-cy
```

## Quatro peças e uma linha

| Peça | O que é | No portal |
| --- | --- | --- |
| **Entidade externa** | Alguém de fora do seu controle | Professor, família, serviço de e-mail |
| **Processo** | O que transforma ou decide | Nginx, API |
| **Depósito** | Onde os dados descansam | Banco, backup |
| **Fluxo** | A seta, com o **nome do dado** | “senha, notas” |
| **Fronteira** | A linha tracejada entre zonas | Internet / borda / aplicação / dados / terceiros |

Escreva o **dado** na seta, e não o protocolo. “HTTPS” não diz nada sobre o que se perde. “Nota e nome do aluno” diz.

## O portal, em setas

**Lançar uma nota**

```fluxo
Navegador do professor (internet)
Nginx (borda)
API (aplicação)
Banco (dados)
Backup, em outra empresa (terceiro)
```

Da API sai ainda uma segunda seta, para o serviço de e-mail, que é outro terceiro. Conte as travessias: são **cinco**, uma em cada mudança de zona.

## O desenho que se confere sozinho

Um desenho em imagem envelhece na gaveta. Guardamos os fluxos como texto:

```json fluxos.json
[
  {"de": "navegador", "para": "nginx",  "dado": "senha, notas",   "cifrado": true,  "autentica": true},
  {"de": "nginx",     "para": "api",    "dado": "senha, notas",   "cifrado": false, "autentica": false},
  {"de": "api",       "para": "banco",  "dado": "notas, saúde",   "cifrado": true,  "autentica": true},
  {"de": "api",       "para": "email",  "dado": "nome, nota",     "cifrado": true,  "autentica": true},
  {"de": "banco",     "para": "backup", "dado": "tudo",           "cifrado": false, "autentica": true}
]
```

Um script pequeno olha cada travessia e aponta o que falta:

```text python3 confere_fluxos.py
navegador → nginx (internet → borda): ok
nginx → api (borda → aplicação): cifra; autenticação
api → banco (aplicação → dados): ok
api → email (aplicação → terceiro): contrato e minimização: confirmar
banco → backup (dados → terceiro): cifra; contrato e minimização: confirmar
```

Três conversas nasceram daí:

- **Nginx → API.** “É rede interna” foi a justificativa. Em [Zero Trust](/conceitos/zero-trust), isso não basta. Vai receber mTLS.
- **API → e-mail.** A nota precisa mesmo ir no e-mail? Não. Agora vai só o aviso.
- **Banco → backup.** Todos os dados da escola, **abertos**, em outra empresa. É o achado mais grave, e ninguém o via porque “o backup funciona”.

O script só confere o que alguém declarou. Se a realidade for outra, ele acredita no papel. Compare com a rede de vez em quando.

## Os caminhos que ninguém desenha

- A **planilha** que a secretaria exporta toda sexta e manda por mensagem
- O **log** que guarda o corpo do pedido, com a senha dentro
- A cópia da produção usada nos **testes**
- O serviço de **estatística** da página, que recebe o endereço com o número do aluno
- O **suporte** do fornecedor, que pede uma foto da tela

Pergunte a quem trabalha com o sistema: “quando o portal não resolve, como vocês fazem?” A resposta é um fluxo novo.

## Do desenho à lista da LGPD

O mesmo desenho responde quase tudo o que o registro de dados pessoais pede: quais dados, de quem, para quê, onde ficam, com quem são divididos. Acrescente **por quanto tempo**, e você tem metade do trabalho da [LGPD](/conceitos/lgpd) pronta.

- [ ] Toda seta tem o nome do dado
- [ ] As fronteiras estão marcadas
- [ ] Backup, log e exportações estão no desenho
- [ ] Uma pessoa que opera o sistema conferiu
- [ ] O arquivo muda no mesmo pedido que muda o código

> [!nao] Desenhar tudo de uma vez
>
> Um diagrama com oitenta caixas não cabe em nenhuma cabeça. Comece por uma função, em uma página. Se precisar de zoom para ler, divida.

> [!atencao] Dentro da mesma zona também se erra
>
> O script pula os fluxos dentro de uma zona, para não fazer barulho. Se a zona “aplicação” tem doze serviços que confiam uns nos outros, ela está **grande demais**. Desenhe fronteiras lá dentro.
