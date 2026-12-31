> [!definicao]
>
> O **MongoDB combina** com dados que têm cara de ficha, são lidos juntos e variam de formato. Ele **combina menos** com dados muito cruzados, em que as regras entre assuntos são o centro do sistema.

> [!analogia] Mochila ou caminhão
>
> Para ir à escola, mochila. Para mudar de casa, caminhão. Ninguém diz que a mochila é ruim porque não leva a geladeira. Você olha **a carga** e escolhe.

```animacao
mochila-ou-caminhao-mongodb
```

## Bons sinais

- **A tela mostra uma coisa por vez.** Um produto, um perfil, um artigo.
- **O formato varia.** Uma camiseta tem tamanho; um livro tem autor; uma TV tem polegadas.
- **O formato ainda vai mudar muito.** O produto é novo e o time descobre os campos pelo caminho.
- **Os dados vêm em JSON.** Respostas de APIs, eventos, mensagens.
- **Vai crescer além de uma máquina.** A [divisão entre servidores](/conceitos/sharding-no-mongodb) faz parte do banco.

## Sinais de alerta

- **Toda consulta cruza cinco assuntos.** Relatórios financeiros com muitas ligações ficam mais naturais em SQL.
- **As regras entre assuntos são sagradas.** "Nunca pode existir item sem pedido", e quem deve garantir é o banco.
- **O time só conhece SQL** e o prazo é curto. Aprender custa tempo.
- **Outra ferramenta já exige um banco de tabelas**, como muitos sistemas prontos.

## Um teste de cinco minutos

```ramos
O dado é quase sempre lido como uma ficha completa?
Sim, e o formato varia -> MongoDB combina muito
Sim, e o formato é fixo -> Os dois servem; olhe o time
Não, cruzo muitos assuntos -> Banco de tabelas
Não sei ainda -> Desenhe as 5 telas principais e veja o que cada uma lê
```

## Dois exemplos

| Sistema | Escolha natural | Por quê |
| --- | --- | --- |
| Catálogo com 40 tipos de produto | MongoDB | Cada tipo tem os seus campos |
| Livro-caixa de um banco | Tabelas | Muitas regras e cruzamentos |
| Histórico de conversas de um chat | MongoDB | Lido em blocos, só cresce |
| Escola: aluno, turma, nota, professor | Tabelas | Tudo se liga a tudo |
| Loja virtual | Os dois funcionam | Depende do time e das telas |

> [!nao] Escolher por velocidade
>
> "MongoDB é mais rápido" e "SQL é mais rápido" são frases sem sentido sozinhas. Rápido é o banco cujo dado está arrumado para a **sua** pergunta, com o índice certo.

> [!atencao] Dá para mudar de ideia
>
> Separe o acesso ao banco em uma parte só do código, como no [repositório](/conceitos/repositorio-com-mongodb). Se um dia a escolha se mostrar errada, a troca fica em um lugar.
