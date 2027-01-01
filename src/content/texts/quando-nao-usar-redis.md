> [!definicao]
>
> Toda ferramenta tem um preço. O do Redis é a **memória**, que é cara e limitada, e a **escolha das chaves**, que precisa ser feita antes de perguntar. Quando um desses dois atrapalha, é sinal de que o trabalho pede outra coisa.

> [!analogia] O livro-caixa no quadro
>
> Um dia, o Beto tentou passar o **livro-caixa inteiro** para o quadro-negro. Encheu a parede, apagou pedidos abertos para caber e, quando o contador perguntou pelas vendas de março, ninguém achou. O quadro é ótimo para o que é **de agora**. Para o resto, existe o livro.

```animacao
livro-no-quadro-redis
```

## Quando os dados não cabem

Tudo no Redis ocupa memória. Dá para medir:

```text conversa
> SET recibo:1 "mesa 4, calabresa grande, 42 reais, pago no cartao"
OK
> MEMORY USAGE recibo:1
(integer) 83
```

São 83 bytes. Com o espaço que o Redis usa para organizar as chaves, conte uns 100. Um recibo é pouco. Agora multiplique:

| Recibos | Memória aproximada |
| --- | --- |
| 1 mil | 0,1 MB |
| 1 milhão | 100 MB |
| 100 milhões | 10 GB |

No disco, 10 GB não assustam ninguém. Na memória, são uma máquina maior, paga todo mês, para guardar recibos que ninguém abre.

## Quando as perguntas mudam

O Redis responde pelo **nome da chave**. Se você guardou recibos por número, ele não sabe dizer quais são do cartão. Seria preciso ler todos, um por um.

Dá para criar índices com a busca do Redis, mas se o seu sistema vive de relatórios novos, um banco relacional foi feito para isso.

## Quando sumir é proibido

De fábrica, o Redis guarda uma cópia em disco **de tempos em tempos**. Se a máquina cair no meio, o que entrou depois da última cópia se perde. Há configurações mais seguras, com custo. Pagamento, contrato e prontuário pedem um banco cujo padrão já é gravar antes de responder.

## Quando o valor é enorme

Vídeos, fotos e arquivos grandes não combinam. Um valor gigante ocupa memória e faz os outros esperarem enquanto viaja pela rede. Guarde o arquivo em um serviço de arquivos e, no Redis, só o **endereço** dele.

## Resumo para decidir

| Sinal | Use |
| --- | --- |
| Terabytes de dados | Banco em disco |
| Relatórios com várias tabelas | Banco relacional |
| Fotos e vídeos | Armazenamento de arquivos |
| Mensagens guardadas por meses, para dezenas de sistemas | Um sistema de filas dedicado, como o Kafka |
| O banco já responde em 5 ms e isso serve | O banco que você já tem |

> [!nao] O teste do apagador
>
> Imagine alguém passando o apagador no quadro inteiro agora. Se a pizzaria continua, só um pouco mais devagar, o uso está certo. Se ela fecha, reveja o que está ali.

> [!atencao] Uma peça a mais também quebra
>
> Com o Redis, são dois sistemas para vigiar, atualizar e proteger. E a cópia rápida pode ficar **velha** em relação ao banco. Só vale a pena quando o ganho aparece na medição.
